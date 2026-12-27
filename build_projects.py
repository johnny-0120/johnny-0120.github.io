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
    'lede': '給高中生背英文單字的網站。先測出程度，再用諧音、故事這些好記的方法把字記起來，老師也能看到學生學到哪裡。',
    'cover': 'img/wordmemo.jpg?v=3', 'cover_dark': 'img/wordmemo-dark.jpg?v=3',
    'meta': [('時間', '2026.03 第一版　2026.11 重寫上線'), ('狀態', '已上線，精修中，之後給我的家教學生用'), ('角色', '獨立開發（AI 輔助）'), ('技術', 'Cloudflare Workers、D1、OpenRouter、Google 登入、PWA'), ('費用', '全部用免費方案')],
    'links': [('看介紹 ↗', 'https://wordmemo.johnny970120.workers.dev/about'), ('直接試用 ↗', 'https://wordmemo.johnny970120.workers.dev')],
    'sections': [
      ('為什麼做', [
        '我試過網路上的單字工具，用完還是沒真正學起來。所以我想自己做一個，要給我的家教學生用。',
        '我最看重兩件事。第一是用諧音幫忙記，因為諧音非常好記。第二是老師要看得到學生目前的學習狀況，才知道接下來該教什麼。',
      ], 'prose'),
      ('學生怎麼用', [
        '先做程度測驗：從自己的年級開始，每 4 題看一次表現，答得好就變難、答不好就變簡單，最多 28 題就能找到適合的起點。',
        '再用記憶法背單字：每個字都配上字根、諧音、小故事、例句或常見搭配，挑一個自己最好記的。',
        '答錯的字很快會再出現，答對的字隔久一點才複習。太簡單或太難都可以說，它會跟著調整。',
        '學會的字可以拿來造句、寫作文，AI 會指出文法問題，並建議怎麼改。',
        '單字以大考中心公布的高中 6000 字為主，也有英檢、多益、雅思和托福。手機打開就能用，不登入也可以先試。',
      ]),
      ('老師怎麼用', [
        '老師可以開一個班級，指派單字範圍、自訂單字、測驗或作文。每個任務都有結果頁，看得到誰做完了、學生什麼時候練習，還有最常錯的是哪些字。',
      ], 'prose'),
      ('遇到的難題', [
        '第一版需要一台一直開著的主機。後來我把它整個重寫，搬到 Cloudflare 的雲端服務上，不用自己顧主機，也能用免費方案。',
        'AI 批改用的是免費額度，用完就沒了。所以沒有登入的人不能用 AI 功能，避免額度一下子被用光。',
        '測試時發現，一般老師竟然可以把別人的學生拉進自己的班級。這是權限的漏洞，已經修掉了。',
      ]),
    ],
    'photos': [('img/wordmemo.jpg?v=3', 'WordMemo 首頁')],  # AI 造句批改截圖（img/ai-report.jpg）還沒有，有了再加回來
  },
  {
    'slug': 'radar', 'title': '中原機會雷達', 'kind': '軟體',
    'lede': '把學校散在各處的比賽、實習、獎學金和講座公告，每天自動收集到同一個網站。可以搜尋、看截止日，也可以直接跟 AI 說你想找什麼。',
    'cover': 'img/radar.jpg?v=5', 'cover_dark': 'img/radar-dark.jpg?v=5',
    'meta': [('時間', '2026.10 起'), ('狀態', '已上線，精修中，還沒開始推廣'), ('角色', '發想、開發、維運（AI 輔助）'), ('技術', 'TypeScript、React、Cloudflare Workers／D1／Vectorize、Google 登入、PWA 推播'), ('資料量', '10 月底搬家時一起搬了 5,228 筆公告'), ('目前', '首頁顯示整理了 1,416 則公告（2026.12.25）')],
    'links': [('打開網站 ↗', 'https://cycu-radar-app.johnny970120.workers.dev'), ('專案介紹 ↗', 'https://github.com/johnny-0120/johnny-0120/blob/main/projects/cycu-opportunity-radar/README.md')],
    'sections': [
      ('為什麼做', [
        '學校的比賽、實習和獎學金公告，分散在各個處室和系所的網站。想找機會，就得一個一個網站打開來看，常常是看到的時候已經截止了。',
        '開學的時候我就想：如果能把這些資訊全部集中在一起，再按照我想要的方式推播給我，那不是很好嗎？我自己也用得到，所以就把它做成網站，讓大家可以一起使用。',
        '後來我自己也真的靠它找到機會：越南交流和職涯探索競賽，都是從這裡看到的。',
      ], 'prose'),
      ('可以怎麼用', [
        '直接找：首頁有快截止、獎金補助、實習工作、比賽作品、學新技能、出國、創業等分類，點一個就列出還能參加的機會。也有「系所限定」和「教職員」兩類。',
        '問 AI：不知道要找什麼的時候，打開「問問 AI」，像聊天一樣說自己的科系、興趣和經驗，它會從公告裡挑出適合的。',
        '看期限：截止時間表把報名截止、活動日期和自己的課程作業期限放在同一個月曆上。',
        '收藏和提醒：看到想參加的可以先存起來。手機可以把它裝成 App，收到推播。',
      ]),
      ('它背後怎麼運作', [
        '每天自動看八十多個公開網站，包含學校各處室，12 月起也加上各系所的網站。看到新公告就把全文抓下來，再由 AI 分類、找出截止日。',
        '搜尋除了比對關鍵字，也會比對意思，所以用字不完全一樣也找得到。',
        '網站的吉祥物叫「小雷」。白天和夜間兩種畫面都有。',
      ]),
      ('遇到的難題', [
        '來源很多，常常有某個網站特別慢或連不上。所以我讓每個來源各跑各的，也設了等待時間上限，一個壞掉不會影響其他的。',
        'AI 每天能用的次數有限，所以公告分批處理，先把結果存好再做下一批，不會重複花額度。',
        '10 月底網站換了主機，5,228 筆公告要整批搬過去。搬完後逐一核對兩邊的筆數和內容，確定沒有漏掉。',
      ]),
      ('參賽心得：為什麼拿它去比原力覺醒', [
        '之所以想拿「中原機會雷達」去比這一場，是因為我已經做出一個大概的雛形，想拿去比賽試試看，也希望藉此驗證這個想法到底是否真的可行。',
        '比賽前我最有把握的是「問問 AI」，因為這是一般公告網站沒有的功能。只要說出自己的需求，它就會分析，然後推薦適合的活動。我最擔心的是其他組實力很強，做出更能切中痛點的作品。不過說真的，也沒有到過度焦慮，就是抱著順其自然的心態過去。',
      ], 'prose'),
      ('參賽心得：在展場的那一天', [
        '到了現場，第一眼看到好多海報，發現我們的展位在很後面，幾乎沒有人會走過去。當下心情有點複雜，想著這樣要怎麼吸引評審。',
        '第一位評審大多在低頭寫自己的東西。我還是持續介紹、說明創新的地方在哪裡，也拿平板給他看畫面，但他沒有進一步操作或提問，我心裡還是有點心灰意冷。',
        '第二位評審非常認真聽我介紹，覺得方向很好。我們聊了很多細節，他真的掃了 QR Code 試用「問問 AI」，後來甚至又回來聽我講了一次。他給了我很多建議，我之後也會參考這些建議繼續做。',
        '現場我其實沒有照原本的講稿走，很多都是看著海報，依照評審的反應直接講。也有人建議可以讓老師使用，因為比起學生，教師平常不見得有那麼多資源。後來網站就多了「教職員」這一類。',
        '我也去看了其他作品：有一組用彈簧和各種小零件組出一個避震器，非常酷；有個朋友做了能發電的避震器；還有一位朋友用橫向平衡的方式篩花生，最後拿到金獎。看了這麼多作品，我發現從實際應用出發的作品比較吃香，我的作品正好切在這一塊，這應該也是這次能得獎的原因。',
      ], 'prose'),
      ('參賽心得：銀獎，還有接下來', [
        '頒獎前，我以為自己大概只會拿到佳作或銅獎。當銅獎跟佳作都頒完時，我想說慘了，這次是不是沒機會得獎了，心情一度掉到谷底。結果宣布銀獎是我們時，真的超級開心，走上台拿看板時整個人非常感動。',
        '從準備到頒獎，我最滿意的是自己講解時的表現。前一天很累、幾乎沒睡，當天還是全力以赴介紹作品在做什麼，也在過程中理清了自己的思緒，更清楚未來該往哪個方向發展。',
        '如果能重來一次，我不會讓自己前一天那麼晚睡。另外，就算評審當下沒看我，我也一定要引導他實際操作網站，這樣他才能真正體會到作品的好。',
        '之後做作品，我要多從真的痛點出發，也要更理解自己的作品在做什麼，讓別人詢問的時候，不會覺得我沒有真材實料。原本沒有想過真的會得名，只是想拿自己的作品去試試看，結果它真的拿到了成果。',
      ], 'prose'),
    ],
    'og': 'img/radar-awaken-force-silver.jpg',
    'award': {'photo': 'img/radar-awaken-force-silver.jpg', 'w': 1012, 'h': 1800, 'alt': '我在頒獎台上舉起原力覺醒創意構想類銀獎看板',
              'meta': '2026 年 12 月 16 日・機會獵人', 'title': '原力覺醒創意構想類銀獎', 'sub': '這是什麼比賽',
              'paras': ['原力覺醒是中原大學電資學院的創意構想競賽，每一隊用海報向評審介紹自己的作品。我們的隊名是「機會獵人」，參賽作品就是中原機會雷達。', '有一位評審現場掃了 QR Code，親自試用「問問 AI」，問了很多細節，後來又回來聽我講了一次。最後我們拿到創意構想類的銀獎。完整的參賽心得寫在這一頁的下面。']},
    'photos': [('img/radar.jpg?v=5', '中原機會雷達首頁'), ('img/radar-explore.jpg?v=5', '探索機會'), ('img/radar-calendar.jpg?v=5', '截止時間表'), ('img/radar-ai.jpg?v=5', '問問 AI'), ('img/radar-mobile.jpg?v=5', '手機版首頁')],
  },
  {
    'slug': 'mars', 'title': '火星車降落機', 'kind': '硬體',
    'lede': '2026 火星任務火星車降落競賽的作品。比賽要做一個著陸艙，帶著火星車從空中安全降落，再讓車子從艙裡開出來。',
    'cover': 'img/mars-rover.jpg',
    'meta': [('比賽', '2026 火星任務　火星車降落競賽（東海大學、國立自然科學博物館）'), ('時間', '2026.10 – 2026.11'), ('結果', '完賽，成果不理想'), ('角色', '飛控、相機、機構設計（降落傘由同學製作）'), ('技術', 'ESP32、XIAO ESP32S3 相機、MPU 姿態感測、BMP280 氣壓計、PID、3D 列印')],
    'links': [],
    'sections': [
      ('原本的設計', [
        '我們的想法是把降落傘和螺旋槳放在一起。降落傘先讓機體慢下來，四顆螺旋槳負責保持平衡，再用一顆相機看地上的標記，讓機體自己找降落點。',
        '控制飛行的程式和電路、相機、還有整個機體的結構都是我設計的，同學負責做降落傘。機體是我自己建模，再用 3D 列印做出來的。',
      ], 'prose'),
      ('機體裡有什麼', [
        '控制飛行的主板：用一塊叫 ESP32 的小型控制板，每秒讀 200 次感測器，算出機體歪了多少，再調整馬達把它拉正。高度用氣壓計來算。',
        '負責看路的相機板：相機看到地上的方形標記後，算出它在哪個方向，再把結果傳給主板。',
        '降落傘的控制：兩顆小馬達分別負責打開和脫離降落傘。另外加了保險開關，避免螺旋槳在準備時突然轉起來。',
      ]),
      ('做的時候卡住的地方', [
        'ESP32 的開發工具不能放在中文名稱的資料夾裡，一放就編譯失敗。最後把檔案搬到英文路徑才解決。',
        '感測器沒接好時，程式會整個停住。後來加了故障偵測，讀不到就自動重試，並回報是哪裡出問題。',
      ]),
      ('我的心得：比賽前一晚，馬達燒壞了', [
        '比賽的過程非常波折。比賽前一天晚上測試時，我的一顆馬達燒壞了。那是比較特別的馬達，沒辦法臨時在賽前買到。商家一次只能買四個，所以我當初只訂了一組。',
        '這時候只剩下三顆馬達可以用。一開始先測試用三顆來轉向和後退，但太不穩定，後來改成只用兩顆來控制方向，並讓降落傘一直張著，用剩下的葉片做轉向。到最後其實已經不太像無人機了。',
      ], 'prose'),
      ('我的心得：程式也不見了', [
        '比賽一共兩天。第一天做完測試後，當天晚上我用的學校電腦被 BitLocker 鎖住，那是 Windows 的硬碟加密功能，裡面的東西全部拿不出來。',
        '隔天我借了一台筆電，花了大概一到兩個小時，從手邊還有的東西把程式推回來。雖然救回一部分，但很多東西還是不見了，最後的成果自然也不理想。',
      ], 'prose'),
      ('我的心得：學到的事', [
        '雖然很衰、很辛苦，但也學到了很多。我原本根本不懂無人機，做完這個比賽才真的懂了。',
        '還有兩個很實際的教訓：材料一定要多備一份，每一次做完一定要隨時備份。',
      ], 'prose'),
    ],
    'model3d': True,
    'photos': [('img/mars-rover.jpg', '完成的機體'), ('img/mars-crew.jpg', '團隊合照'), ('img/mars-field.jpg', '比賽場地上的機體'), ('img/mars-build.jpg', '組裝'), ('img/mars-day.jpg', '比賽當天在場邊調整'), ('img/cert-mars.jpg', '參賽證明')],
  },
  {
    'slug': 'trc', 'title': 'TRC XY 平衡模塊', 'kind': '硬體',
    'lede': '一個裝在物流無人車上的平衡裝置。貨疊得太高時，它會移動一塊配重，讓車子在轉彎和煞車時比較不容易翻倒。這是我們參加臺灣機器人競賽的作品。',
    'cover': 'img/trc-xy.jpg',
    'meta': [('比賽', '臺灣機器人競賽　運輸物流應用領域'), ('隊伍', '蠑螈'), ('角色', '機械構想、製作'), ('時間', '2026.10 起'), ('狀態', '2026.12.24 正式入圍，準備做實體')],
    'links': [],
    'sections': [
      ('要解決的問題', [
        '工廠和倉庫會用無人車搬貨。貨物疊得越高，車子轉彎、煞車或被撞到時就越容易翻倒，所以現場多半只能讓車子開慢一點，搬貨也就跟著變慢。',
      ], 'prose'),
      ('我們的做法', [
        '我們在車子和貨物之間加一層裝置，裡面有一塊會移動的配重。車子快要往右倒，配重就往左移，把車子壓回來。',
        '怎麼知道車子快倒了：裝置的四個角各有一個量重量的感測器。比較四個角的受力，就能算出重量偏向哪一邊、離翻倒還有多遠。',
        '怎麼移動配重：前後和左右各用 2 顆馬達，透過皮帶帶動配重，總共 4 顆。原本規劃 8 顆，模擬後發現 4 顆就夠。',
        '怎麼不幫倒忙：配重移動得太突然，反而會晃到車子。所以控制程式會讓它慢慢加速、慢慢停下來。',
      ]),
      ('電腦模擬的結果', [
        '目前還沒有做出實體，下面都是電腦模擬的數字。',
        '裝上這個裝置後，要多用約 11–12% 的力才推得倒車子。不過這主要是因為裝置本身讓車子變重。',
        '配重在煞車時最有用。它先往後移，輪子被抬離地面的高度就少了約 21–43%。但車子開始翻倒的門檻只提高約 1%。',
        '如果是突然被撞，配重來不及反應。所以它適合用在可以事先知道的情況，像是轉彎、煞車，或是貨物放偏了。',
      ]),
      ('接下來要改的地方', [
        '模擬也讓我們看到問題：左右方向能動的配重只有 1 公斤，整個裝置的重心又在 60 公分高，所以轉彎時幾乎幫不上忙。',
        '下一版要把配重加重、裝置裝低。模擬中，把左右配重加到 6 公斤、重心降到 35 公分，轉彎時的翻倒門檻可以提高 5.0–7.1%。',
        '2026 年 12 月 24 日，我們通過競賽審查、正式入圍。接下來要把實體做出來，看看真的東西和模擬差多少。',
      ], 'prose'),
    ],
    'photos': [('img/trc-xy.jpg', '整體 3D 圖'), ('img/trc-xy-top.jpg', '俯視圖'), ('img/trc-xy-side.jpg', '側面')],
  },
  {
    'slug': 'tdtu', 'title': '越南孫德勝大學（TDTU）國際交流', 'kind': '國際交流', 'work': False,
    'lede': '2026 年 11 月，我跟著中原電資學士班到越南胡志明市五天，和孫德勝大學（TDTU）的學生交流。這一頁是我回來之後講的心得，從第一天寫到最後一天。',
    'cover': 'img/tdtu-ilove.jpg',
    'meta': [('時間', '2026.11.23 – 11.27'), ('地點', '越南胡志明市、孫德勝大學（TDTU）、湄公河'), ('身分', '錄取電資學士班的海外參訪')],
    'links': [],
    'sections': [
      ('怎麼去的', [
        '這個交流是我從自己做的機會雷達上看到的。我用做過的影像辨識專案和剪片經驗去申請，最後錄取。',
      ], 'prose'),
      ('第一天：抵達胡志明市', [
        '我們飛到了胡志明市，出海關比我想像中快蠻多的。之後搭車前往飯店，就開始自由活動。',
        '我們吃了越南春捲，還有炸春捲，真的很好吃，我覺得炸春捲是最好吃的。另外也吃了一些越南甜品、牛肉河粉。之後跑去逛當地的購物中心，發現越南物價跟台灣差不多。',
        '到了晚上，我們去地標 Landmark 81，直接上到最高樓拍了很多夜景，非常漂亮。晚上還去了一條步行街，裡面有很多人在跳舞。',
      ], 'prose', [('img/vn-landmark81.jpg', 'Landmark 81 夜景')]),
      ('第二天：逛市區，剛好遇上文化節', [
        '我們去了中央郵局、粉紅教堂還有書街。書街非常漂亮，尤其背景有粉紅教堂襯托，整個感覺非常好。中央郵局也很大，我在裡面買了很多伴手禮帶回來。',
        '中午吃飯時我嘗試了鴨仔蛋，一開始覺得很恐怖不敢吃，但後來覺得其實還好。接著去了咖啡公寓，裡面有好多咖啡廳，竟然還有 CoCo，蠻酷的。外面是一個大廣場，因為當天要辦文化節、晚上會放煙火，早上就看到他們在架設設備。',
        '之後去了統一宮，裡面很大，很熱很悶，是一個具紀念性意義的地方，有點像我們中正紀念堂的感覺。參觀完後去了一個公園，好多人在踢藤球，非常有趣，台灣幾乎看不到有人在踢。',
        '到了晚上我們去參加文化節。市政廳很漂亮，夜景也是。文化節真的很誇張，煙火我錄了全程 15 分鐘，真的很讚。人潮也非常恐怖，過馬路時一大堆人直接跨過鐵柵欄衝過去。很幸運這幾天剛好能遇到。',
      ], 'prose', [('img/vn-postoffice.jpg', '胡志明市中央郵局'), ('img/vn-bookstreet.jpg', '胡志明市書街'), ('img/vn-palace.jpg', '統一宮前合照'), ('img/vn-cityhall.jpg', '市政廳夜景')]),
      ('第三天上午：參觀孫德勝大學', [
        '早上到了學校，他們先介紹校園，拍了大合照後帶我們參觀系所與實驗室。工程實驗室裡大多是教學用的器具，有很多做實驗和觀測的工具。',
        '最有印象的是一個做無人機的實驗室。他們做了一架很有趣的四軸無人機，想做到可以追蹤飛彈的感覺。因為我之前也有在火星競賽做無人機，就跟他們討論了很多，也留了聯絡方式，之後會想和他們合作。',
        '中午，對方其中一個人問我們要不要一起去吃東西。我們就跟著去外面當地人吃的地方，吃了一道有點像我們爌肉飯的牛肉飯，非常好吃，還喝了草莓奶昔，很便宜又好喝。',
      ], 'prose', [('img/tdtu-ilove.jpg', 'I love TDTU 合照'), ('img/tdtu-drone.jpg', 'TDTU 無人機實驗室'), ('img/tdtu-lab.jpg', 'TDTU 自動化實驗設備')]),
      ('第三天下午：用英文討論，還有踢足球', [
        '下午是學術交流，每一組討論一個題目。我們這一組是 PID，這是讓機器自動修正誤差的控制方法，像無人機保持平衡就會用到。我們和他們的學生全程用英文討論，他們畫了一個流程圖，我們則是提供一些想法給他們。',
        '雖然我覺得整體的成效沒有非常好，因為我們有些人一開始其實不知道這個東西在幹嘛，而這些內容他們上課都學過。我覺得下次交流的話，題目可以先給，這樣我們才知道到底要交流什麼，過程中也不會那麼無助。',
        '最後是足球友誼賽。我們平時不常踢足球，他們感覺非常強。雖然我們好像有拿到 1 分，但基本上是被他們打爆。不過非常好玩，之前也沒踢過足球，踢起來覺得非常有趣。',
      ], 'prose', [('img/tdtu-workshop.jpg', 'TDTU 與中原學術交流研討會'), ('img/tdtu-football.jpg', '足球友誼賽')]),
      ('第四天：自己報名的湄公河一日遊', [
        '這天全程是自己安排行程，所以我們報了一個湄公河一日遊。第一個景點是一間寺廟，有一尊大佛、一尊大菩薩和一尊臥佛，我覺得很酷，拍了一些照片。',
        '接著就去了湄公河。湄公河真的很大，水沒有到很乾淨，上面常常漂著很多像棕櫚樹的葉子。河上面還有很多渡輪在運輸東西，一般來說河不太會運送貨物，但他們的河會，覺得滿酷的。',
        '我們先到椰子島，看他們怎麼做椰子糖，我覺得非常有趣，就買了很多。之後在島上騎腳踏車，沿途很好玩；又去體驗手划船，戴著他們的斗笠在上面看船、拍拍照。',
        '島上還養了一大群鱷魚，嘴巴一直張開開的，很好笑。那邊可以餵鱷魚，我就一直在那邊「釣鱷魚」，好幾隻都想吃但吃不到。中午那餐算是我覺得這幾天最好吃的一餐，都是當地的料理。',
        '後來到了另外一座島，體驗抱蟒蛇。蟒蛇很大隻，直接放在我們身上，真的很恐怖但蠻有趣的。我們還在現場一邊吃水果，一邊聽他們唱越南當地的民謠。',
      ], 'prose', [('img/vn-buddha.jpg', '永長寺臥佛'), ('img/vn-canal.jpg', '湄公河椰林水道'), ('img/vn-boat-selfie.jpg', '湄公河船上自拍'), ('img/vn-boat-group.jpg', '湄公河回程船上合照')]),
      ('在船上認識的人', [
        '同團的人也是這趟非常重要的部分。有一個背包客是澳洲人，他去過好多好多國家，人真的很有趣。他說自己以前也抓過一條蛇，我們就一起抱蟒蛇，也一直聊他去過哪些國家跟經歷的感想。',
        '另外還有一對印度情侶，那個男生是一家公司的 CEO，公司是做 IT 顧問的，幫企業做客製化軟體。我們還交換了 LinkedIn 和 WhatsApp，之後也可以交流。能在這種地方遇到一個 CEO，真的很幸運。',
      ], 'prose'),
      ('最後一天：回程', [
        '最後一天早上，時間差不多就去機場回程了。要回程了，其實也蠻難過的。',
      ], 'prose'),
    ],
    'photos': [],
  },
]

def e(t): return html.escape(t, quote=True)

def page(p):
    dark = f' data-dark="../{p["cover_dark"]}"' if p.get('cover_dark') else ''
    meta = ''.join(f'<div><dt>{e(k)}</dt><dd>{e(v)}</dd></div>' for k, v in p['meta'])
    links = ''.join(f'<a href="{e(u)}" target="_blank" rel="noopener">{e(t)}</a>' for t, u in p['links'])
    secs = ''
    # sections 每項：(標題, 段落) 預設排成重點列表；第三個值給 'prose' 就排成一段一段的文章；第四個值是放在該段下面的照片
    for sec in p['sections']:
        h, paras = sec[0], sec[1]
        prose = len(paras) == 1 or (len(sec) > 2 and sec[2] == 'prose')
        body = ''.join(f'<p>{e(x)}</p>' for x in paras) if prose else '<ul>' + ''.join(f'<li>{e(x)}</li>' for x in paras) + '</ul>'
        if len(sec) > 3: body += '<div class="more-photos">' + ''.join(f'<img src="../{e(s)}" alt="{e(a)}" loading="lazy">' for s, a in sec[3]) + '</div>'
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
<meta property="og:image" content="https://johnny-0120.github.io/{p.get("og", p["cover"])}">
<meta property="og:type" content="article">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="https://johnny-0120.github.io/projects/{p["slug"]}.html">
<link rel="alternate" hreflang="zh-Hant" href="https://johnny-0120.github.io/projects/{p["slug"]}.html">
<link rel="alternate" hreflang="en" href="https://johnny-0120.github.io/en/projects/{p["slug"]}.html">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='14' fill='%2317243A'/><text x='32' y='44' font-size='34' text-anchor='middle' fill='%23EDF4FC' font-family='serif'>洧</text></svg>">
<script>try{{var t=localStorage.getItem("theme");if(t==="dark"||t==="light")document.documentElement.setAttribute("data-theme",t)}}catch(e){{}}</script>
<link rel="preload" href="../fonts/wan-sb.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../style.css?v=51">{imap}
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
  {f'<section class="pj-sec"><h2>照片</h2><div class="masonry">{photos}</div></section>' if photos else ''}
  <nav class="pj-more"><p>其他作品</p>{others}</nav>
</main>
<footer class="foot"><p>© 2026 徐專洧。網站上的照片請勿轉用。</p><a href="../">回到首頁 ↑</a></footer>
<div class="lightbox" hidden><button class="lb-close" aria-label="關閉">關閉 ✕</button><img alt=""></div>
<script src="../main.js?v=41"></script>
</body>
</html>
'''

for p in PROJECTS:
    (here / 'projects' / f'{p["slug"]}.html').write_text(page(p), encoding='utf-8', newline='\n')
    print('projects/' + p['slug'] + '.html')
