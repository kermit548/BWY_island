/**
 * 清大福青社「你在福青社都學什麼？」3D 溫暖玩具風主題遊樂園
 * Stage 2: 資料層與業務邏輯引擎 (island-data.js)
 *
 * 資料來源：
 * 1. 清大福青社 113-1、113-2、114-1、114-2、115-1 五學期真實社課行事曆與公開活動相簿
 * 2. 第 50 屆 (2019)、2021、2025、2026 第 59 屆《大專青年生命成長營》學員手冊
 * 3. 財團法人福智文教基金會福智青年社專頁 (bwfoce.org)
 * 4. 嚴格執行個資去識別化：移除內部人員單名與私人 NAS 短網址，僅保留公開相簿與群體稱謂
 */

(function (global) {
  'use strict';

const BWY_META = {
  title: '清大福青社｜你在福青社都學什麼？',
  subtitle: '3D 溫暖玩具主題遊樂園 · 探索八大學習主軸與社課日常',
  slogan: '成為帶給世界溫暖與希望的人',
  englishSlogan: 'Become Someone Who Brings Warmth and Hope to the World',
  clubTime: '每週三 18:30 溫馨共餐 · 19:00–20:30 社課',
  clubLocation: '國立清華大學 蒙民偉樓（活中 207 / 水木展演廳）',
  academyInfo: '新竹福青學堂：每週六上課｜新竹市忠孝路 45 號 2 樓',
  globalStats: {
    foundedYear: 1998,
    overseasYear: 2008,
    globalCampuses: 53,
    pillarsCount: 8,
    semestersArchived: 5
  },
  fourVisions: [
    {
      id: 'vision-nature',
      title: '創造生生不息的自然環境',
      desc: '從蔬食、淨塑、水苔球手作到海岸種樹，用日常小行動療癒地球。'
    },
    {
      id: 'vision-friends',
      title: '成就誠信互助的道義之交',
      desc: '在蹭飯團與社課共餐中，遇見沒有利害關係、彼此扶持的真摯善友。'
    },
    {
      id: 'vision-mind',
      title: '體驗永恆不壞的心靈之樂',
      desc: '透過觀功念恩（OMAK）、SEE-L 情緒覺察與讚頌樂音，找回內心平靜。'
    },
    {
      id: 'vision-career',
      title: '成辦造福大眾的智慧事業',
      desc: '參與大專營、名人職涯講座與校園感恩服務，確立利他的人生志向。'
    }
  ]
};

const BWY_CATEGORIES = [
  { id: 'all', label: '全部園區 (10)', shortLabel: '全部', color: '#E26345' },
  { id: 'sustainability', label: '蔬食與環境永續 (3)', shortLabel: '環境蔬食', color: '#68B645' },
  { id: 'companionship', label: '善友陪伴與共餐 (1)', shortLabel: '蹭飯共餐', color: '#D94E34' },
  { id: 'mindfulness', label: '情緒覺察與讚頌 (2)', shortLabel: '心靈情緒', color: '#5AA4D6' },
  { id: 'gratitude', label: '觀功念恩與卡傳 (1)', shortLabel: '感恩卡傳', color: '#E87A90' },
  { id: 'growth', label: '生命營隊與職涯 (1)', shortLabel: '營隊領航', color: '#F59E0B' },
  { id: 'network', label: '全球碼頭與天空之島 (2)', shortLabel: '跨校連動', color: '#2B8A9E' }
];

const BWY_CENTRAL_HUB = {
  id: 'hub-balloon',
  code: 'HUB',
  name: '福青希望熱氣球主廣場',
  shortName: '希望熱氣球',
  subtitle: '熱氣球主廣場 · 社課故事起點',
  category: 'core',
  categoryLabel: '核心地標 · 第 59 屆大專營主視覺',
  metaphor: '五色方格拼布熱氣球 × 藤編吊籃與五位揮手福青夥伴',
  position: { x: 0, y: 0, z: 0 },
  cameraOffset: { x: 0, y: 14, z: 24 },
  lookAtOffset: { x: 0, y: 6.5, z: 0 },
  color: '#E26345',
  accentColor: '#F5C73B',
  palette: ['#E26345', '#F5C73B', '#5AA4D6', '#95CD4F', '#F8F0D8'],
  elevatorPitch:
    '在這裡可以學到照顧自己的心、對身邊的人說謝謝，也用日常選擇愛護地球。每週三晚上，我們一起吃飯、上社課，從共餐、感恩卡、蔬食到淨灘，把這些事一件一件練習起來。',
  coreSkills: [
    '每週三共餐與跨科系交流',
    '活動企劃與攤位實務',
    '團隊合作與幹部培力'
  ],
  whyTitle: '一群大學生，怎麼開始一起吃飯、一起成長的？',
  whyWeLearn:
    '1998 年，福智文教基金會在中正大學舉辦第一屆大專青年生命成長營，來了 350 位學生。營隊結束後大家各自回到學校，熱情慢慢散去，最後留下來持續學習的，只剩下 17 個人。\n\n這個落差讓創辦團隊開始思考：一場營隊的感動，要怎麼延續成日常的陪伴？答案是把學習帶回校園。在各大學成立福青社，讓同學不用跑遠，在自己的學校裡，就能每週一起吃飯、聊聊生活裡的困惑，慢慢練習照顧自己的心，也照顧身邊的人。\n\n清大福青社的源頭，要從隔壁交大說起。交大鐘鐸社創立於 1971 年，是早期的大專佛學社團之一；早期清交大同學參加大專營回來後，是在交大鐘鐸社繼續研討學習。2005 年，鐘鐸社改名為交大福智青年社；隨著清大社員人數漸增，2008 年，清大福智青年社正式創立，從此清大同學在自己的校園裡，就有了一個每週相聚的地方。\n\n每週三晚上，我們先一起吃頓熱騰騰的蔬食晚餐，再進入主題社課。不管你是想找人一起吃飯、想學情緒減壓，還是單純好奇，都歡迎來坐坐看。',
  timeline: [
    '1971 交大鐘鐸社創立，早期大專佛學社團之一',
    '1998 福智文教基金會於中正大學舉辦第一屆大專營（350 人參加，留存 17 人）',
    '營後反思：感動如何延續？把學習帶回校園',
    '早期：清交大同學參加大專營回來後，在交大鐘鐸社繼續研討學習',
    '2005 鐘鐸社改名為交大福智青年社',
    '2008 清大社員人數漸增，清大福智青年社創立',
    '今天：全台與海外多所大學都有福青社，清大是其中之一'
  ],
  referenceSources: [
    { title: '大專班建立過程', course: '金色城堡', note: '' },
    { title: '師父為什麼辦福青社', course: '金色城堡', note: '' },
    { title: '師父為什麼成立大專班', course: '金色城堡', note: '' },
    { title: '對福青校友的勉勵與祝福', course: '金色城堡', note: '' }
  ],
  highlights: [
    '每週三 18:30 免費／銅板價溫馨共餐，19:00–20:30 主題社課',
    '全球 53 所大學同步串聯：卡片傳恩情、蔬食週、手護海洋淨灘',
    '寒暑假大專青年生命成長營、熊月山莊 Fun 心二日營與福青學堂延伸學習'
  ],
  courses: [
    {
      semester: '115-1',
      date: '09/16 (三)',
      title: '期初大會：真正高興見到你',
      place: '清大水木展演廳',
      summary: '新學期的第一場相遇，邊享用熱騰騰蔬食晚餐邊認識本學期八大主題活動。',
      albumUrl: 'https://photos.app.goo.gl/ymsmfLBw2ByZZnBk7'
    },
    {
      semester: '115-1',
      date: '09/10 (四)',
      title: '社團博覽會《初相遇》我們在 D5 等你',
      place: '清大桌球館前攤位 D5',
      summary: '穿梭喧鬧社博，體驗蔬食互動小遊戲、聊聊夏天的故事，讓學長姐的溫暖陪伴陪你開啟大學新生活。',
      albumUrl: 'https://photos.app.goo.gl/RyqcGxNyvkq5R3PN9'
    },
    {
      semester: '114-1',
      date: '09/04 (四)',
      title: '社團博覽會《卡片驛站》',
      place: '蒙民偉樓前廣場 A16',
      summary: '闖關換取暖心點心，挑張卡片寫下真實感謝，由福青社免費為你寄出。',
      albumUrl: 'https://photos.app.goo.gl/UFpzmQWb22VkTgNs5'
    },
    {
      semester: '113-2',
      date: '02/26 (三)',
      title: '一起做社團評鑑｜知往鑑來 一起做總結',
      place: '清大蒙民偉樓 207',
      summary: '社團評鑑就像寄出一張張明信片，承載夥伴們曾有過的回憶與榮光，一起知往鑑來做總結。',
      albumUrl: 'https://photos.app.goo.gl/TZhR8HbVv9At81FM9'
    },
    {
      semester: '113-2',
      date: '02/23 (日)',
      title: '福青社團幹訓：逗陣學起來',
      place: '清大蒙民偉樓 101',
      summary: '代人著想、觀功念恩養成訓練，掌握撰寫企劃書的黃金法則與跨校交流。'
    },
    {
      semester: '112-2',
      date: '05/29 (三)',
      title: '歡樂回顧夜：精彩一學期總結',
      place: '清大活中 207',
      summary: '112-2 學期期末大會，一起回顧這學期的精彩瞬間，在放鬆交流中迎接新的開始。',
      albumUrl: 'https://photos.app.goo.gl/yKjEcJfXs26CfJHx8'
    },
    {
      semester: '112-2',
      date: '03/27 (三)',
      title: '「社團探險家」：一起做社團評鑑',
      place: '清大化工館 421 教室',
      summary: '112-2 學期社團評鑑準備與紀錄整理，回顧並書寫社團的點滴故事。',
      albumUrl: 'https://photos.app.goo.gl/28odfcYJcN1goRhw8'
    },
    {
      semester: '112-2',
      date: '02/21 (三)',
      title: '期初大會：期初齊出，出齊出奇',
      place: '國立清華大學',
      summary: '112-2 學期期初大會，邀請久違的夥伴相聚見面、開啟新學期。',
      albumUrl: 'https://photos.app.goo.gl/KcjZXbGtyjbiCnZu7'
    },
    {
      semester: '112-1',
      date: '12/13 (三)',
      title: '乘風破浪的福青們（期末大會）',
      place: '國立清華大學',
      summary: '112-1 學期期末大會與各組總結。'
    },
    {
      semester: '112-1',
      date: '09/14 (四)',
      title: '社團博覽會',
      place: '國立清華大學',
      summary: '112-1 學期社團博覽會活動紀錄。',
      albumUrl: 'https://photos.app.goo.gl/RhVoSE2YfGHpZqFTA'
    },
    {
      semester: '112-1',
      date: '09/13 (三)',
      title: '歡迎來到福青之社｜期初大會',
      place: '國立清華大學',
      summary: '112-1 學期期初大會，與大家在溫馨與歡樂的時刻中相聚。',
      albumUrl: 'https://photos.app.goo.gl/29AtBdNA71RV5fjGA'
    }
  ]
};

const BWY_ZONES = [
  {
    id: 'zone-veggie-diner',
    code: 'Z01',
    name: '西式蔬食快餐館',
    shortName: '蔬食快餐館',
    subtitle: '蔬食月 × 料理 DIY × 植感生活展',
    category: 'sustainability',
    categoryLabel: '飲食永續 · 蔬食推廣',
    metaphor: '美式復古蔬食漢堡薯條快餐店與戶外紅傘座席',
    position: { x: 13.5, y: 0, z: 22.2 },
    cameraOffset: { x: 21.5, y: 9.5, z: 31.2 },
    lookAtOffset: { x: 13.5, y: 2.2, z: 22.2 },
    color: '#E26345',
    accentColor: '#F5C73B',
    activeMonths: [10, 11],
    elevatorPitch:
      '在這裡可以學到怎麼吃得好吃，也吃得對地球友善。我們辦蔬食擺攤與靜態展、看蔬食電影，也親手做映心凍和夏日優格杯，從一餐開始認識低碳生活。',
    coreSkills: [
      '低碳飲食與蔬食營養認知',
      '校園蔬食擺攤與靜態展企劃',
      '創意蔬食料理與甜點手作'
    ],
    whyTitle: '一餐的選擇，連著健康、地球與其他生命',
    whyWeLearn:
      '你知道嗎？生產動物性食物耗費的水資源，遠高於植物性飲食；畜牧業也是溫室氣體的重要來源之一。聯合國糧農組織（FAO）2023 年報告以 2015 年為基準年估計，畜牧農食系統約占全球人為溫室氣體排放的 12%。這些數字背後，其實是一個簡單的問題：我們每天吃的三餐，能不能對自己、對地球、對其他動物都更友善一點？\n\n在福青社，蔬食不是嚴肅的口號。我們辦蔬食電影院、靜態展、創意甜點 DIY，也一起逛夜市挑戰不塑。先從好吃開始，慢慢認識餐桌背後的故事。\n\n不用一次改變全部。從一週一餐開始，試試看身體和心情有什麼不同。',
    referenceSources: [
      { title: '地球公民', course: '福智青年社主軸', note: '' },
      { title: '新世紀飲食摘錄', course: '福智青年社主軸', note: '' },
      { title: 'FAO 2023 年報告', course: '', note: '2015 年基準' }
    ],
    highlights: [
      '每年 11 月「特蔬任務」蔬食月：校慶運動會擺攤與旺宏館走廊靜態展',
      '特色手作課：大道茶文化協會《映心凍》DIY、《夏日優格杯》無痕體驗',
      '蔬食電影院：《人如其食：雙胞胎飲食實驗》紀錄片觀影與思辨交流'
    ],
    courses: [
      {
        semester: '115-1',
        date: '11/25 (三)',
        title: '《吃「蔬」地球的微笑》蔬食月總結',
        place: '清大風雲樓 3 樓國際學生活動中心',
        summary: '一起回顧蔬食月的美好時光，透過趣味遊戲、胡椒餅與抽獎互動，感受蔬食與環境之間的連結。',
        albumUrl: 'https://photos.app.goo.gl/BuBPSZ7tpVhhae9p7'
      },
      {
        semester: '115-1',
        date: '11/18 (三)',
        title: '《一口愛地球｜蔬食營養 × 低碳料理小實驗》',
        place: '清大風雲樓 3 樓',
        summary: '透過營養講座認識低加工食品與均衡蔬食，並親手製作韓式蔬食拌飯，從日常飲食實踐健康與低碳生活。',
        albumUrl: 'https://photos.app.goo.gl/4ajWJhhuRRkuMvk3A'
      },
      {
        semester: '115-1',
        date: '11/11 (三)',
        title: '清大校慶運動會蔬食擺攤',
        place: '清大校慶運動會攤位',
        summary: '清大運動會當天舉辦蔬食月擺攤活動，夥伴一早於社窩集合準備並接力支援攤位，邀師生一同認識蔬食。',
        albumUrl: 'https://photos.app.goo.gl/8Af4xXy2VYBZazCbA'
      },
      {
        semester: '115-1',
        date: '11/01–11/07',
        title: '《菜不是配角》蔬食月靜態展',
        place: '清大旺宏館穿堂',
        summary: '於清大旺宏館穿堂舉辦蔬食靜態展，由夥伴共同佈展與顧攤，向經過的同學介紹展覽與社團日常。',
        albumUrl: 'https://photos.app.goo.gl/DhMM8VMUyQpxbKXQ7'
      },
      {
        semester: '115-1',
        date: '10/14 (三)',
        title: '《森活元素》美味與環保一次擁有',
        place: '清大風雲樓 3 樓國際學生活動中心',
        summary: '從餐桌美味到生活環保小選擇，一起探索蔬食的魅力，發現美味與環境之間的小小連結。',
        albumUrl: 'https://photos.app.goo.gl/untsEW5eDKiqKwCs9'
      },
      {
        semester: '114-2',
        date: '05/27 (三)',
        title: '夏日優格杯 DIY × 無痕生活實驗室',
        place: '清大水木展演廳',
        summary: '零包裝手作清爽優格杯，在炎夏中以輕負擔飲食開啟內心澄澈對話。',
        albumUrl: 'https://photos.app.goo.gl/DDg9yyhPvQArN44S6'
      },
      {
        semester: '114-1',
        date: '11/26 (三)',
        title: '舌尖上的地球：蔬食電影院《人如其食》',
        place: '清大蒙民偉樓 207',
        summary: '透過雙胞胎飲食實驗紀錄片，看見飲食選擇如何同時改變個人健康與地球環境。',
        albumUrl: 'https://photos.app.goo.gl/9pfHBaRrxE192dT2A'
      },
      {
        semester: '114-1',
        date: '11/19 (三)',
        title: '【特蔬任務】蔬動全場',
        place: '清大蒙民偉樓 101',
        summary: '週三傍晚下課後不趕路，品嚐剛出鍋的溫熱蔬食料理，體驗咀嚼的香與朋友的笑。',
        albumUrl: 'https://photos.app.goo.gl/5kj6tb1EdZxzrFn59'
      },
      {
        semester: '114-1',
        date: '11/05–11/11',
        title: '植感生活：從餐桌開始（蔬食月靜態展）',
        place: '清大旺宏館走廊',
        summary: '為期一週的校園海報與互動展覽，帶全校師生認識五色植化素、碳中和與餐桌選擇。',
        albumUrl: 'https://photos.app.goo.gl/34XC14XaKpG1zY6H9'
      },
      {
        semester: '113-1',
        date: '11/27 (三)',
        title: '【特蔬任務】我一點也不怕「蔬」× 映心凍 DIY',
        place: '清大蒙民偉樓 207',
        summary: '與大道茶文化協會合辦，享用有機蔬食晚餐並親手製作外面學不到的晶透「映心凍」。',
        albumUrl: 'https://photos.app.goo.gl/1gyCW7dJ4f9RH1wa7'
      },
      {
        semester: '112-1',
        date: '12/06 (三)',
        title: 'We are 蔬勾以捏！蔬食電影院《愛上有機男》',
        place: '國立清華大學',
        summary: '蔬食月總結活動，透過蔬食餐點與電影《愛上有機男》放鬆欣賞蔬食的多元魅力。',
        albumUrl: 'https://photos.app.goo.gl/66pPVib1kbhFaUPQA'
      },
      {
        semester: '112-1',
        date: '11/29 (三)',
        title: '叮咚！今晚我想來點蔬食！Peace 晚餐之約',
        place: '國立清華大學',
        summary: '蔬食月理念分享與討論，搭配校內禾豐蔬食餐點一起體驗蔬食的美好。',
        albumUrl: 'https://photos.app.goo.gl/VSpFwy2vdqyhDa237'
      },
      {
        semester: '112-1',
        date: '11/22 (三)',
        title: '我愛蔬 Panda!',
        place: '國立清華大學',
        summary: '蔬食月活動，品嚐素漢堡與清新飲品，體驗健康無負擔的蔬食風味。',
        albumUrl: 'https://photos.app.goo.gl/6h32nUEmMxNjSj3z7'
      },
      {
        semester: '112-1',
        date: '11/15 (三)',
        title: '特蔬任務 Online（校慶運動會擺攤）',
        place: '國立清華大學',
        summary: '112-1 學期蔬食月校慶運動會蔬食擺攤活動。',
        albumUrl: 'https://photos.app.goo.gl/ZdgPsCDkB6LHmXUE8'
      },
      {
        semester: '112-1',
        date: '11/08 (三)',
        title: '特蔬任務 Ready Go! 蔬食推廣＆擺攤籌備',
        place: '清大化工館 R621',
        summary: '啟動 112-1 學期蔬食月理念分享與校慶運動會擺攤籌備。',
        albumUrl: 'https://photos.app.goo.gl/6NWMMRnyRpiXh8YVA'
      }
    ]
  },
  {
    id: 'zone-chinese-feast',
    code: 'Z02',
    name: '中式團圓飯館',
    shortName: '蹭飯團飯館',
    subtitle: '週二週三蹭飯團 × 期末關懷饗宴',
    category: 'companionship',
    categoryLabel: '善友陪伴 · 家的溫暖',
    metaphor: '高掛紅燈籠、木格花窗與圓桌蒸籠的中式團圓餐館',
    position: { x: 14.5, y: 0, z: 10.5 },
    cameraOffset: { x: 22.5, y: 9.5, z: 19.5 },
    lookAtOffset: { x: 14.5, y: 2.2, z: 10.5 },
    color: '#D94E34',
    accentColor: '#F4B942',
    activeMonths: [2, 6, 8, 9, 12],
    elevatorPitch:
      '在這裡可以學到怎麼陪伴人，也讓自己被陪伴。每週三 18:30 社課前，我們一起吃家常蔬食、聊天，期末還有多道豐盛餐點的期末關懷；離家求學的人，在這裡有家的感覺。',
    coreSkills: [
      '脫離手機的真實人際破冰',
      '傾聽陪伴與情感支持',
      '餐桌共食文化與團隊分享'
    ],
    whyWeLearn:
      '大學生活節奏飛快，許多人習慣獨自對著螢幕吃飯。福青社堅持每週三 18:30 先一起吃頓飯，因為「有些故事，還是見面說最好」。在輔導老師群與學長姐無私準備的拿手菜餚中，我們體會到被家人呵護的溫暖，也學會把這份溫暖分享給新朋友。',
    referenceSources: [],
    highlights: [
      '開學前《很久沒見了捏！開學前蹭飯聚聚吧》迎接新生與老朋友回娘家',
      '每週三 18:30–19:00 固定社課溫馨晚餐時光，50 元銅板價或免費共食',
      '期末《拾光·饗宴》：手作窯烤麵包、大溪黑豆乾、炒麵疙瘩、牛番茄燉麵、芋頭西米露與送舊祝福'
    ],
    courses: [
      {
        semester: '115-1',
        date: '09/06 (日)',
        title: '很久沒見了捏！開學前蹭飯聚聚吧',
        place: '清大蒙民偉樓 4 樓',
        summary: '有些故事還是見面說最好！開學前一起吃頓飯、交換夏天的心情，陪伴新生迎接大學生活。',
        albumUrl: 'https://photos.app.goo.gl/Rs2wotLcUNCs6QTw8'
      },
      {
        semester: '114-2',
        date: '06/03 (三)',
        title: '拾光·饗宴：期末蔬食自助餐 × 畢業歡送',
        place: '清大蒙民偉樓 207',
        summary: '輔導老師群準備豐盛家常蔬食自助餐，邊吃邊聊這學期的收穫，並親手製作關懷包祝福畢業學長姐。',
        albumUrl: 'https://photos.app.goo.gl/TjqADgJjT6yUFdTGA'
      },
      {
        semester: '114-1',
        date: '12/10 (三)',
        title: '如果有的話就吃兩頓｜期末共餐與深聊小遊戲',
        place: '清大蒙民偉樓 207',
        summary: '沒有什麼是一頓飯解決不了的！透過溫暖晚餐與互動問答，發現夥伴們不為人知的小故事。',
        albumUrl: 'https://photos.app.goo.gl/yWiH83QX2WMmGtpMA'
      },
      {
        semester: '114-1',
        date: '08/31 (日)',
        title: '開學，想見你｜期初關懷保溫餐聚',
        place: '清大蒙民偉樓 4 樓',
        summary: '穿越暑假與營隊，在開學前夕用豐盛美食與破冰遊戲重逢相聚。',
        albumUrl: 'https://photos.app.goo.gl/6i66eDQaHvRKqJUf8'
      },
      {
        semester: '113-1',
        date: '09/01 (日)',
        title: '「心靈種子」歡迎新芽｜期初關懷－大專營保溫活動',
        place: '清大蒙民偉樓 4 樓',
        summary: '113-1 學期開學前夕舉辦之清大大專營保溫暨大一大二聯誼活動，迎接新生並延續營隊情誼。',
        albumUrl: 'https://photos.app.goo.gl/XEDL64RXvCThVV8J8'
      }
    ]
  },
  {
    id: 'zone-beach-cleanup',
    code: 'Z03',
    name: '陽光淨灘海灣',
    shortName: '陽光淨灘灣',
    subtitle: '南寮跨校淨灘 × 無痕減塑行動',
    category: 'sustainability',
    categoryLabel: '海洋護生 · 減塑行動',
    metaphor: '蔚藍漸層海浪、金色沙灘、微笑綠蠵龜與淨灘竹簍海灣',
    position: { x: 18.0, y: 0, z: -1.5 },
    cameraOffset: { x: 26.5, y: 9.5, z: 6.5 },
    lookAtOffset: { x: 18.0, y: 1.8, z: -1.5 },
    color: '#3B9AB2',
    accentColor: '#F2D16B',
    activeMonths: [4, 5, 9],
    elevatorPitch:
      '在這裡可以學到把環保從想法變成行動。我們揪團去新竹南寮漁港淨灘，親手撿起海廢、做分類，也練習減塑和無痕生活，守護海洋生態。',
    coreSkills: [
      '海岸廢棄物清理與源頭分類',
      '無痕減塑生活實踐',
      '跨校志工活動協作',
      '海洋生態保育意識'
    ],
    whyWeLearn:
      '塑膠微粒與一次性廢棄物正威脅無數海洋生物的生命。福青社結合世界淨灘日與校內「無痕生活實驗室」，帶領清大同學走出校園、踏上南寮觀音亭南岸沙灘，體會「一片乾淨的沙灘，是對大海的尊重；一次淨灘行動，是對地球的愛護」。',
    referenceSources: [],
    highlights: [
      '9 月世界淨灘日：新竹南寮漁港觀音亭南岸沙灘《手護海洋，淨一份心》跨校淨灘',
      '5 月《無痕生活實驗室》：結合淨灘減塑與自備環保餐具的低碳生活提案',
      '社團夜市「不塑之客」行動：揪團逛夜市自備環保盒杯，達成零一次性垃圾挑戰'
    ],
    courses: [
      {
        semester: '114-2',
        date: '05/13 (三)',
        title: '【無痕生活實驗室】淨灘減塑與低碳日常提案',
        place: '清大蒙民偉樓 207 / 水木展演廳',
        summary: '從海洋廢棄物真相出發，探索大學生在宿舍與外食中可立即實踐的無痕減塑提案。',
        albumUrl: 'https://photos.app.goo.gl/QeWZTy4p2LgTL1wR6'
      },
      {
        semester: '114-1',
        date: '09/20 (六)',
        title: '《手護海洋，淨一份心》南寮漁港跨校淨灘',
        place: '蒙民偉樓 102 集合 → 南寮漁港觀音亭南岸沙灘',
        summary: '結合海洋護生理念介紹與實地沙灘淨灘行動，號召清大師生彎腰守護新竹海岸線。'
      },
      {
        semester: '113-2',
        date: '03/22 (六)',
        title: '《手護海洋，淨一份心》春季淨灘行動',
        place: '新竹海岸線（福青跨校淨灘）',
        summary: '113-2 學期 03/22 (六)《手護海洋，淨一份心》淨灘行動紀錄。',
        albumUrl: 'https://photos.app.goo.gl/q1LpaRdif79kdhNM9'
      },
      {
        semester: '112-2',
        date: '03/30 (六)',
        title: '《手護海洋，淨一份心》南寮漁港跨校淨灘',
        place: '南寮海岸（近環保公園）',
        summary: '邀請海湧工作室陳人平講師分享：12:40 陽明交大工程四館 116 集合、13:00 理念說明、14:30 淨灘、16:00 賦歸。',
        albumUrl: 'https://photos.app.goo.gl/SrYG47kLf1gCEwEo9'
      },
      {
        semester: '111-2',
        date: '03/04 (六)',
        title: '《海好有你》新月沙灣跨校淨灘',
        place: '竹北新月沙灣',
        summary: '13:50 集合、14:00 發車、14:30 淨灘、16:00 賦歸，集結跨校青年一同前往竹北新月沙灣淨灘守護海岸。',
        albumUrl: 'https://photos.app.goo.gl/FK8FFNivnG4bmTkg6'
      }
    ]
  },
  {
    id: 'zone-botanical-garden',
    code: 'Z04',
    name: '綠意微縮植物園',
    shortName: '微縮植物園',
    subtitle: '種樹護地球 × 水苔球 × 綠保標章',
    category: 'sustainability',
    categoryLabel: '大地復育 · 綠手指手作',
    metaphor: '圓頂玻璃溫室、海岸防風林樹苗與懸掛水苔球花園',
    position: { x: 11.5, y: 0, z: -15.0 },
    cameraOffset: { x: 19.5, y: 9.5, z: -22.5 },
    lookAtOffset: { x: 11.5, y: 2.2, z: -15.0 },
    color: '#68B645',
    accentColor: '#A8E063',
    activeMonths: [3, 9, 10],
    elevatorPitch:
      '在這裡可以學到照顧植物，也認識食物背後的土地。我們手作水苔球、到海邊種樹，也學著看懂有機驗證與綠色保育標章，知道自己的選擇支持了什麼。',
    coreSkills: [
      '日式水苔球（Kokedama）園藝手作',
      '海岸造林與防風林生態知識',
      '辨識有機驗證與綠色保育標章',
      '農業碳匯與生物多樣性素養'
    ],
    whyWeLearn:
      '從 2010 年起，慈心基金會推動「種樹護地球」與「綠色保育標章」，迄今已守護 935.7 公頃農地與 46 種保育物種。我們在社課中親手將泥土、水苔與綠植揉成圓滾滾的《苔苔不絕心意球》，讓照顧植物成為培養耐心與關愛大地的起點。',
    referenceSources: [],
    highlights: [
      '人氣手作社課《苔苔不絕心意球》：親手製作水苔球盆栽，綠化宿舍並作為教師節心意禮',
      '春日《種樹護地球》行動：認識台灣海岸線貧瘠沙地造林與護樹實踐',
      '《動物和牠們的棲地》綠保標章解密：學會用日常消費支持不灑農藥的友善農田'
    ],
    courses: [
      {
        semester: '115-1',
        date: '11/08 (日)',
        title: '《菜鳥出任務：有機農場大冒險》富林有機農場參訪',
        place: '新竹芎林 富林有機農場',
        summary: '走進有機農場探索田間生態與食農教育，親手下田採菜、分組烹調現摘午餐並挑戰「米蛋捲 DIY」，在大自然中徹底充電。',
        albumUrl: 'https://youtu.be/6Zl7W2hzeoo',
        linkLabel: '🎬 觀看活動回顧影片'
      },
      {
        semester: '114-2',
        date: '03/25 (三)',
        title: '蔬食新手村｜從土地理念到上桌的第一餐',
        place: '清大蒙民偉樓 207',
        summary: '認識有機友善耕作、綠色保育標章與土地復育，體會農夫與萬物共生的智慧。',
        albumUrl: 'https://photos.app.goo.gl/jLwAN41Px3PwcZhq5'
      },
      {
        semester: '114-1',
        date: '09/17 (三)',
        title: '《苔苔不絕心意球》綠化環境水苔球手作課',
        place: '清大蒙民偉樓 207',
        summary: '教師節前夕，親手包裹水苔與綠植，做出一顆獨一無二、美觀又療癒的綠意水苔球。',
        albumUrl: 'https://photos.app.goo.gl/LdYg7DpQpd6jjxNY7'
      },
      {
        semester: '113-1',
        date: '10/16 (三)',
        title: '啟動「特蔬任務」× 慈心環境永續理念',
        place: '清大蒙民偉樓 207 / 清大里仁',
        summary: '結合慈心外聘講師專題分享，深入認識碳中和、森林保護與綠色保育行動。',
        albumUrl: 'https://photos.app.goo.gl/3C1dz7ruGqZjBVHEA'
      }
    ]
  },
  {
    id: 'zone-emotion-weather',
    code: 'Z05',
    name: '情緒氣象觀測屋',
    shortName: '情緒氣象屋',
    subtitle: '情緒覺察練習 × 忍者食堂',
    category: 'mindfulness',
    categoryLabel: '情緒覺察 · 壓力調節',
    metaphor: '晴雨太陽風向儀木屋與日式「忍者食堂」屋台',
    position: { x: 0, y: 0, z: -17.5 },
    cameraOffset: { x: 0, y: 9.5, z: -26.5 },
    lookAtOffset: { x: 0, y: 2.2, z: -17.5 },
    color: '#5AA4D6',
    accentColor: '#FF9F43',
    activeMonths: [3, 10],
    elevatorPitch:
      '在這裡可以學到先看懂自己的情緒，再決定怎麼回應。社課用遊戲和練習陪我們辨認情緒、按下暫停鍵，實驗和報告壓得喘不過氣時，也知道怎麼安頓自己。',
    coreSkills: [
      '情緒覺察與辨識',
      '身體放鬆與壓力調節',
      '正念飲食與呼吸練習',
      '同理他人與人際溝通'
    ],
    whyTitle: '情緒像天氣，先看懂，再決定怎麼出門',
    whyWeLearn:
      '考試週熬夜、報告被退回、跟室友吵架、滑手機滑到凌晨卻更空虛。大學生活裡，情緒常常說來就來，我們卻很少學過怎麼跟它相處。\n\n福青社的情緒課程，參考 SEE Learning（社會、情緒與倫理學習）的練習方法。這套課程由美國艾默里大學的冥想科學與慈悲倫理中心發展，2019 年正式發布，在社會情緒學習（SEL）的基礎上加入倫理與系統思維：不只問「我感覺如何」，也練習問「我的選擇會如何影響他人與環境」。台灣由利仁教育基金會自 2020 年起推動，課程不屬於任何宗教，任何人都可以參加。\n\n練習從很小的地方開始。壓力大的時候，先找到一個讓自己穩下來的人、地方或小習慣；情緒升起時，先看見自己的想法和感受，再決定怎麼回應；對自己說話，像對好朋友說話一樣，而不是一味自責。先照顧好自己，再慢慢練習理解他人、好好溝通。這些練習不會讓壓力消失，但能讓你在情緒來的時候，多一個選擇，而不是被它推著走。\n\n每學期我們會安排主題社課與體驗活動，不用有任何基礎，帶著好奇心來就好。',
    whyDirectionsTitle: '三個練習方向',
    whyDirections: [
      '先照顧自己：專注與自我覺察、自我慈悲、身心調理',
      '再理解他人：人際覺知、關愛他人、關係與溝通技巧',
      '考慮共同生活的環境：相互依存覺知、共同人性、社區與全球參與'
    ],
    whyLink: {
      label: '認識 SEE Learning - 利仁教育基金會',
      url: 'https://www.lizenfdt.org/page_list.php?cid=39&page=1'
    },
    referenceSources: [],
    highlights: [
      '《從心啟程：忍者食堂》系列：#1 情緒辨辨丸（辨識慣性情緒）、#2 冰火舒舒菓（動態調節情緒）',
      '《情緒氣象觀測站》系列：#1 在雨天為自己撐把傘、#2 成為別人的太陽',
      '《情緒觀察站》與《正念幸福 Get》：身體暫停鍵練習、正念呼吸與幸福入場券 DIY'
    ],
    courses: [
      {
        semester: '115-1',
        date: '12/09 (三)',
        title: '《情緒觀察站｜分享我的觀察地圖》',
        place: '清大蒙民偉樓 206',
        summary: '延續情緒覺察練習，複習情緒時間軸與立即救援方法，透過輕鬆不評斷的小組交流拼出自己的觀察地圖。',
        albumUrl: 'https://photos.app.goo.gl/VEPFUDjPq6AJRvPEA'
      },
      {
        semester: '115-1',
        date: '10/07 (三)',
        title: '《情緒觀察站：從身體覺察開始的溫柔練習》',
        place: '清大風雲樓 3 樓國際學生活動中心',
        summary: '改想法很難，停下身體最快！帶領同學為大腦與身體按下「暫停鍵」，在風暴中找回平靜。',
        albumUrl: 'https://photos.app.goo.gl/ASCeVafyMvf3dvZM8'
      },
      {
        semester: '114-2',
        date: '03/18 (三)',
        title: '《情緒氣象觀測站 2》成為別人的太陽',
        place: '清大水木',
        summary: '114-2 學期 03/18 (三)《情緒氣象觀測站》系列第二場主題社課。',
        albumUrl: 'https://photos.app.goo.gl/utR4Y21nCQDKPxW28'
      },
      {
        semester: '114-2',
        date: '03/04 (三)',
        title: '《情緒氣象觀測站 1》在雨天，為自己撐把傘',
        place: '清大蒙民偉樓 4 樓',
        summary: '不教你壓抑情緒，而是透過覺察練習與溫柔引導，陪你看見並理解它；當外在天氣難以掌控，學會慢慢照顧內在氣候。',
        albumUrl: 'https://photos.app.goo.gl/tHNRneiFtgnjXvEGA'
      },
      {
        semester: '114-1',
        date: '10/08 (三)',
        title: '《從心啟程 II：忍者食堂》冰火舒舒菓',
        place: '清大蒙民偉樓 207',
        summary: '面對生活各種情緒，除了「忍住」更要懂得動態調整內心；練習察覺後恰當表達，透過調整情緒讓事情更圓滿，感受讓情緒轉彎的幸福。',
        albumUrl: 'https://photos.app.goo.gl/GHzaiyn64AcbERyw9'
      },
      {
        semester: '114-1',
        date: '10/01 (三)',
        title: '《從心啟程 I：忍者食堂》情緒辨辨丸',
        place: '清大蒙民偉樓 207',
        summary: '修練內心忍術！面對生活情緒不只是「忍住」，帶你辨識常見的正負向情緒模式，在關鍵時刻掌握情緒並適當回應。',
        albumUrl: 'https://photos.app.goo.gl/q561gG5jibbLrZAn6'
      },
      {
        semester: '113-2',
        date: '03/26 (三)',
        title: 'SEE-L 課程《正念幸福 Get》',
        place: '清大蒙民偉樓 207',
        summary: '運用正念飲食與呼吸練習探索內心平靜與專注力，在體驗活動與討論中學會在日常放鬆身心。',
        albumUrl: 'https://photos.app.goo.gl/WBn96TUuhyPHsYQG6'
      },
      {
        semester: '113-2',
        date: '03/05 (三)',
        title: 'SEE-L 課程《成長來+1》',
        place: '清大蒙民偉樓 207',
        summary: '透過小遊戲、討論與靜心練習體驗專注力的魔法，學會更穩定地面對生活挑戰，並與夥伴交流成長。',
        albumUrl: 'https://photos.app.goo.gl/7i1NyLJF6etrBdMk6'
      },
      {
        semester: '112-2',
        date: '03/20 (三)',
        title: 'SEL 課程三｜正念幸福力 part3：給自己一個溫暖的空間',
        place: '清大水木展演廳',
        summary: '112-2 學期人際參與（SEL）課程紀錄。',
        albumUrl: 'https://photos.app.goo.gl/G9pBi1XFX1KBxaqV9'
      },
      {
        semester: '112-2',
        date: '03/13 (三)',
        title: 'SEL 課程二｜正念幸福力 part2：傾聽內心的聲音',
        place: '清大水木展演廳',
        summary: '從五感出發探索身體知覺與復原力，練習接納不完美的自己並回到「Ok Zone」。',
        albumUrl: 'https://photos.app.goo.gl/uB7uzHigsffTr3PN7'
      },
      {
        semester: '112-2',
        date: '03/06 (三)',
        title: 'SEL 課程一｜正念幸福力 part1：改造焦慮大腦',
        place: '清大水木展演廳',
        summary: '從人際覺知出發，透過踏進踏出、仁慈圖畫、嬉中有戲等活動提升人際覺察。',
        albumUrl: 'https://photos.app.goo.gl/a8VDVAFjxr2UwHnt8'
      },
      {
        semester: '112-1',
        date: '10/25 (三)',
        title: '正念幸福力 part3｜給自己一個溫暖的空間，學習自我照顧',
        place: '國立清華大學',
        summary: 'SEL 個人參與課程，練習自我照顧與創造和諧的人際關係。',
        albumUrl: 'https://photos.app.goo.gl/nQ9RoJLkAcsjuFc98'
      },
      {
        semester: '112-1',
        date: '10/18 (三)',
        title: '正念幸福力 part2｜傾聽內心的聲音，接受不完美的自己',
        place: '國立清華大學',
        summary: 'SEL 個人慈悲課程，練習好好照顧自己與他人並建立積極的人際關係。',
        albumUrl: 'https://photos.app.goo.gl/M92XNitEG93TKpjJA'
      },
      {
        semester: '112-1',
        date: '10/11 (三)',
        title: '正念幸福力 part1｜改造焦慮大腦，從當下一念開始',
        place: '國立清華大學',
        summary: 'SEL 個人覺知課程，透過覺知體驗與情緒探索更了解自己。',
        albumUrl: 'https://photos.app.goo.gl/dd8ZKEXCCkmGkznT7'
      }
    ]
  },
  {
    id: 'zone-gratitude-post',
    code: 'Z06',
    name: '感恩卡傳郵局',
    shortName: '感恩卡傳郵局',
    subtitle: '教師母親節寄卡 × 果凍蠟手作',
    category: 'gratitude',
    categoryLabel: '觀功念恩 · 卡片傳恩情',
    metaphor: '復古暖綠郵局亭、紅綠雙郵筒、飛翔翅膀明信片與手作工坊',
    position: { x: -11.5, y: 0, z: -15.0 },
    cameraOffset: { x: -19.5, y: 9.5, z: -22.5 },
    lookAtOffset: { x: -11.5, y: 2.0, z: -15.0 },
    color: '#E87A90',
    accentColor: '#52A675',
    activeMonths: [4, 5, 9],
    elevatorPitch:
      '在這裡可以學到把感謝說出口、寫下來。每年教師節和母親節，我們在校園搭起免費卡片攤位、幫忙代寄，也做果凍蠟燭手作，把心底的謝謝送到重要的人手上。',
    coreSkills: [
      '觀功念恩（OMAK）生活實踐',
      '手寫書信與真誠情感表達',
      '母親節果凍蠟燭與手作卡片設計',
      '校園大型快閃攤位服務'
    ],
    whyTitle: '有些謝謝，寫下來才說得出口',
    whyWeLearn:
      '平常我們傳訊息很快，卻很少認真對爸媽、老師說一句謝謝。不是不想說，是開口有點害羞，或者總覺得「他們應該都知道」。\n\n福青社每年教師節與母親節，在校園裡搭起免費卡片攤位：挑一張卡片，寫下你想說的話，我們幫你免費寄出。從 2002 年開始，這個「卡片傳恩情」活動在各大學持續舉辦，很多人從大一寫到大四。\n\n寫卡片的過程，其實也是一種練習：回想誰曾經幫過你、陪過你，把平常忽略的善意重新看見。當你開始留意身邊人的付出，也會慢慢更願意為別人多做一點。歡迎來寫一張，寄給最想感謝的人。',
    referenceSources: [
      { title: '創造美好的人際關係--感恩', course: '福智青年社理念', note: '' },
      { title: '學習念恩', course: '福智青年社主軸', note: '' },
      { title: '2011 恭敬師長', course: '福青社總結與分享', note: '' }
    ],
    highlights: [
      '9 月教師節快閃擺攤：《紙上的溫柔／今天的作業是說謝謝》小吃部免費挑卡與全球代寄',
      '5 月母親節系列：《給媽媽的小情書》小吃部擺攤與水木書苑外「卡片無人攤位」',
      '溫馨手作體驗：《果然很愛你》母親節晶透果凍蠟燭 DIY 與《印出心中的臉譜》手作卡'
    ],
    courses: [
      {
        semester: '115-1',
        date: '09/30 (三)',
        title: '《上週的作業是說謝謝》幕後功臣線上互動與感恩串聯',
        place: '清大蒙民偉樓 206',
        summary: '透過線上互動小遊戲，一起看見活動背後默默運作的小齒輪，把感謝串聯起來、照亮心中的角落。',
        albumUrl: 'https://photos.app.goo.gl/sRMJ7KxutR8D8DbF7'
      },
      {
        semester: '115-1',
        date: '09/23 (三)',
        title: '《紙上的溫柔｜給老師的明信片》教師節免費卡傳',
        place: '清大小吃部前廣場',
        summary: '有些謝謝說出口有點害羞，就用筆尖的溫度寫下來吧！卡片與郵資通通免費。',
        albumUrl: 'https://photos.app.goo.gl/nmED1ExJjfRvSrbs7'
      },
      {
        semester: '114-2',
        date: '05/06 (三)',
        title: '《「果」然很愛你》母親節果凍蠟燭手作體驗',
        place: '清大蒙民偉樓 206',
        summary: '記憶裡的愛像果凍蠟燭般剔透，靜下心親手製作一份最暖心的母親節禮物。',
        albumUrl: 'https://photos.app.goo.gl/nSGKH55ZHFVv9xrY7'
      },
      {
        semester: '114-2',
        date: '04/29–05/06',
        title: '《給媽媽的小情書》母親節卡傳 × 水木無人攤位',
        place: '清大小吃部 & 水木書苑外',
        summary: '來點老派的浪漫！在小吃部與水木無人攤位挑張卡片，讓感謝像小星星一樣落進媽媽心裡。',
        albumUrl: 'https://photos.app.goo.gl/RMhpMsnrwbeBTPuA8'
      },
      {
        semester: '114-1',
        date: '09/24 (三)',
        title: '《今天的作業是說謝謝》教師節快閃擺攤',
        place: '清大小吃部',
        summary: '今天不是算數學題或寫實驗報告，今天的作業是一句簡單的「謝謝」，寄給曾為你點亮方向的引路人。',
        albumUrl: 'https://photos.app.goo.gl/Ez4k6hf3Zen2A3gc6'
      },
      {
        semester: '112-2',
        date: '05/08 (三)',
        title: '母親節擺攤｜讓愛傳出去、愛在蔓延時',
        place: '清大活中 207 / 小吃部',
        summary: '於小吃部進行母親節感恩卡片擺攤，並邀請同學參與大專營說明會。',
        albumUrl: 'https://photos.app.goo.gl/xkk3MurHixRW4CMX6'
      },
      {
        semester: '112-2',
        date: '05/01 (三)',
        title: '愛的小天使：母親節卡傳暨大專營宣傳籌備會',
        place: '清大水木展演廳',
        summary: '籌備母親節卡片傳恩情活動，練習把對家人的感謝化成行動。',
        albumUrl: 'https://photos.app.goo.gl/YEW4gxjTE19xfWFLA'
      },
      {
        semester: '112-2',
        date: '04/24 (三)',
        title: '感恩的季節｜幸福釀造所（感恩手作）',
        place: '國立清華大學',
        summary: '透過感恩手作將對身邊人的祝福與心意珍藏並分享。',
        albumUrl: 'https://photos.app.goo.gl/46WfmYySgYfLSXLWA'
      },
      {
        semester: '112-2',
        date: '04/17 (三)',
        title: '感恩的季節｜品嚐幸福',
        place: '國立清華大學',
        summary: '112-2 學期感恩的季節系列活動「念恩前行」。',
        albumUrl: 'https://photos.app.goo.gl/tenWJ3KNgZERWVrUA'
      },
      {
        semester: '112-1',
        date: '10/04 (三)',
        title: '感恩的味道滿庭飄香（擺攤總結）',
        place: '國立清華大學',
        summary: '112-1 學期教師節擺攤總結活動。'
      },
      {
        semester: '112-1',
        date: '09/27 (三)',
        title: '教師節卡片傳恩情',
        place: '校本部小吃部',
        summary: '9/25–26 與 9/27 教師節卡片擺攤，邀請同學寫下感恩小卡將祝福送給老師。',
        albumUrl: 'https://photos.app.goo.gl/WFANsaY3pZ2eLxoY6'
      },
      {
        semester: '112-1',
        date: '09/20 (三)',
        title: '感恩老師 GOGOGO!（擺攤籌備）',
        place: '國立清華大學',
        summary: '進行謝師行動與教師節卡片擺攤共識籌備。',
        albumUrl: 'https://photos.app.goo.gl/jHGojGtkjHsehbJc8'
      }
    ]
  },
  {
    id: 'zone-chant-stage',
    code: 'Z07',
    name: '天空之旅露天音樂台',
    shortName: '讚頌音樂台',
    subtitle: '讚頌團 GCM × MIT 攝影 × Podcast',
    category: 'mindfulness',
    categoryLabel: '藝術淨化 · 發現美好',
    metaphor: '金色音符拱門、木吉他與爵士架子鼓舞台、星光草地劇場',
    position: { x: -18.0, y: 0, z: -1.5 },
    cameraOffset: { x: -26.5, y: 9.5, z: 6.5 },
    lookAtOffset: { x: -18.0, y: 2.2, z: -1.5 },
    color: '#8B73B4',
    accentColor: '#F5C73B',
    activeMonths: [5, 7, 12],
    elevatorPitch:
      '在這裡可以學到用音樂和影像記錄校園裡的美好。我們有合唱與樂團演出、結合蔬食與音樂故事的 Live Podcast，也有攝影團隊記錄活動，都是同一件事的不同形式。',
    coreSkills: [
      '讚頌合唱、樂團編曲與領唱',
      'Live Podcast 企劃與故事主持',
      'MIT 平面攝影與活動紀錄美學',
      '舞台展演與情感共鳴力'
    ],
    whyWeLearn:
      '「有一種音樂，用優美的旋律傳遞美麗的心靈，融化寒冷、照亮黑暗，這就是讚頌。」福智青年讚頌團（GCM）自 2009 年起巡演全台與海外《天空之旅》音樂會；而福青多媒體（MIT）則透過鏡頭練習「發現美的眼睛」，記錄校園裡每一幕利他善行。',
    referenceSources: [],
    highlights: [
      '《與你蔬說心語》蔬食饗宴 × 營隊故事 × Live Podcast 現場音樂分享會',
      '福智青年讚頌團（GCM）：大團、樂團、領唱、行政四大團隊，巡演《天空之旅》音樂會',
      '福青多媒體（MIT）：開設《轉彎遇見美好》外拍攝影課與多媒體工作坊'
    ],
    extraLinks: [
      {
        label: '🎵 福智青年讚頌團（GCM）粉專',
        url: 'https://www.facebook.com/GlobalChantMission'
      },
      {
        label: '📷 福青多媒體（MIT）粉專',
        url: 'https://www.facebook.com/bwymit'
      }
    ],
    courses: [
      {
        semester: '113-2',
        date: '05/14 (三)',
        title: '《與你蔬說心語》蔬食饗宴 × 營隊故事 × Live Podcast',
        place: '清大蒙民偉樓 102',
        summary: '吃飯聽 Podcast 不如來現場邊吃邊聊！在放鬆的樂音與美食中，聽見大專營真實的生命故事。',
        albumUrl: 'https://photos.app.goo.gl/xXbyz4feTVDH9omz5'
      },
      {
        semester: '113-1',
        date: '12/14 (六)',
        title: '《轉彎遇見美好》福青攝影外拍實作課',
        place: '清大校園與外拍景點',
        summary: '由專業攝影師帶領，學習從最容易忽略的生活場景中透過鏡頭發現美的存在。'
      }
    ],
    gcmSoundCloud: {
      title: '2026大專營供燈祈福音樂會',
      artist: 'GCM official',
      artistUrl: 'https://soundcloud.com/gcm_official',
      playlistUrl: 'https://soundcloud.com/gcm_official/sets/2026a1',
      embedUrl:
        'https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/playlists/soundcloud%253Aplaylists%253A2279959670&color=%23ff5500&auto_play=false&hide_related=false&show_comments=true&show_user=true&show_reposts=false&show_teaser=true&visual=true',
      height: 240
    },
    gcmPerformances: [
      {
        badge: '2025 演出 · OPENTIX',
        place: '財團法人福智文教基金會主辦',
        title: '【吉祥雨】天空之旅－福青讚頌演唱會',
        summary: '福智青年讚頌團（GCM）以「吉祥雨」為主題，結合演唱、舞蹈、演奏與幕後行政呈現生命目標的歡喜（早鳥優惠期間 2025.09.23–10.23，頁面目前顯示無可售場次）。',
        links: [
          {
            label: '🎫 查看 OPENTIX 節目介紹',
            url: 'https://www.opentix.life/event/1967201929821073409'
          }
        ]
      },
      {
        badge: '2025/08 · 營隊音樂會',
        place: '第 58 屆雲科大專營',
        title: '第 58 屆大專營・供燈祈福音樂會',
        summary: 'GCM 官方粉絲專頁於 2025 年 8 月 11 日分享供燈祈福音樂會回顧，並於貼文留言提供官方 SoundCloud 線上播放清單收聽。',
        links: [
          {
            label: '📘 查看粉專音樂會貼文',
            url: 'https://www.facebook.com/photo/?fbid=1220117936825546'
          }
        ]
      },
      {
        badge: '2023 演出 · OPENTIX',
        place: '新北市政府文化局／福智文教基金會主辦',
        title: '【安特瑞斯】天空之旅－福青讚頌演唱會',
        summary: '以「啟程前往天蠍座的心臟－安特瑞斯，找尋內心依靠之所」為主題，透過演唱、舞蹈與演奏傳遞溫暖祝福（早鳥優惠期間 2023.10.01–10.31，頁面目前顯示無可售場次）。',
        links: [
          {
            label: '🎫 查看 OPENTIX 節目介紹',
            url: 'https://www.opentix.life/event/1707027652439007233'
          }
        ]
      },
      {
        badge: '常設 · 週六練習',
        place: '台北市松山區光復南路 65 號 B2',
        title: '2026 福青讚頌團（GCM）團員招募中',
        summary: '招募合唱、樂團與舞團青年夥伴；每週六下午 14:00–17:00 進行讚頌練唱、肢體開發、理念共學與心靈對話，Google 報名表單目前仍開放填寫（詳細開課與體驗日期請洽粉專）。',
        links: [
          {
            label: '📝 填寫團員招募報名表單',
            url: 'https://docs.google.com/forms/d/e/1FAIpQLScfIMTyAIVu_-QUd_CjXBmK-vP51YuLD2ixhF6N-_9lNt_5SQ/viewform'
          },
          {
            label: '📣 招生海報（招募對象）',
            url: 'https://www.facebook.com/photo/?fbid=1430901912413813'
          },
          {
            label: '📣 招生海報（加入方式）',
            url: 'https://www.facebook.com/photo/?fbid=1430901889080482'
          }
        ]
      }
    ]
  },
  {
    id: 'zone-growth-wheel',
    code: 'Z08',
    name: '生命領航摩天輪與成長車站',
    shortName: '領航摩天輪',
    subtitle: '大專營 × 職涯講座 × 期中歐趴補給',
    category: 'growth',
    categoryLabel: '立志利他 · 職涯與營隊',
    metaphor: '八色玩具摩天輪、希望蒸汽火車站與 All Pass 糖得來速亭',
    position: { x: -14.5, y: 0, z: 10.5 },
    cameraOffset: { x: -22.5, y: 10.5, z: 19.5 },
    lookAtOffset: { x: -14.5, y: 3.5, z: 10.5 },
    color: '#F59E0B',
    accentColor: '#3B82F6',
    activeMonths: [1, 3, 4, 7, 8, 10, 12],
    elevatorPitch:
      '在這裡可以學到思考人生方向與職涯選擇。社團辦四天三夜的生命成長營和職涯講座，請科技業前輩來對談；考試週也有學長姐的關懷補給，陪你撐過最忙的時候。',
    coreSkills: [
      '科技業職涯交流與升學思考',
      '大型營隊義工協作與領導力',
      '生活目標反思與深度思辨',
      '同儕陪伴與考試週能量補給'
    ],
    whyTitle: '四天三夜，暫時離開手機與報告',
    whyWeLearn:
      '大學生活節奏很快：上課、報告、社團、打工，手機訊息永遠回不完。很多人看起來什麼都有，卻常常覺得累、覺得空。\n\n大專青年生命成長營是每年暑假的四天三夜營隊，來自全台各大學的同學聚在一起，聽講座、玩活動、聊聊「我到底想成為什麼樣的人」。沒有考試，沒有排名，只有同齡人之間的真誠交流，和難得的安靜時間。\n\n參加過的學長姐常說，營隊最大的收穫不是學到什麼大道理，而是認識了一群可以一起成長的朋友，回到學校後還能繼續見面。很多人第一年是被照顧的學員，隔年換自己當義工：站在路邊迎接新同學、幫忙打飯洗碗、掃廁所搬行李。做的都是小事，卻在照顧別人的過程裡，換一個位置看自己。想給自己一個暫停鍵嗎？歡迎來了解看看。',
    referenceSources: [
      { title: 'QA 大專營宣傳', course: '福智青年社理念', note: '' },
      { title: '大專營的時代意義', course: '福智青年社理念', note: '' },
      { title: '大專營宣傳的動機', course: '福智青年社理念', note: '' }
    ],
    highlights: [
      '暑期四天三夜《大專青年生命成長營》（國立雲林科技大學）與秋季《熊月山莊 Fun 心二日營》',
      '清大蒙民偉樓《名人職涯講座》：邀請多位科技業資深講者與清交同學零距離解惑「升學 vs. 就業」',
      '期中期末《關懷得來速 & 馬拉松補給站》：發送 All Pass 糖、胡椒餅與豆花，陪你撐過考試週',
      '週末延伸學習：每週六《新竹福青學堂》、北投農禪寺與湖口老街文化參訪'
    ],
    courses: [
      {
        semester: '115-1',
        date: '10/28 (三)',
        title: '《期中關懷》課業馬拉松的溫暖補給站',
        place: '清大蒙民偉樓 207',
        summary: '期中考像一場漫長的馬拉松，邀請大家暫時放下課業煩惱，一起來吃飯聊天、在歡笑與美食中補充能量。',
        albumUrl: 'https://photos.app.goo.gl/rixE8V3JJwpSWgvy9'
      },
      {
        semester: '114-2',
        date: '04/08 (三)',
        title: '《期中陪你撐一下》人際互動與能量補給',
        place: '清大蒙民偉樓 206',
        summary: '在期中考週緊繃的節奏裡，提供一處不談分數、只談關心與陪伴的溫暖中繼站。',
        albumUrl: 'https://photos.app.goo.gl/v5C8zJ6ABGCYVkRK9'
      },
      {
        semester: '114-1',
        date: '10/22 (三)',
        title: '《沒有什麼是一頓飯解決不了的》期中關懷得來速',
        place: '清大蒙民偉樓 207',
        summary: '期中考週不串寮、沒社課，準備胡椒餅與豆花讓同學取餐即走，為考試週補充滿滿能量。'
      },
      {
        semester: '114-1',
        date: '09/28–09/29',
        title: '《福青 Fun 心二日營》大地戲水 × 美味蔬食 × 螢火蟲之約',
        place: '苗栗熊月山莊',
        summary: '兩天一夜走出校園，在山林與星空下輕鬆打開心房，讓彼此的生命擁有更多深刻交集。'
      },
      {
        semester: '113-2',
        date: '05/28 (三)',
        title: '《期末關懷・能量滿滿》期末饗宴',
        place: '清大蒙民偉樓 206',
        summary: '老師們準備窯烤麵包、芋頭西米露與義大利麵等豐盛自助式蔬食餐點與水果，邀請同學吃飯放鬆、迎戰期末。',
        albumUrl: 'https://photos.app.goo.gl/TZWmSWacQJfXsJ3p7'
      },
      {
        semester: '113-2',
        date: '05/21 (三)',
        title: '《AllPa 大會期末饗宴 吃好吃滿》期末大會 × All Pass 糖快閃',
        place: '清大蒙民偉樓 206 & 小吃部野台',
        summary: '傍晚先於小吃部野台舉辦期末 All Pass 糖快閃，晚間在蒙民偉樓共進期末饗宴、回顧學期點滴並祝福畢業生。',
        albumUrl: 'https://photos.app.goo.gl/AxPMnvwgwHn8ed1D9'
      },
      {
        semester: '113-2',
        date: '04/09 (三)',
        title: '期中關懷｜人際互動練習',
        place: '清大蒙民偉樓 207',
        summary: '113-2 學期 4 月 9 日期中關懷活動（人際互動練習一）。',
        albumUrl: 'https://photos.app.goo.gl/MgzhQfMaPr2hR6fY9'
      },
      {
        semester: '113-2',
        date: '03/19 (三)',
        title: '《名人職涯講座》還在為未來迷惘嗎？科技業資深講者來解惑！',
        place: '清大蒙民偉樓 102',
        summary: '邀請多位科技業資深前輩與清交同學面對面對談，剖析升學 vs. 就業趨勢，少走冤枉路。',
        albumUrl: 'https://photos.app.goo.gl/ZvbsMmQFdNkVtqeq5'
      },
      {
        semester: '113-1',
        date: '12/11 (三)',
        title: '幸福充電站 Part 2《幸福，有你真好~》期末大會 × 期末關懷',
        place: '清大蒙民偉樓 207',
        summary: '113-1 學期 12 月 11 日期末大會與期末關懷活動（人際互動練習二與發送 All Pass 糖）。',
        albumUrl: 'https://photos.app.goo.gl/nAq6Yp6KfA2cvo9F6'
      },
      {
        semester: '113-1',
        date: '10/23 (三)',
        title: '心靈中繼站《心靈來一客》期中關懷',
        place: '清大蒙民偉樓 207',
        summary: '113-1 學期 10 月 23 日期中關懷活動（人際互動練習一與發送 All Pass 糖）。',
        albumUrl: 'https://photos.app.goo.gl/1aYiXJWSPACvSZXL7'
      },
      {
        semester: '113-1',
        date: '10/05 (六)',
        title: '福青 Fun 心二日營',
        place: '苗栗熊月山莊',
        summary: '113-1 學期 10 月 5 日聯合社課，前往苗栗熊月山莊舉行大專營保溫與招生二日營。'
      },
      {
        semester: '112-2',
        date: '06/05 (三)',
        title: '期末關懷｜幸福時光',
        place: '國立清華大學',
        summary: '112-2 學期清大與交大期末考前之期末關懷活動。',
        albumUrl: 'https://photos.app.goo.gl/N9FsujjkMgZuSPWW6'
      },
      {
        semester: '112-2',
        date: '05/22 (三)',
        title: '陳良基前部長演講：陪伴太太走過憂鬱症',
        place: '交大工四館合勤講堂',
        summary: '交大福青社主辦之專題講座，邀請前科技部長陳良基分享陪伴妻子走過憂鬱症的生命歷程。'
      },
      {
        semester: '112-2',
        date: '05/15 (三)',
        title: '大專營說明會',
        place: '清大水木展演廳',
        summary: '112-2 學期大專青年生命成長營說明會。',
        albumUrl: 'https://photos.app.goo.gl/UNWqFzop4hbvGupJ9'
      },
      {
        semester: '112-2',
        date: '04/10 (三)',
        title: '期中關懷｜元氣加油站',
        place: '國立清華大學',
        summary: '112-2 學期期中考週關懷活動。',
        albumUrl: 'https://photos.app.goo.gl/RBErkBCtuqxM7rkc9'
      },
      {
        semester: '112-1',
        date: '12/27 (三)',
        title: '幸福充電站 Part 2｜期末關懷',
        place: '國立清華大學',
        summary: '期末考前準備胡椒餅、水果杏仁豆腐、泡菜鍋與韓式煎餅，搭配桌遊與吉他唱歌陪伴大家放鬆紓壓。',
        albumUrl: 'https://photos.app.goo.gl/b3aXJCZXfPVPLaju8'
      },
      {
        semester: '112-1',
        date: '12/20 (三)',
        title: '幸福充電站｜期末關懷',
        place: '國立清華大學',
        summary: '112-1 學期期末關懷活動。',
        albumUrl: 'https://photos.app.goo.gl/iVuabd3C8z8fagj47'
      },
      {
        semester: '112-1',
        date: '11/01 (三)',
        title: '心靈中繼站｜期中關懷',
        place: '國立清華大學',
        summary: '期中考週準備胡椒餅、豆花、披薩與桌遊，邀同學在忙碌中短暫放鬆休息。',
        albumUrl: 'https://photos.app.goo.gl/2HxjyPRsbfrtAH8b6'
      }
    ]
  },
  {
    id: 'zone-yacht-marina',
    code: 'Z09',
    name: '全球福青揚帆遊艇碼頭',
    shortName: '全球遊艇碼頭',
    subtitle: '全台 7 區 × 北美 3 區 · 61 校連線',
    category: 'network',
    categoryLabel: '全球聯動 · 跨校福青網路',
    metaphor: '紅白條紋海港燈塔、木棧遊艇碼頭、揚帆雙遊艇與全球航線羅盤',
    position: { x: -13.5, y: 0, z: 22.2 },
    cameraOffset: { x: -21.5, y: 9.5, z: 31.5 },
    lookAtOffset: { x: -13.5, y: 1.8, z: 22.2 },
    color: '#2B8A9E',
    accentColor: '#F5C73B',
    activeMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    isGlobalMarina: true,
    elevatorPitch:
      '在這裡可以學到和不同學校的人一起做事、互相支持。清大和竹區其他學校會聯合辦活動，全台與海外也有許多校園據點；出國交換或跨校交流時，都能找到一起學習的夥伴。',
    coreSkills: [
      '竹區跨校聯合活動與共學',
      '全台與海外 61 校夥伴連結',
      '跨校文化與青年志工交流'
    ],
    whyWeLearn:
      '一位智者曾經說過：「必須堅定守護生命中唯一的希望，就是永遠別失去利他心，這是要用生命去捍衛的！」從新竹清大、陽明交大、明新科大出發，這座遊艇碼頭象徵福青夥伴乘風破浪，與全台及美加 61 所大專校院福智青年社、讀書會彼此呼應，把溫暖與希望航向世界每個角落。',
    referenceSources: [],
    highlights: [
      '新竹區三校緊密串聯：國立清華大學、國立交通大學（現國立陽明交通大學）、明新科技大學定期舉辦聯合迎新與《新竹福青學堂》',
      '全台 7 大學區完整據點：涵蓋台北（16 校）、桃園（5 校）、新竹（3 校）、台中（11 校）、雲嘉（6 校區）、台南（4 校）、高雄屏東（6 校）',
      '北美 3 大海外航線：涵蓋美國加州（USC、Cal Poly Pomona、UCR、CU-Boulder）、美國紐約（Columbia、SUNYSB、Queens College、CUNY）、加拿大溫哥華（BCIT、SFU）',
      '點擊本設施可開啟「全球福智青年社一覽表」互動視窗，支援分區篩選與校名即時檢索'
    ],
    courses: [
      {
        semester: '常設',
        date: '全年開放聯誼',
        title: '《全球福智青年社一覽表》台灣 51 校區 × 北美 10 校完整名錄',
        place: '全台 7 區 & 美國加州 / 紐約 / 加拿大溫哥華',
        summary: '收錄福智文教基金會官方公告之全球大專校院福智青年社與校園讀書會（標註＊者）完整名單。',
        albumUrl: 'https://bwfoce.org/web/article/%E5%85%A8%E7%90%83%E7%A6%8F%E6%99%BA%E9%9D%92%E5%B9%B4%E7%A4%BE%E4%B8%80%E8%A6%BD%E8%A1%A8-YoINvZN6Z2S5bm0Leemj.aZuumdkuW5tOekvg~~'
      },
      {
        semester: '常設',
        date: '週六（非每週舉辦）',
        title: '《新竹福青學堂》跨校夥伴大會師',
        place: '新竹市忠孝路 45 號 2 樓（里仁清大店樓上）',
        summary: '延續心靈提升的學習與同儕陪伴，透過四大系列課程、職涯探索課程與各領域生命故事講座，結合有機農場參訪、音樂會及感恩園遊會等活動，練習觀察自省、思考人生方向並培養服務利他的心。',
        albumUrl: 'https://bwfoce.org/web/group/%E9%9D%92%E5%B9%B4/%E7%A6%8F%E9%9D%92%E5%AD%B8%E5%A0%82',
        linkLabel: '🌐 查看《福青學堂》官方專頁'
      }
    ]
  },
  {
    id: 'zone-sky-veggie-portal',
    code: 'Z10',
    name: '天空之城・蔬食浮島飛空艇驛站',
    shortName: '天空蔬食驛站',
    subtitle: '清大蔬食地圖連動 · 清鏡門與胖達',
    category: 'network',
    categoryLabel: '跨島連動 · 天空之城蔬食地圖',
    metaphor: '微縮天空之城浮島、清大公共藝術「清鏡門」（1/3 北京清華校門與玻璃鏡）、青花菜熱氣球與清大 75 秒讀秒紅綠燈',
    position: { x: 0, y: 0, z: 17.5 },
    cameraOffset: { x: 0, y: 10.5, z: 27.5 },
    lookAtOffset: { x: 0, y: 3.2, z: 17.5 },
    color: '#4A8584',
    accentColor: '#EA7A2E',
    activeMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    isSkyIslandPortal: true,
    elevatorPitch:
      '在這裡可以學到找好吃的蔬食，也把發現分享給更多人。我們整理清交周邊的蔬食餐廳、維護線上蔬食地圖，從這座驛站就能連到完整的校外蔬食地圖。',
    coreSkills: [],
    whyWeLearn:
      '福青社的蔬食學習不只停留在週三社課 DIY，更實際繪製並維護了《新竹蔬食地圖》，做成療癒的吉卜力風「天空之城浮島」。我們把清大經典公共藝術「清鏡門」（1/3 比例北京清華二校門與玻璃鏡面）、清大生最有共鳴的「75 秒橫式讀秒紅綠燈」與紫色連帽衫「清華胖達」搬進驛站，讓社課學習與校園生活無縫接軌！',
    referenceSources: [],
    highlights: [
      '3D 雙島視覺彩蛋還原：集結清大公共藝術「清鏡門」、青花菜熱氣球、落腳小雲朵階梯、紫色連帽衫「清華胖達」與「75 秒橫式讀秒紅綠燈」',
      '清大步行圈 5 大必吃浮島：雅素齋（藥膳湯麵與滷味）、妙觀音素食（紅燒湯麵）、安姆士（漸層水果奶茶）、棗子樹（蛋煎粄條）、鼎盛蔬食便當（風二多格便當）',
      '清交單車圈 5 大人氣浮島：滿素圓（紅油抄手）、一鮮素（鐵板素排）、游媽媽（竹蒸籠素油飯）、菜根香（中華鐵鍋炒飯）、素怡園（交大二餐紫米十穀飯）',
      '一鍵跨島傳送門：點擊即可前往《2026 清大福青社蔬食地圖：天空之城浮島》3D 網站與「完整校外蔬食地圖」Google Maps'
    ],
    courses: [
      {
        semester: '常設',
        date: '24 階段實戰調優',
        title: '《NTHU_BWY_veggie》GitHub 專案與開發演進全紀錄',
        place: 'GitHub & 本地開發日誌',
        summary: '完整收錄從清大校園地標建模、10 大餐廳立體食物模型到雙吉祥物互動的 24 階段跨模型工程筆記。',
        albumUrl: 'https://github.com/kermit548/NTHU_BWY_veggie'
      }
    ]
  }
];

/**
 * 全球福智青年社一覽表（完整收錄福智文教基金會官方公告之 10 大區域、61 所大專校院據點）
 * 資料來源：https://bwfoce.org/web/article/全球福智青年社一覽表-YoINvZN6Z2S5bm0Leemj.aZuumdkuW5tOekvg~~
 */
const BWY_GLOBAL_CLUBS = {
  title: '全球福智青年社一覽表',
  subtitle: '台灣 7 大學區（51 校區）× 北美美加 3 大學區（10 校）｜共 61 處大專校院福青據點',
  sourceUrl:
    'https://bwfoce.org/web/article/%E5%85%A8%E7%90%83%E7%A6%8F%E6%99%BA%E9%9D%92%E5%B9%B4%E7%A4%BE%E4%B8%80%E8%A6%BD%E8%A1%A8-YoINvZN6Z2S5bm0Leemj.aZuumdkuW5tOekvg~~',
  note: '＊表示為校園讀書會；無論你在台灣或海外留學，都能找到溫暖的福青夥伴！',
  quotes: [
    {
      author: '真如老師',
      text: '制定一個你可以完全實踐的計畫，不要制定一個非常圓滿的計畫，永遠實現不了，永遠都在哀嘆！'
    },
    {
      author: '真如老師',
      text: '一旦我們的內心調到一個學習的角度，會天下太平。'
    },
    {
      author: '日常老和尚',
      text: '因為煩惱沒有調伏，所以生命才感受到種種的痛苦。'
    },
    {
      author: '真如老師',
      text: '必須堅定守護生命中唯一的希望，就是永遠別失去利他心，這是要用生命去捍衛的！'
    },
    {
      author: '真如老師',
      text: '什麼叫「優秀的人才」？在自己的水平上努力的人，他就是一個優秀的人才。'
    }
  ],
  regions: [
    {
      id: 'taipei',
      areaGroup: '台灣',
      name: '台北',
      badgeColor: '#E05A47',
      schools: [
        { name: '國立臺灣大學', type: 'club' },
        { name: '國立政治大學', type: 'club' },
        { name: '國立臺灣師範大學', type: 'club' },
        { name: '國立台北科技大學', type: 'club' },
        { name: '國立台北教育大學', type: 'club' },
        { name: '國立東華大學', type: 'club' },
        { name: '台北醫學大學', type: 'club' },
        { name: '淡江大學', type: 'club' },
        { name: '海洋大學', type: 'club' },
        { name: '銘傳大學(台北校區)', type: 'club' },
        { name: '輔仁大學', type: 'club' },
        { name: '東吳大學', type: 'club' },
        { name: '台北護理健康大學', type: 'club' },
        { name: '國立台灣科技大學', type: 'club' },
        { name: '台北市立大學', type: 'club' },
        { name: '文化大學', type: 'club' }
      ]
    },
    {
      id: 'taoyuan',
      areaGroup: '台灣',
      name: '桃園',
      badgeColor: '#E8833A',
      schools: [
        { name: '國立中央大學', type: 'club' },
        { name: '開南大學', type: 'club' },
        { name: '中原大學', type: 'club' },
        { name: '銘傳大學', type: 'club' },
        { name: '中央警察大學', type: 'club' }
      ]
    },
    {
      id: 'hsinchu',
      areaGroup: '台灣',
      name: '新竹',
      badgeColor: '#2B8A9E',
      schools: [
        { name: '國立交通大學', note: '現國立陽明交通大學', type: 'club' },
        { name: '國立清華大學', note: '校本部蒙民偉樓 315 社窩', type: 'club', isHome: true },
        { name: '明新科技大學', type: 'club' }
      ]
    },
    {
      id: 'taichung',
      areaGroup: '台灣',
      name: '台中',
      badgeColor: '#4BA366',
      schools: [
        { name: '國立中興大學', type: 'club' },
        { name: '國立台中教育大學', type: 'club' },
        { name: '國立彰化師範大學', type: 'club' },
        { name: '中國醫藥大學', type: 'club' },
        { name: '逢甲大學', type: 'club' },
        { name: '東海大學', type: 'club' },
        { name: '中山醫學大學', type: 'club' },
        { name: '靜宜大學＊', type: 'study-group' },
        { name: '朝陽大學＊', type: 'study-group' },
        { name: '大葉大學＊', type: 'study-group' },
        { name: '聯合大學＊', type: 'study-group' }
      ]
    },
    {
      id: 'yunjia',
      areaGroup: '台灣',
      name: '雲嘉',
      badgeColor: '#52A675',
      schools: [
        { name: '國立中正大學', type: 'club' },
        { name: '國立雲林科技大學', note: '2026 大專營舉辦地', type: 'club' },
        { name: '國立虎尾科技大學', type: 'club' },
        { name: '南華大學', type: 'club' },
        { name: '國立嘉義大學 民雄校區', type: 'club' },
        { name: '國立嘉義大學 蘭潭校區', type: 'club' }
      ]
    },
    {
      id: 'tainan',
      areaGroup: '台灣',
      name: '台南',
      badgeColor: '#D97724',
      schools: [
        { name: '國立成功大學', type: 'club' },
        { name: '國立台南大學', type: 'club' },
        { name: '嘉南藥理科技大學', type: 'club' },
        { name: '長榮大學＊', type: 'study-group' }
      ]
    },
    {
      id: 'kaoping',
      areaGroup: '台灣',
      name: '高雄屏東',
      badgeColor: '#C85A7C',
      schools: [
        { name: '國立高雄師範大學', type: 'club' },
        { name: '大仁科技大學', type: 'club' },
        { name: '高雄醫學大學', type: 'club' },
        { name: '高雄應用科技大學', type: 'club' },
        { name: '台東大學＊', type: 'study-group' },
        { name: '屏東大學＊', type: 'study-group' }
      ]
    },
    {
      id: 'us-california',
      areaGroup: '北美海外',
      name: '美國加州',
      badgeColor: '#3B82F6',
      schools: [
        {
          name: '南加州大學 愛心社 (Loving-Heart Society)',
          enName: 'University of Southern California / USC',
          type: 'overseas'
        },
        {
          name: '波莫納加州州立理工大學福青社 (BWI)',
          enName: 'California State Polytechnic University, Pomona / Cal Poly Pomona',
          type: 'overseas'
        },
        {
          name: '加州大學河濱分校福青社 (BWI)',
          enName: 'University of California, Riverside / UCR',
          type: 'overseas'
        },
        {
          name: '科羅拉多大學波德分校 福青社 (BWI)',
          enName: 'University of Colorado Boulder / CU-Boulder',
          type: 'overseas'
        }
      ]
    },
    {
      id: 'us-newyork',
      areaGroup: '北美海外',
      name: '美國紐約',
      badgeColor: '#6366F1',
      schools: [
        {
          name: '紐約市立大學皇后學院',
          enName: 'City University of New York, Queens College',
          type: 'overseas'
        },
        {
          name: '紐約州立大學石溪分校',
          enName: 'State University of New York at Stony Brook / SUNYSB',
          type: 'overseas'
        },
        {
          name: '哥倫比亞大學',
          enName: 'Columbia University',
          type: 'overseas'
        },
        {
          name: '紐約市立大學-皇后社區學院',
          enName: 'Queens Community College / CUNY',
          type: 'overseas'
        }
      ]
    },
    {
      id: 'ca-vancouver',
      areaGroup: '北美海外',
      name: '加拿大溫哥華',
      badgeColor: '#8B5CF6',
      schools: [
        {
          name: '卑詩省理工學院',
          enName: 'British Columbia Institute of Technology / BCIT',
          type: 'overseas'
        },
        {
          name: '西門菲莎大學',
          enName: 'Simon Fraser University / SFU',
          type: 'overseas'
        }
      ]
    }
  ]
};

/**
 * 與姊妹作《2026 清大福青社蔬食地圖：天空之城浮島》跨島連動資料
 * 對應專案：d:\xampp\htdocs\Other\NTHU_BWY_veggie\about\island_project_notes.md
 */
const BWY_SKY_ISLAND_LINK = {
  title: '2026 清大福青社蔬食地圖：天空之城浮島',
  subtitle: '從週三社課「學做蔬食」到走出校門「探索清交 73 家綠食地圖」的雙島宇宙連動',
  localEntryUrl: 'https://kermit548.github.io/NTHU_BWY_veggie/island.html',
  fullVeggieMapUrl:
    'https://www.google.com/maps/d/u/0/viewer?mid=1pRX1QdNBgRvGR4L5ckNvlSUIIl2OQDX0&femb=1&ll=24.80140222282343%2C120.98331584673566&z=13',
  localDevNotesUrl: 'https://kermit548.github.io/NTHU_BWY_veggie/about/2026_island_dev.html',
  repoUrl: 'https://github.com/kermit548/NTHU_BWY_veggie',
  easterEggs: [
    {
      name: '公共藝術「清鏡門」× 青花菜熱氣球',
      desc: '致敬清華大學「清鏡門」公共藝術（1/3 比例北京清華二校門嵌於大石框玻璃鏡前），上方飄浮象徵健康蔬食的翠綠青花菜熱氣球。'
    },
    {
      name: '落腳小雲朵階梯 × 天空之城浮島巡航',
      desc: '四朵軟綿綿的白色小雲朵階梯一路引領登上高空浮島，俯瞰連往清交周邊 10 座必吃蔬食餐廳島嶼的奇幻航線！'
    },
    {
      name: '清大校園 75 秒橫式讀秒紅綠燈',
      desc: '致敬清大生最熟悉的校園迷因地標！橫式三色燈箱搭配真實 75 秒綠燈、5 秒黃燈、75 秒紅燈雙位數 LED 倒數計時。'
    },
    {
      name: '紫色連帽衫「清華胖達」× 松鼠尋寶 × 抱抱地球拍貼機',
      desc: '身穿清大紫連帽衫的熊貓吉祥物與大赤鼯鼠在島上藏了 5 顆松果，還有《品嚐幸福》MV 與「抱抱地球 2」美照拍貼機。'
    }
  ],
  top10Stores: [
    { ring: '內環步行圈', name: '雅素齋', dish: '藥膳湯麵與冰鎮滷味拼盤', walk: '步行 3 分鐘' },
    { ring: '內環步行圈', name: '妙觀音素食', dish: '招牌紅燒湯麵與綜合滷味', walk: '步行 3 分鐘' },
    { ring: '內環步行圈', name: '安姆士', dish: '珍珠漸層水果奶茶與輕食', walk: '步行 4 分鐘' },
    { ring: '內環步行圈', name: '棗子樹', dish: '客家蛋煎粄條與紅棗果樹', walk: '步行 5 分鐘' },
    { ring: '內環步行圈', name: '鼎盛蔬食便當', dish: '清大風二五彩多格便當盒', walk: '校內風雲樓 2F' },
    { ring: '外環單車圈', name: '滿素圓', dish: '川味紅油抄手與麻醬麵', walk: '單車 5 分鐘' },
    { ring: '外環單車圈', name: '一鮮素', dish: '滋滋鐵板素排與麻辣臭豆腐煲', walk: '單車 5 分鐘' },
    { ring: '外環單車圈', name: '游媽媽', dish: '竹蒸籠素油飯與手工水餃', walk: '單車 6 分鐘' },
    { ring: '外環單車圈', name: '菜根香', dish: '大火快炒中華鐵鍋炒飯', walk: '單車 6 分鐘' },
    { ring: '外環單車圈', name: '素怡園', dish: '交大二餐紫米十穀飯自助餐', walk: '陽明交大校內' }
  ]
};

/**
 * 12 個隱藏於主題遊樂園各區的「福青溫暖彩蛋」（支援 3D 點擊與圖鑑集章）
 */
const BWY_TREASURES = [
  {
    id: 'egg-01',
    name: '五色希望小熱氣球',
    zoneId: 'hub-balloon',
    zoneName: '福青希望熱氣球主廣場',
    hint: '仰望中央主廣場左上方天空，尋找伴隨主氣球冉冉升起的黃白格紋迷你熱氣球。',
    meaning: '象徵「即便只有螢火微光，也要捧出來溫暖世界」的初心。',
    position: { x: -6.2, y: 10.0, z: 2.2 }
  },
  {
    id: 'egg-02',
    name: '蒙民偉樓 315 福青社窩 社課歡迎立牌',
    zoneId: 'hub-balloon',
    zoneName: '福青希望熱氣球主廣場',
    hint: '點擊熱氣球廣場正前方迎賓拱門旁的木質歡迎立牌。',
    meaning: '每週三 18:30 先吃飯、19:00 社課，隨時為你留一個位子！',
    position: { x: 2.8, y: 1.0, z: 5.2 }
  },
  {
    id: 'egg-03',
    name: '特蔬任務巨無霸未來漢堡',
    zoneId: 'zone-veggie-diner',
    zoneName: '西式蔬食快餐館',
    hint: '點擊佇立在東南角西式快餐館屋頂上的金黃芝麻蔬食大漢堡。',
    meaning: '少肉多蔬食，生產植物性飲食可省下 90% 水資源！',
    position: { x: 12.65, y: 3.45, z: 21.9 }
  },
  {
    id: 'egg-04',
    name: '晶透茶香「映心凍」',
    zoneId: 'zone-veggie-diner',
    zoneName: '西式蔬食快餐館',
    hint: '點擊快餐館戶外紅傘野餐桌上的晶透茶凍甜點杯。',
    meaning: '來自大道茶文化協會合辦社課的獨家有機茶點手作記憶。',
    position: { x: 15.9, y: 1.15, z: 24.1 }
  },
  {
    id: 'egg-05',
    name: '老師手作窯烤麵包與燉麵鍋',
    zoneId: 'zone-chinese-feast',
    zoneName: '中式團圓飯館',
    hint: '點擊中式團圓飯館前庭大圓桌中央的竹蒸籠與燉麵鍋。',
    meaning: '匯聚輔導老師群手作窯烤麵包、牛番茄燉麵與芋頭西米露的期末饗宴。',
    position: { x: 14.55, y: 1.25, z: 12.8 }
  },
  {
    id: 'egg-06',
    name: '微笑綠蠵龜母子',
    zoneId: 'zone-beach-cleanup',
    zoneName: '陽光淨灘海灣',
    hint: '點擊正東方陽光淨灘海灣淺水沙灘邊的綠蠵龜母子。',
    meaning: '感謝清大同學在南寮漁港淨灘並成為「不塑之客」，讓海龜安心回家。',
    position: { x: 19.8, y: 0.6, z: -0.15 }
  },
  {
    id: 'egg-07',
    name: '苔苔不絕心意水苔球',
    zoneId: 'zone-botanical-garden',
    zoneName: '綠意微縮植物園',
    hint: '點擊東北角玻璃溫室旁木架上圓滾滾的水苔球盆栽。',
    meaning: '親手揉製的綠意禮物，代表對師長的感謝與對土地的溫柔。',
    position: { x: 13.6, y: 1.85, z: -13.6 }
  },
  {
    id: 'egg-08',
    name: '公共藝術「清鏡門」（1/3 北京清華二校門）',
    zoneId: 'zone-sky-veggie-portal',
    zoneName: '天空之城蔬食浮島連動門',
    hint: '仰望並點擊正南方漂浮天空之城蔬食浮島上鑲嵌青綠鏡牆的白色「清鏡門」。',
    meaning: '清大校園著名公共藝術「清鏡門」映照雙校情誼，也邀請我們像照鏡子般看見善念與成長。',
    position: { x: 0.35, y: 5.2, z: 17.88 }
  },
  {
    id: 'egg-09',
    name: '忍者食堂「情緒辨辨丸」',
    zoneId: 'zone-emotion-weather',
    zoneName: '情緒氣象觀測屋',
    hint: '點擊正北方情緒氣象觀測屋旁屋台上的日式三色糰子串。',
    meaning: 'SEE-L 情緒忍術奧義：先為身體按下暫停鍵，看見並溫柔接納自己的情緒。',
    position: { x: 1.85, y: 2.8, z: -16.1 }
  },
  {
    id: 'egg-10',
    name: '飛翔翅膀感恩明信片',
    zoneId: 'zone-gratitude-post',
    zoneName: '感恩卡傳郵局',
    hint: '點擊西北角感恩卡傳郵局屋頂上插著潔白翅膀的巨型明信片。',
    meaning: '免費卡片、免費寄送！自 2002 年起把清大學子的感謝寄往全球。',
    position: { x: -11.5, y: 4.2, z: -15.2 }
  },
  {
    id: 'egg-11',
    name: '天空之旅黃金木吉他',
    zoneId: 'zone-chant-stage',
    zoneName: '天空之旅露天音樂台',
    hint: '點擊正西方露天音樂台音符拱門右側的巨型溫暖木吉他。',
    meaning: '用美好的心歌唱美好的心，乘著讚頌的翅膀飛向幸福。',
    position: { x: -16.8, y: 2.2, z: -1.6 }
  },
  {
    id: 'egg-12',
    name: '期中歐趴「All Pass 糖」能量包',
    zoneId: 'zone-growth-wheel',
    zoneName: '生命領航摩天輪與成長車站',
    hint: '點擊西南角摩天輪車站旁「關懷得來速」藍金小亭前方的歐趴糖能量禮袋。',
    meaning: '期中期末考馬拉松最暖心的補給，祝你關關輕鬆過、懷抱高分歸！',
    position: { x: -11.7, y: 1.35, z: 12.2 }
  }
];

/**
 * 30 秒適性測驗：「我適合從哪個福青園區開始逛？」
 */
const BWY_QUIZ_QUESTIONS = [
  {
    id: 'q1',
    question: '1. 週三晚上 18:30 剛下課，走進清大蒙民偉樓，你現在最渴望什麼？',
    options: [
      {
        label: 'A. 來一碗熱騰騰的家常飯菜，跟朋友邊吃邊聊今天發生的事',
        weights: { 'zone-chinese-feast': 3, 'zone-veggie-diner': 2 }
      },
      {
        label: 'B. 報告跟考試快把我淹沒了，想找個角落讓大腦按下「暫停鍵」喘口氣',
        weights: { 'zone-emotion-weather': 3, 'zone-chant-stage': 2 }
      },
      {
        label: 'C. 想動手做點療癒小物（像是水苔球、果凍蠟燭或甜點 DIY）',
        weights: { 'zone-botanical-garden': 3, 'zone-gratitude-post': 2, 'zone-veggie-diner': 1 }
      },
      {
        label: 'D. 想聽科技業學長姐分享職涯方向，或認識跨校熱血夥伴',
        weights: { 'zone-growth-wheel': 3, 'zone-beach-cleanup': 2 }
      }
    ]
  },
  {
    id: 'q2',
    question: '2. 如果週末有一整天自由時間，哪種活動最吸引你？',
    options: [
      {
        label: 'A. 去南寮漁港看海、吹海風，順便跟大家一起淨灘守護海龜',
        weights: { 'zone-beach-cleanup': 3, 'zone-botanical-garden': 2 }
      },
      {
        label: 'B. 探索新竹好吃的隱藏版蔬食漢堡、甜點或逛無痕市集',
        weights: { 'zone-veggie-diner': 3, 'zone-chinese-feast': 2 }
      },
      {
        label: 'C. 聽一場溫暖的現場音樂會或 Live Podcast 故事分享',
        weights: { 'zone-chant-stage': 3, 'zone-emotion-weather': 1 }
      },
      {
        label: 'D. 去苗栗熊月山莊兩天一夜看螢火蟲，或參加大型成長營隊',
        weights: { 'zone-growth-wheel': 3, 'zone-chinese-feast': 1 }
      }
    ]
  },
  {
    id: 'q3',
    question: '3. 當朋友問起「你在大學社團最想收穫什麼能力？」，你的答案是？',
    options: [
      {
        label: 'A. 高 EQ 的情緒覺察力：面對壓力與衝突時能溫柔穩定自己',
        weights: { 'zone-emotion-weather': 3, 'zone-gratitude-post': 1 }
      },
      {
        label: 'B. 說謝謝的勇氣：學會發現別人的好（觀功念恩），把感謝寫進卡片裡',
        weights: { 'zone-gratitude-post': 3, 'zone-chinese-feast': 2 }
      },
      {
        label: 'C. 永續行動與策展力：親手企劃蔬食擺攤、綠化植栽與環保倡議',
        weights: { 'zone-veggie-diner': 2, 'zone-botanical-garden': 3, 'zone-beach-cleanup': 2 }
      },
      {
        label: 'D. 領導力與生命格局：學會寫企劃書、帶團隊，確立未來職涯志向',
        weights: { 'zone-growth-wheel': 3, 'zone-chant-stage': 2 }
      }
    ]
  }
];

/**
 * 根據現實時間判斷當前「週三社課狀態」與「當季主打園區」
 * @param {Date} [now]
 */
function getBwyLiveStatus(now = new Date()) {
  const day = now.getDay(); // 0=Sun, 3=Wed
  const hour = now.getHours();
  const minute = now.getMinutes();
  const month = now.getMonth() + 1; // 1~12
  const timeVal = hour + minute / 60;

  const isWednesday = day === 3;
  const isClubNightNow = isWednesday && timeVal >= 18.0 && timeVal <= 21.0;

  let statusBadge = '';
  let featuredZoneId = 'hub-balloon';
  let seasonLabel = '';

  if (isClubNightNow) {
    statusBadge = '🟢 週三社課進行中｜水木 / 活中 207 溫馨共餐與社課';
  } else if (isWednesday) {
    statusBadge = '🟡 今天是週三社課日｜18:30 共餐 · 19:00 社課見！';
  } else {
    statusBadge = '🎈 歡迎光臨清大福青樂園｜每週三 18:30 溫馨共餐';
  }

  if (month === 11) {
    featuredZoneId = 'zone-veggie-diner';
    seasonLabel = '11 月主打：特蔬任務・蔬食月擺攤與植感生活展';
  } else if (month === 9) {
    featuredZoneId = 'zone-gratitude-post';
    seasonLabel = '9 月主打：教師節卡片傳恩情・今天的作業是說謝謝';
  } else if (month === 5) {
    featuredZoneId = 'zone-gratitude-post';
    seasonLabel = '5 月主打：母親節小情書・果凍蠟燭與無痕生活實驗室';
  } else if (month === 10) {
    featuredZoneId = 'zone-emotion-weather';
    seasonLabel = '10 月主打：SEE-L 忍者食堂情緒課・期中歐趴糖補給';
  } else if (month === 3) {
    featuredZoneId = 'zone-botanical-garden';
    seasonLabel = '3 月主打：春日種樹護地球・情緒氣象觀測站';
  } else if (month === 7 || month === 8) {
    featuredZoneId = 'zone-growth-wheel';
    seasonLabel = '暑期主打：大專青年生命成長營・開學前蹭飯聚聚吧';
  } else {
    featuredZoneId = 'zone-chinese-feast';
    seasonLabel = '學期精選：週三蹭飯團共餐・期末拾光饗宴';
  }

  return {
    isWednesday,
    isClubNightNow,
    month,
    statusBadge,
    featuredZoneId,
    seasonLabel
  };
}

/**
 * 根據關鍵字與單選/複選分類篩選園區
 * @param {string|string[]|Set<string>} categoryFilter
 * @param {string} query
 */
function doesBwyTargetMatchQuery(target, query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return { matched: true, score: 0 };

  const titleText = [target.name, target.shortName].filter(Boolean).join(' ').toLowerCase();
  if (titleText.includes(q)) return { matched: true, score: 3 };

  const primaryTagsText = [
    target.subtitle || '',
    target.categoryLabel || '',
    ...(target.coreSkills || [])
  ]
    .join(' ')
    .toLowerCase();
  if (primaryTagsText.includes(q)) return { matched: true, score: 2 };

  const secondaryText = [
    target.metaphor || '',
    ...(target.highlights || []),
    ...(target.courses || []).map((c) => c.title || '')
  ]
    .join(' ')
    .toLowerCase();
  if (secondaryText.includes(q)) return { matched: true, score: 1 };

  return { matched: false, score: 0 };
}

function filterBwyZones(categoryFilter = 'all', query = '') {
  const q = String(query || '').trim().toLowerCase();
  const selectedSet =
    categoryFilter instanceof Set
      ? categoryFilter
      : Array.isArray(categoryFilter)
        ? new Set(categoryFilter)
        : categoryFilter && categoryFilter !== 'all'
          ? new Set([categoryFilter])
          : new Set();
  const showAllCategories = selectedSet.size === 0 || selectedSet.has('all');

  const categoryMatches = BWY_ZONES.filter(
    (zone) => showAllCategories || selectedSet.has(zone.category)
  );
  if (!q) return categoryMatches;

  const scored = categoryMatches
    .map((zone) => ({ zone, ...doesBwyTargetMatchQuery(zone, q) }))
    .filter((entry) => entry.matched);

  const primaryMatches = scored.filter((entry) => entry.score >= 2);
  const effectiveMatches = primaryMatches.length > 0 ? primaryMatches : scored;

  return effectiveMatches
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.zone);
}

/**
 * 計算適性測驗推薦結果
 * @param {number[]} selectedIndices 每題選中的選項索引
 */
function getBwyCopyPitch(target) {
  if (!target || !target.elevatorPitch) return '';
  return String(target.elevatorPitch).replace(/^在這裡可以學到/, '我在學');
}

function computeQuizRecommendation(selectedIndices = []) {
  const scores = {};
  BWY_ZONES.forEach((z) => {
    scores[z.id] = 0;
  });

  selectedIndices.forEach((optIdx, qIdx) => {
    const q = BWY_QUIZ_QUESTIONS[qIdx];
    if (!q || !q.options[optIdx]) return;
    const weights = q.options[optIdx].weights || {};
    Object.entries(weights).forEach(([zoneId, w]) => {
      scores[zoneId] = (scores[zoneId] || 0) + w;
    });
  });

  const sorted = [...BWY_ZONES].sort((a, b) => (scores[b.id] || 0) - (scores[a.id] || 0));
  const topZone = sorted[0] || BWY_ZONES[0];
  const runnerUp = sorted[1] || BWY_ZONES[1];

  return {
    topZone,
    runnerUp,
    shareText: `我在【清大福青社 3D 學習樂園】測出最適合我的起點是「${topZone.name}」！${getBwyCopyPitch(topZone)}`
  };
}

  global.BWY_DATA = {
    BWY_META,
    BWY_CATEGORIES,
    BWY_CENTRAL_HUB,
    BWY_ZONES,
    BWY_TREASURES,
    BWY_QUIZ_QUESTIONS,
    BWY_GLOBAL_CLUBS,
    BWY_SKY_ISLAND_LINK,
    getBwyLiveStatus,
    filterBwyZones,
    doesBwyTargetMatchQuery,
    getBwyCopyPitch,
    computeQuizRecommendation
  };
})(window);
