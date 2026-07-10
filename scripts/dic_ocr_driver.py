"""
OCR-driven driver for the Unity app (DIC Yard / STRIVE).

Because the app is a Unity canvas (no accessible elements), this reads the screen
with OCR and locates/asserts/taps UI text by its recognized position. Far more
robust than hard-coded coordinates.

Commands:
  python dic_ocr_driver.py dump                 # OCR current screen -> words+coords
  python dic_ocr_driver.py assert "<text>"      # exit 0 if text present, else 3
  python dic_ocr_driver.py tap "<text>"         # tap the center of the matched text
  python dic_ocr_driver.py kpis                 # print KPI-like tokens (numbers, %, C)

Env:
  ADB            path to adb (defaults to the SDK path used by this repo)
  TESSERACT_CMD  path to tesseract.exe
"""
import os
import re
import subprocess
import sys

from PIL import Image, ImageOps
import pytesseract

ADB = os.environ.get(
    "ADB", os.path.expandvars(r"%LOCALAPPDATA%\Android\Sdk\platform-tools\adb.exe")
)
pytesseract.pytesseract.tesseract_cmd = os.environ.get(
    "TESSERACT_CMD", r"C:\Program Files\Tesseract-OCR\tesseract.exe"
)
TMP = os.path.join(os.path.dirname(__file__), "..", "android-report", "_ocr_tmp.png")


def screencap(path: str) -> None:
    subprocess.run([ADB, "shell", "screencap", "-p", "/sdcard/s.png"], check=True)
    subprocess.run([ADB, "pull", "/sdcard/s.png", path], check=True, capture_output=True)


def words(path: str):
    img = ImageOps.autocontrast(Image.open(path).convert("L"))
    d = pytesseract.image_to_data(img, output_type=pytesseract.Output.DICT)
    out = []
    for i in range(len(d["text"])):
        t = d["text"][i].strip()
        try:
            c = int(float(d["conf"][i]))
        except (TypeError, ValueError):
            c = -1
        if t and c >= 40:
            cx = int(d["left"][i]) + int(d["width"][i]) // 2
            cy = int(d["top"][i]) + int(d["height"][i]) // 2
            out.append((t, cx, cy, c))
    return out


def _norm(s: str) -> str:
    return re.sub(r"[^a-z0-9]", "", s.lower())


def find(ws, target):
    """Find target text (single word or a phrase) and return its center."""
    tnorm = _norm(target)
    # single-token contains match
    for t, x, y, _ in ws:
        if tnorm and tnorm in _norm(t):
            return (x, y)
    # phrase: match consecutive words on a similar y line
    toks = target.split()
    if len(toks) > 1:
        for i in range(len(ws)):
            joined = _norm("".join(w[0] for w in ws[i : i + len(toks)]))
            if tnorm in joined:
                xs = [w[1] for w in ws[i : i + len(toks)]]
                ys = [w[2] for w in ws[i : i + len(toks)]]
                return (sum(xs) // len(xs), sum(ys) // len(ys))
    return None


def tap(x, y):
    subprocess.run([ADB, "shell", "input", "tap", str(x), str(y)], check=True)


def main() -> None:
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    cmd = sys.argv[1]
    screencap(TMP)
    ws = words(TMP)

    if cmd == "dump":
        for t, x, y, c in ws:
            print(f"{t!r} @ {x},{y} (conf {c})")
    elif cmd == "assert":
        target = sys.argv[2]
        pos = find(ws, target)
        print(("PRESENT " if pos else "ABSENT ") + target)
        sys.exit(0 if pos else 3)
    elif cmd == "tap":
        target = sys.argv[2]
        pos = find(ws, target)
        if not pos:
            print(f"NOT FOUND: {target}")
            sys.exit(2)
        print(f"tap {target!r} @ {pos}")
        tap(*pos)
    elif cmd == "kpis":
        pat = re.compile(r"(\d+([.:]\d+)?\s*(%|°?c|kw|kwh|v|a|pm|am)?)", re.I)
        for t, x, y, c in ws:
            if pat.fullmatch(t) or re.search(r"\d", t):
                print(f"{t!r} @ {x},{y} (conf {c})")
    else:
        print(__doc__)


if __name__ == "__main__":
    main()
