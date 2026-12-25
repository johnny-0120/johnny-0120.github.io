"""產生重點作品的深入介紹頁（projects/*.html）。
內容寫在下面的 PROJECTS，改完跑：  python build_projects.py
接著跑 python build_en.py（英文版）和 python build_fonts.py（字型）。
只寫有來源的事實；沒有資料的地方不要補，列進 Obsidian 專案頁的「待補」。"""
import pathlib, html

here = pathlib.Path(__file__).parent
(here / 'projects').mkdir(exist_ok=True)

PROJECTS = [
  {
    'slug': 'wordmemo', 'title': 'WordMemo 單字記憶', 'kind': '軟體',
    'lede': '給高中生的英文單字網站。先測程度，再用記憶法和間隔複習把字背起來，造句和作文交給 AI 改，老師可以開班出題。',
    'cover': 'img/wordmemo.jpg?v=3', 'cover_dark': 'img/wordmemo-dark.jpg?v=3',
    'meta': [('時間', '2026.03 第一版　2026.11 重寫上線'), ('狀態', '已上線，精修中，之後給我的家教學生用'), ('角色', '獨立開發（AI 輔助）'), ('技術', 'Cloudflare Workers、D1、OpenRouter、Google 登入、PWA'), ('費用', '全部用免費方案')],
    'links': [('看介紹 ↗', 'https://wordmemo.johnny970120.workers.dev/about'), ('直接試用 ↗', 'https://wordmemo.johnny970120.workers.dev')],
    'sections': [
      ('為什麼做', ['我試過網路上的單字工具，用完還是沒真正學起來，所以自己做一個。我最看重兩件事：用諧音幫忙記，因為對我來說最好記；還有讓老師看得到學生現在學到哪。']),
      ('做了什麼', [
        '程度測驗：從選的年級開始，每 4 題決定升一級或降一級，最多 28 題，找到適合的起點。',
        '記憶法：每個字配字根、諧音、聯想故事、例句或搭配詞，挑一個最適合自己的記。',
        '間隔複習：答錯的字很快會再出現，答對的隔久一點。難度看最近 60 題的答對率，每輪結束也會問「太簡單、剛好、太難」來微調。',
        'AI 造句和作文批改，指出文法問題並給改寫建議。',
        '老師端：可以開班、出四種任務（單字範圍、自訂單字、測驗、作文），每個任務有結果頁，也看得到學生的上線次數、練習時段和最常錯的字。',
        '單字庫是大考中心高中 6000 字，另外有英檢、多益、雅思、托福。手機打開就能用，不登入也能先試。',
      ]),
      ('遇到的難題', [
        '第一版是用 Flask 寫的，要一直開著主機。後來整個改寫成 Cloudflare Workers 加 D1 資料庫，不用自己顧伺服器，也能用免費方案撐住。',
        'AI 模型用的是免費額度，所以免登入試用的人不能用 AI 功能和班級，避免額度一下就被用光。',
        '測試時發現一般老師可以把別人的學生拉進自己的班級，這是權限漏洞，修掉了。',
      ]),
    ],
    'photos': [('img/wordmemo.jpg?v=3', 'WordMemo 首頁')],  # AI 造句批改截圖（img/ai-report.jpg）還沒有，有了再加回來
  },
  {
    'slug': 'radar', 'title': '中原機會雷達', 'kind': '軟體',
    'lede': '每天自動整理八十多個公開來源的競賽、實習、獎學金、出國和講座公告，連中原各系所的網站都有，做成能搜尋、看截止日、請 AI 推薦的網站。',
    'cover': 'img/radar.jpg?v=5', 'cover_dark': 'img/radar-dark.jpg?v=5',
    'meta': [('時間', '2026.10 起'), ('狀態', '已上線，精修中，還沒開始推廣'), ('角色', '發想、開發、維運（AI 輔助）'), ('技術', 'TypeScript、React、Cloudflare Workers／D1／Vectorize、Google 登入、PWA 推播'), ('資料量', '10 月底搬家時一起搬了 5,228 筆公告'), ('目前', '首頁顯示整理了 1,416 則公告（2026.12.25）')],
    'links': [('打開網站 ↗', 'https://cycu-radar-app.johnny970120.workers.dev'), ('專案介紹 ↗', 'https://github.com/johnny-0120/johnny-0120/blob/main/projects/cycu-opportunity-radar/README.md')],
    'sections': [
      ('為什麼做', ['學校的競賽、實習、獎學金公告分散在十幾個網站，常常是看到的時候已經截止了。']),
      ('我自己也在用', ['越南交流和職涯探索競賽，都是我從雷達上看到的。']),
      ('做了什麼', [
        '每天自動抓學校的公開公告來源，12 月起加上各系所的網站，補齊全文，再用 AI 分類標題、抓出截止日。',
        '首頁有精選、截止時間表、收藏和重要提醒；手機可以裝成 App，收到推播。',
        '「問問 AI」：跟它講自己的興趣和經驗，它會從公告裡挑適合的推薦。搜尋用 BM25 加語意搜尋，讓關鍵字不完全一樣也找得到。',
        '首頁和分類插圖換成手繪風格的吉祥物「小雷」，有深色模式。',
        '首頁直接問「你想找什麼？」：快截止、獎金補助、實習工作、比賽作品、學新技能、出國、創業，點一個就列出還能參加的機會。也有「系所限定」和「教職員」兩類。',
        '截止時間表可以同時看公告截止、活動日期和自己的 iLearning 課程期限。',
        '探索頁多了「學業機會」，整理免修、抵免和學分相關的公告。',
        '公告內文會自動分大標、小標，加上「重點速覽」。',
        '第一次用可以看「30 秒學會用」；想用自己的 AI，也能把整理好的內容複製過去問。',
      ]),
      ('遇到的難題', [
        '學校來源很多，常有某個網站逾時或回 503。抓取改成一個來源失敗不影響其他來源，也幫每個來源設了時間上限。',
        'AI 分類每天有用量上限，所以分批處理、先存結果再確認，不會重複花額度。',
        '10 月底把整個網站搬到 Cloudflare，5,228 筆資料搬完後兩邊的筆數和雜湊都核對過。',
      ]),
    ],
    'og': 'img/radar-awaken-force-silver.jpg',
    'award': {'photo': 'img/radar-awaken-force-silver.jpg', 'w': 1012, 'h': 1800, 'alt': '我在頒獎台上舉起原力覺醒創意構想類銀獎看板',
              'meta': '2026 年 12 月 16 日・機會獵人', 'title': '原力覺醒創意構想類銀獎', 'sub': '參賽心得',
              'paras': ['開學時我常為了找比賽和講座，在好幾個校內網站之間來回找。我做了中原機會雷達，先讓自己用，再開放給其他同學。報名原力覺醒時，我想知道這個已經能操作的網站，別人用起來會不會也覺得有幫助。',
                        '當天我看著海報，依評審的反應調整講法。有位評審掃了 QR Code，親自試用「問問 AI」，後來還回來問更多細節。現場也有人建議把工具延伸給老師用。下次展演，我想更早把平板交給對方，讓他用自己的需求問一次，再聽他卡在哪裡。',
                        '佳作和銅獎頒完時，我以為自己沒機會了。聽到「機會獵人」拿到銀獎，走上台把看板舉起來，覺得自己的努力終於有了成果。接下來做作品，我還是想從自己真的遇過的問題出發，再找人試用。']},
    'photos': [('img/radar.jpg?v=5', '中原機會雷達首頁'), ('img/radar-explore.jpg?v=5', '探索機會'), ('img/radar-calendar.jpg?v=5', '截止時間表'), ('img/radar-ai.jpg?v=5', '問問 AI'), ('img/radar-mobile.jpg?v=5', '手機版首頁')],
  },
  {
    'slug': 'mars', 'title': '火星車降落機', 'kind': '硬體',
    'lede': '2026 火星任務火星車降落競賽的作品。自己用 ESP32 寫四軸飛控，再加一顆會看地面標記的相機，讓機體自己找降落點。',
    'cover': 'img/mars-rover.jpg',
    'meta': [('比賽', '2026 火星任務　火星車降落競賽（東海大學、國立自然科學博物館）'), ('時間', '2026.10 – 2026.11'), ('結果', '完賽，成果不理想'), ('角色', '飛控、相機、機構設計（降落傘由同學製作）'), ('技術', 'ESP32、XIAO ESP32S3 相機、MPU 姿態感測、BMP280 氣壓計、PID、3D 列印')],
    'links': [],
    'sections': [
      ('目標', ['讓機體從空中自己找到地上的標記，穩穩降落。']),
      ('做了什麼', [
        '主飛控：用 ESP32 自己寫四軸飛控，200 Hz 的控制迴圈裡做姿態估測和 PID，再用 BMP280 氣壓計算高度。',
        '相機板：XIAO ESP32S3 相機負責看地面，辨識結果透過 UART 傳給主飛控；定位用 AprilTag 標記。',
        '降落傘分離和脫離各用一顆伺服馬達控制，另外有保險開關，避免馬達意外啟動。',
        '機體是 3D 列印的藍色框架。飛控、相機和機構都是我設計的，同學負責做降落傘。',
      ]),
      ('遇到的難題', [
        'ESP32 的開發工具不支援中文路徑，專案一放在中文資料夾就編譯失敗，最後把實體檔案放在英文路徑，再用資料夾連結對回來。',
        '沒有接感測器時程式不能當機，所以加了故障偵測，感測器讀不到會自動重試並回報狀態。',
        '比賽前一晚燒壞一顆特殊馬達，臨時買不到替換。先試三軸不穩，最後改成雙軸轉向，讓降落傘一直張著，用剩下的葉片控制方向。',
        '第一天晚上用的學校電腦被 BitLocker 鎖住，隔天借筆電花一到兩個小時把程式推回來，救回一部分。之後關鍵零件我都會多備一份，程式做完一段就備份。',
      ]),
    ],
    'model3d': True,
    'photos': [('img/mars-rover.jpg', '完成的機體'), ('img/mars-crew.jpg', '團隊合照'), ('img/mars-field.jpg', '比賽場地上的機體'), ('img/mars-build.jpg', '組裝'), ('img/mars-day.jpg', '比賽當天在場邊調整'), ('img/cert-mars.jpg', '參賽證明')],
  },
  {
    'slug': 'trc', 'title': 'TRC XY 平衡模塊', 'kind': '硬體',
    'lede': '臺灣機器人競賽的作品：裝在物流無人車上的配重補償模組，讓疊高的貨物在轉彎、煞車時比較不容易翻倒。',
    'cover': 'img/trc-xy.jpg',
    'meta': [('比賽', '臺灣機器人競賽　運輸物流應用領域'), ('隊伍', '蠑螈'), ('角色', '機械構想、製作'), ('時間', '2026.10 起'), ('狀態', '2026.12.24 正式入圍，準備做實體')],
    'links': [],
    'sections': [
      ('要解決的問題', ['工廠常把貨物疊得很高，無人車轉彎、煞車或被撞時有翻倒的風險，現場多半只能放慢速度。']),
      ('怎麼做', [
        '載台四個角裝荷重元，量四個角的受力，算出往哪一邊快要倒、還剩多少餘裕。',
        'X、Y 兩軸用同步帶和直線滑軌帶動一塊配重，Y 軸帶整組 X 機構，X 軸帶配重，在平面上移到需要的位置。',
        '每一軸用 2 顆 775 直流馬達左右同步驅動，兩軸共 4 顆，讓滑台受力平均、不會卡住。原本規劃 8 顆，模擬後發現 4 顆就夠。',
        '配重的移動用 PID 加 S 曲線控制，限制速度和加速度，避免移動時反而晃到車體。',
      ]),
      ('模擬結果', ['以下都是電腦模擬，還沒有實測。', '裝上模組後，要把車子推倒的力多了約 11–12%，主要是因為模組讓車子變重。', '煞車時配重先往後移，輪子離地的高度少了約 21–43%，但車子開始翻倒的門檻只提高約 1%。', '突然被撞時配重來不及反應，所以它是用在可以預期的轉彎、煞車和貨物放偏。']),
      ('接下來要改的地方', ['主動配重目前效果還小：左右方向能動的配重只有 1 公斤，模組重心又在 60 公分高。', '下一版要加重配重、把模組裝低。模擬中左右配重加到 6 公斤、重心降到 35 公分，轉彎的翻覆門檻可以提高 5.0–7.1%。', '2026 年 12 月 24 日通過競賽審查、正式入圍，接下來做實體來驗證。']),
    ],
    'photos': [('img/trc-xy.jpg', '整體 3D 圖'), ('img/trc-xy-top.jpg', '俯視圖'), ('img/trc-xy-side.jpg', '側面')],
  },
  {
    'slug': 'tdtu', 'title': '越南孫德勝大學（TDTU）國際交流', 'kind': '國際交流', 'work': False,
    'lede': '五天在胡志明市：逛市區、剛好碰上越南文化節；到孫德勝大學參觀實驗室、用英文做 PID 學術討論、踢足球友誼賽；第四天自己報了湄公河一日遊。',
    'cover': 'img/tdtu-ilove.jpg',
    'meta': [('時間', '2026.11.23 – 11.27'), ('地點', '越南胡志明市、孫德勝大學（TDTU）、湄公河'), ('身分', '錄取電資學士班的海外參訪')],
    'links': [],
    'sections': [
      ('怎麼去的', ['這個交流是我從自己做的機會雷達上看到的。用做過的影像辨識專案和剪片經驗申請，錄取電資學士班的海外參訪。']),
      ('在 TDTU 的一天', [
        '參觀系所和實驗室，最有印象的是無人機實驗室。他們做了一架四軸無人機，想做到可以追蹤飛彈的感覺。因為我在火星競賽也做過無人機，就跟他們討論了很多，也留了聯絡方式，之後想和他們合作。',
        '工程實驗室裡大多是教學用的器具，有很多做實驗和觀測的工具。',
        '中午對方的同學約我們一起去吃飯，跟著去外面當地人吃的地方，吃了一道類似豬排飯的料理，還喝了草莓奶昔，便宜又好喝。',
        '下午是學術交流。我們這組負責 PID，全程用英文和他們的學生討論：他們畫流程圖，我們提供想法。',
        '最後是足球友誼賽。我們好像有拿到 1 分，但基本上是被打爆。之前沒踢過足球，踢起來非常有趣。',
      ]),
      ('我的心得', [
        '這次學術討論的成效沒有非常好，因為我們有些人一開始不知道題目在做什麼，而這些內容對方上課都學過。下次交流如果題目可以先給，就知道要準備什麼，過程中也不會那麼無助。',
        '很幸運剛好碰上越南文化節，煙火我錄了全程 15 分鐘，人潮也非常誇張。',
        '公園裡好多人在踢藤球，台灣幾乎看不到；統一宮有點像我們的中正紀念堂；越南物價跟台灣差不多。',
        '湄公河一日遊認識了一位去過好多國家的澳洲背包客，一起抱了蟒蛇；也認識一位做 IT 顧問的印度公司 CEO，交換了 LinkedIn。能在這種地方遇到一個 CEO 真的很幸運。',
      ]),
      ('五天的行程', [
        '11/23　飛到胡志明市，吃春捲和炸春捲，晚上上 Landmark 81 看夜景。',
        '11/24　中央郵局、粉紅教堂、書街、統一宮，晚上剛好碰上越南文化節。',
        '11/25　到孫德勝大學：無人機實驗室、PID 英文討論、足球友誼賽。',
        '11/26　自己報湄公河一日遊：寺廟、椰子糖、騎腳踏車、手划船、餵鱷魚、抱蟒蛇。',
        '11/27　返臺。',
      ]),
    ],
    'photos': [('img/tdtu-ilove.jpg', 'I love TDTU 合照'), ('img/tdtu-drone.jpg', 'TDTU 無人機實驗室'), ('img/tdtu-workshop.jpg', 'TDTU 與中原學術交流研討會'), ('img/tdtu-lab.jpg', 'TDTU 自動化實驗設備'), ('img/tdtu-football.jpg', '足球友誼賽'),
               ('img/vn-postoffice.jpg', '胡志明市中央郵局'), ('img/vn-bookstreet.jpg', '胡志明市書街'), ('img/vn-palace.jpg', '統一宮前合照'), ('img/vn-cityhall.jpg', '市政廳夜景'), ('img/vn-landmark81.jpg', 'Landmark 81 夜景'),
               ('img/vn-boat-selfie.jpg', '湄公河船上自拍'), ('img/vn-canal.jpg', '湄公河椰林水道'), ('img/vn-buddha.jpg', '永長寺臥佛'), ('img/vn-boat-group.jpg', '湄公河回程船上合照')],
  },
]

def e(t): return html.escape(t, quote=True)

def page(p):
    dark = f' data-dark="../{p["cover_dark"]}"' if p.get('cover_dark') else ''
    meta = ''.join(f'<div><dt>{e(k)}</dt><dd>{e(v)}</dd></div>' for k, v in p['meta'])
    links = ''.join(f'<a href="{e(u)}" target="_blank" rel="noopener">{e(t)}</a>' for t, u in p['links'])
    secs = ''
    for h, paras in p['sections']:
        body = ''.join(f'<li>{e(x)}</li>' for x in paras) if len(paras) > 1 else f'<p>{e(paras[0])}</p>'
        if len(paras) > 1: body = f'<ul>{body}</ul>'
        secs += f'<section class="pj-sec"><h2>{e(h)}</h2>{body}</section>\n'
    photos = ''.join(f'<button class="ph"><img src="../{e(s)}" alt="{e(a)}" loading="lazy"></button>' for s, a in p['photos'])
    # 量子健檢門診的頁面是手寫的（projects/quantum.html），不在 PROJECTS 裡，但一樣列在「其他作品」第一個
    others = '<a href="quantum.html">量子健檢門診</a>' + ''.join(f'<a href="{q["slug"]}.html">{e(q["title"])}</a>' for q in PROJECTS if q is not p and q.get('work', True))
    imap = '\n<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/"}}</script>' if p.get('model3d') else ''
    m3d = '''
  <section class="pj-sec"><h2>3D 模型</h2><p>外艙、上蓋和螺旋槳護架都是我自己建模、再拿去 3D 列印的。可以拖曳轉過來看。</p>
    <figure class="m3d">
      <div class="m3d-tabs" role="tablist" aria-label="選零件"><button type="button" role="tab" data-part="mars-shell" aria-selected="true">外艙</button><button type="button" role="tab" data-part="mars-lid" aria-selected="false">上蓋</button><button type="button" role="tab" data-part="mars-guard" aria-selected="false">螺旋槳護架</button></div>
      <div class="m3d-view"><img class="m3d-fallback" src="../img/mars-rover.jpg" alt="完成的機體"></div>
      <figcaption class="m3d-hint">往下捲就會載入 3D 模型</figcaption>
    </figure>
  </section>
''' if p.get('model3d') else ''
    aw = p.get('award')
    if aw:
        cover = ('<section class="pj-award" id="competition" aria-labelledby="competition-title">\n'
                 '    <figure class="pj-cover pj-award-photo">\n'
                 f'      <img src="../{e(aw["photo"])}" width="{aw["w"]}" height="{aw["h"]}" alt="{e(aw["alt"])}" fetchpriority="high">\n'
                 '    </figure>\n'
                 '    <div class="pj-award-copy">\n'
                 f'      <p class="pj-award-meta">{e(aw["meta"])}</p>\n'
                 f'      <h2 id="competition-title">{e(aw["title"])}</h2>\n'
                 f'      <h3>{e(aw["sub"])}</h3>\n'
                 + ''.join(f'      <p>{e(x)}</p>\n' for x in aw['paras'])
                 + '    </div>\n  </section>')
    else:
        cover = f'<figure class="pj-cover"><img src="../{e(p["cover"])}"{dark} alt="{e(p["title"])}"></figure>'
    return f'''<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(p["title"])}｜徐專洧</title>
<meta name="description" content="{e(p["lede"])}">
<meta property="og:title" content="{e(p["title"])}｜徐專洧">
<meta property="og:description" content="{e(p["lede"])}">
<meta property="og:image" content="https://johnny-0120.github.io/{p.get("og", "img/share-zh.jpg")}">
<link rel="canonical" href="https://johnny-0120.github.io/projects/{p["slug"]}.html">
<link rel="alternate" hreflang="zh-Hant" href="https://johnny-0120.github.io/projects/{p["slug"]}.html">
<link rel="alternate" hreflang="en" href="https://johnny-0120.github.io/en/projects/{p["slug"]}.html">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='14' fill='%2317243A'/><text x='32' y='44' font-size='34' text-anchor='middle' fill='%23EDF4FC' font-family='serif'>洧</text></svg>">
<script>try{{var t=localStorage.getItem("theme");if(t==="dark"||t==="light")document.documentElement.setAttribute("data-theme",t)}}catch(e){{}}</script>
<link rel="preload" href="../fonts/wan-sb.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../style.css?v=49">{imap}
</head>
<body class="pj">
<header class="bar">
  <a class="bar-name" href="../">徐專洧</a>
  <nav class="bar-nav" id="nav" aria-label="主選單">
    <a href="../#works">作品</a>
    <a href="../#timeline">經歷</a>
    <a href="../#contact">聯絡</a>
  </nav>
  <div class="bar-right">
    <a class="lang-btn" href="../en/projects/{p["slug"]}.html" hreflang="en" lang="en" aria-label="English version">EN</a>
    <button class="theme-btn" type="button" aria-label="切換深色／淺色模式"><span class="ico"></span><span class="lbl">深色</span></button>
  </div>
</header>
<main class="pj-main">
  <a class="pj-back" href="../{'#works' if p.get('work', True) else '#x-tdtu'}">{'← 回到作品' if p.get('work', True) else '← 回到經歷'}</a>
  <p class="pj-kind">{e(p["kind"])}</p>
  <h1 class="pj-title">{e(p["title"])}</h1>
  <p class="pj-lede">{e(p["lede"])}</p>
  {cover}
  <dl class="pj-meta">{meta}</dl>
  {f'<p class="work-links pj-links">{links}</p>' if links else ''}
  {secs}{m3d}
  <section class="pj-sec"><h2>照片</h2><div class="masonry">{photos}</div></section>
  <nav class="pj-more"><p>其他作品</p>{others}</nav>
</main>
<footer class="foot"><p>© 2026 徐專洧。網站上的照片請勿轉用。</p><a href="../">回到首頁 ↑</a></footer>
<div class="lightbox" hidden><button class="lb-close" aria-label="關閉">關閉 ✕</button><img alt=""></div>
<script src="../main.js?v=40"></script>
</body>
</html>
'''

for p in PROJECTS:
    (here / 'projects' / f'{p["slug"]}.html').write_text(page(p), encoding='utf-8', newline='\n')
    print('projects/' + p['slug'] + '.html')
