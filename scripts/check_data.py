"""data/places.json 검사 (외부 라이브러리 없이 파이썬 기본 기능만 사용).

1) 모든 장소에 region·name·desc 가 있고 비어 있지 않은지
2) indoor 가 true 또는 false 인지
3) image 가 실제로 이미지로 열리는지
   - 상대경로면 파일이 있고 이미지 형식인지
   - http(s) 주소면 HTTP 200 이고 content-type 이 image/* 인지
"""
import json
import os
import sys
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMAGE_EXT = (".svg", ".png", ".jpg", ".jpeg", ".gif", ".webp")
errors = []


def fail(place, msg):
    errors.append(f"- {place.get('region', '?')} / {place.get('name', '?')}: {msg}")


def check_image(place, image):
    if image.startswith(("http://", "https://")):
        try:
            req = urllib.request.Request(image, headers={"User-Agent": "places-data-check"})
            with urllib.request.urlopen(req, timeout=15) as res:
                ctype = res.headers.get("content-type", "")
                if res.status != 200:
                    fail(place, f"image 주소가 200이 아니에요 ({res.status}): {image}")
                elif not ctype.startswith("image/"):
                    fail(place, f"image 주소가 이미지가 아니에요 (content-type: {ctype}): {image}")
        except Exception as e:  # 열리지 않음
            fail(place, f"image 주소가 열리지 않아요 ({e}): {image}")
        return
    path = os.path.join(ROOT, image)
    if not image.lower().endswith(IMAGE_EXT):
        fail(place, f"image 파일 형식이 이미지가 아니에요: {image}")
    elif not os.path.isfile(path):
        fail(place, f"image 파일이 없어요: {image}")
    elif image.lower().endswith(".svg") and "<svg" not in open(path, encoding="utf-8").read(2000):
        fail(place, f"image 파일이 올바른 SVG가 아니에요: {image}")


with open(os.path.join(ROOT, "data", "places.json"), encoding="utf-8") as f:
    data = json.load(f)

places = data.get("places", [])
if not places:
    errors.append("- places 목록이 비어 있어요")

for p in places:
    for key in ("region", "name", "desc"):
        v = p.get(key)
        if not isinstance(v, str) or not v.strip():
            fail(p, f"{key} 가 없거나 비어 있어요")
    if not isinstance(p.get("indoor"), bool):
        fail(p, f"indoor 는 true 또는 false 여야 해요 (지금 값: {p.get('indoor')!r})")
    image = p.get("image")
    if not isinstance(image, str) or not image.strip():
        fail(p, "image 가 없거나 비어 있어요")
    else:
        check_image(p, image.strip())

if errors:
    print(f"검사 실패: 문제 {len(errors)}건")
    print("\n".join(errors))
    sys.exit(1)
print(f"검사 통과: 장소 {len(places)}곳 모두 이상 없어요")
