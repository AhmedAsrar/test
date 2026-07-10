"""
OCR a Unity app screenshot to extract on-screen text (KPIs, alarms, labels) that
Appium/adb cannot read from the Unity canvas.

Usage:
  python ocr_screen.py <image.png> [--min-conf 40]

Outputs the full text to stdout and a <image>.ocr.json with word-level boxes.
Requires the Tesseract binary (set TESSERACT_CMD to override the path).
"""
import json
import os
import sys

from PIL import Image, ImageOps
import pytesseract

pytesseract.pytesseract.tesseract_cmd = os.environ.get(
    "TESSERACT_CMD", r"C:\Program Files\Tesseract-OCR\tesseract.exe"
)


def preprocess(path: str) -> Image.Image:
    """Grayscale + autocontrast helps OCR on the app's varied backgrounds."""
    img = Image.open(path).convert("L")
    return ImageOps.autocontrast(img)


def ocr_words(img: Image.Image, min_conf: int):
    data = pytesseract.image_to_data(img, output_type=pytesseract.Output.DICT)
    words = []
    for i in range(len(data["text"])):
        text = data["text"][i].strip()
        raw_conf = data["conf"][i]
        try:
            conf = int(float(raw_conf))
        except (TypeError, ValueError):
            conf = -1
        if text and conf >= min_conf:
            words.append(
                {
                    "text": text,
                    "conf": conf,
                    "x": int(data["left"][i]),
                    "y": int(data["top"][i]),
                    "w": int(data["width"][i]),
                    "h": int(data["height"][i]),
                }
            )
    return words


def main() -> None:
    if len(sys.argv) < 2:
        print("usage: python ocr_screen.py <image.png> [--min-conf N]")
        sys.exit(1)
    path = sys.argv[1]
    min_conf = 40
    if "--min-conf" in sys.argv:
        min_conf = int(sys.argv[sys.argv.index("--min-conf") + 1])

    img = preprocess(path)
    words = ocr_words(img, min_conf)

    print("=== FULL TEXT ===")
    print(pytesseract.image_to_string(img).strip())

    print("\n=== WORDS (text @ x,y conf) ===")
    for w in words:
        print(f"  {w['text']!r} @ {w['x']},{w['y']} (conf {w['conf']})")

    out = os.path.splitext(path)[0] + ".ocr.json"
    with open(out, "w", encoding="utf-8") as f:
        json.dump(words, f, indent=2)
    print(f"\n[{len(words)} words -> {out}]")


if __name__ == "__main__":
    main()
