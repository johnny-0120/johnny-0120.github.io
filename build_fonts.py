"""把網站用到的字從字型裡挑出來，做成很小的 woff2。
網站文字有改（尤其是新增經歷）之後，跑一次：  python build_fonts.py
原始字型放在 ../_fonts_src（源雲明體、源石黑體，SIL OFL 授權，作者 ButTaiwan）。"""
import pathlib, re, string
from fontTools import subset
from fontTools.ttLib import TTFont
here = pathlib.Path(__file__).parent
src = here.parent / '_fonts_src'
text = ''.join(p.read_text(encoding='utf-8') for p in [here / 'index.html', here / 'main.js', here / 'en' / 'index.html', here / 'en' / 'strings.json', here / 'tools' / 'resume.html', here / 'tools' / 'share_card.html'] + sorted(here.glob('projects/*.html')) + sorted(here.glob('en/projects/*.html')))
text += string.printable + '，。、；：？！「」『』（）《》〈〉——…・·／＋－×→↓↗←↑0123456789'
chars = ''.join(sorted(set(text)))
fonts = {'GenWanMin2TW-SB.otf': 'wan-sb.woff2',
         'GenSekiGothic2TW-R.otf': 'seki-r.woff2', 'GenSekiGothic2TW-M.otf': 'seki-m.woff2'}
# 明體只用在標題類的地方，只挑那些字，檔案小很多（style.css 裡 font-family:var(--serif) 的那些）
SERIF_CLASS = 'bar-name|tl-year|video-card|stage-lede|miss-what|contact-big|intro-name|pg-t|pg-label|pj-title|pj-more|pj-sec'
pages = [here / 'index.html', here / 'en' / 'index.html'] + sorted(here.glob('projects/*.html')) + sorted(here.glob('en/projects/*.html'))
serif = ''
for pg in pages:
    h = pg.read_text(encoding='utf-8')
    serif += ''.join(re.findall(r'<h[123][^>]*>(.*?)</h[123]>', h, flags=re.S))
    serif += ''.join(m[1] for m in re.findall(r'<(\w+)[^>]*class="[^"]*\b(?:' + SERIF_CLASS + r')\b[^"]*"[^>]*>(.*?)</\1>', h, flags=re.S))
    serif += ''.join(re.findall(r'data-short="([^"]*)"', h))
serif = re.sub(r'<[^>]+>', '', serif)
serif += (here / 'main.js').read_text(encoding='utf-8') + (here / 'en' / 'short.json').read_text(encoding='utf-8')
serif += string.printable + '，。、；：？！「」『』（）《》〈〉——…・·／＋－×→↓↗←↑　'
serif_chars = ''.join(sorted(set(serif)))
for s, d in fonts.items():
    opts = subset.Options(); opts.flavor = 'woff2'; opts.layout_features = ['*']; opts.name_IDs = ['*']
    f = TTFont(src / s); sub = subset.Subsetter(opts); sub.populate(text=serif_chars if d == 'wan-sb.woff2' else chars); sub.subset(f)
    f.flavor = 'woff2'; f.save(here / 'fonts' / d)
    print(d, (here / 'fonts' / d).stat().st_size // 1024, 'KB')
