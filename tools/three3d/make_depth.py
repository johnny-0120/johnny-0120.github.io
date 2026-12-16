"""舞台照片的景深圖（img/stage-depth.png）：人最近、舞台地板中間、布幕最遠。
人的輪廓是照著 img/stage-solo.jpg（2200×1383）手描的多邊形，邊緣再模糊。
用法：python tools/three3d/make_depth.py"""
import pathlib
from PIL import Image, ImageDraw, ImageFilter

here = pathlib.Path(__file__).resolve().parents[2]
W, H = 2200, 1383
person = [(712, 378), (760, 360), (800, 305), (830, 370), (1020, 410), (1230, 415), (1260, 330), (1252, 280), (1300, 250),
          (1390, 262), (1415, 330), (1420, 420), (1520, 470), (1640, 540), (1790, 610), (1860, 565), (1855, 600),
          (1922, 655), (1830, 662), (1640, 612), (1525, 640), (1510, 800), (1470, 880), (1560, 1010), (1645, 1160),
          (1600, 1178), (1420, 1172), (1380, 1060), (1330, 1160), (1260, 1182), (1180, 1150), (1100, 1180),
          (1000, 1252), (972, 1232), (1040, 1000), (1090, 880), (1080, 800), (1110, 600), (1020, 592), (1010, 472),
          (840, 422), (770, 412), (720, 396)]
img = Image.new('L', (W, H), 30)
d = ImageDraw.Draw(img)
# 舞台地板：台口那條斜線（左邊約 y=1335、右邊約 y=1105）以下比布幕近
d.polygon([(0, 1335), (W, 1105), (W, H), (0, H)], fill=120)
img = img.filter(ImageFilter.GaussianBlur(30))
m = Image.new('L', (W, H), 0)
ImageDraw.Draw(m).polygon(person, fill=255)
m = m.filter(ImageFilter.GaussianBlur(10))
img.paste(Image.new('L', (W, H), 235), (0, 0), m)
img = img.filter(ImageFilter.GaussianBlur(6)).resize((1100, 692), Image.LANCZOS)
img.save(here / 'img' / 'stage-depth.png', optimize=True)
print('ok', (here / 'img' / 'stage-depth.png').stat().st_size)
