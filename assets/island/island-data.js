(function (global) {
  'use strict';

  const BWY_META = {
  "title": "清大福青社｜你在福青社都學什麼？",
  "subtitle": "3D 溫暖玩具主題遊樂園 · 探索多元學習主軸與社課日常",
  "slogan": "成為帶給世界溫暖與希望的人",
  "englishSlogan": "Become Someone Who Brings Warmth and Hope to the World",
  "clubTime": "每週三 18:30 溫馨共餐 · 19:00–20:30 社課",
  "clubLocation": "國立清華大學 蒙民偉樓（活中 207 / 水木展演廳）",
  "academyInfo": "新竹福青學堂：每週六上課｜新竹市忠孝路 45 號 2 樓",
  "globalStats": {
    "foundedYear": 1998,
    "overseasYear": 2008,
    "globalCampuses": 53,
    "pillarsCount": 8,
    "semestersArchived": 5
  },
  "fourVisions": [
    {
      "id": "vision-nature",
      "title": "創造生生不息的自然環境",
      "desc": "從蔬食、淨塑、水苔球手作到海岸種樹，用日常小行動療癒地球。"
    },
    {
      "id": "vision-friends",
      "title": "成就誠信互助的道義之交",
      "desc": "在蹭飯團與社課共餐中，遇見沒有利害關係、彼此扶持的真摯善友。"
    },
    {
      "id": "vision-mind",
      "title": "體驗永恆不壞的心靈之樂",
      "desc": "透過觀功念恩（OMAK）、SEE-L 情緒覺察與讚頌樂音，找回內心平靜。"
    },
    {
      "id": "vision-career",
      "title": "成辦造福大眾的智慧事業",
      "desc": "參與大專營、名人職涯講座與校園感恩服務，確立利他的人生志向。"
    }
  ],
  "heroSubtitle": "每週三一起學習成為帶給世界溫暖與希望的人 · 18:30 共餐 · 19:00 社課，可私訊小編確認近期社課"
};

  const BWY_CATEGORIES = [
  {
    "id": "all",
    "label": "全部園區 (10)",
    "shortLabel": "全部",
    "color": "#E26345"
  },
  {
    "id": "sustainability",
    "label": "蔬食與環境永續 (3)",
    "shortLabel": "環境蔬食",
    "color": "#68B645"
  },
  {
    "id": "companionship",
    "label": "善友陪伴與共餐 (1)",
    "shortLabel": "蹭飯共餐",
    "color": "#D94E34"
  },
  {
    "id": "mindfulness",
    "label": "情緒覺察與讚頌 (2)",
    "shortLabel": "心靈情緒",
    "color": "#5AA4D6"
  },
  {
    "id": "gratitude",
    "label": "觀功念恩與卡傳 (1)",
    "shortLabel": "感恩卡傳",
    "color": "#E87A90"
  },
  {
    "id": "growth",
    "label": "生命營隊與職涯 (1)",
    "shortLabel": "營隊領航",
    "color": "#F59E0B"
  },
  {
    "id": "network",
    "label": "全球碼頭與天空之島 (2)",
    "shortLabel": "跨校連動",
    "color": "#2B8A9E"
  }
];

  const BWY_CENTRAL_HUB = {
  "id": "hub-balloon",
  "code": "HUB",
  "name": "福青希望熱氣球主廣場",
  "shortName": "希望熱氣球",
  "subtitle": "熱氣球主廣場 · 社課故事起點",
  "category": "core",
  "categoryLabel": "核心地標 · 第 59 屆大專營主視覺",
  "metaphor": "五色方格拼布熱氣球 × 藤編吊籃與五位揮手福青夥伴",
  "position": {
    "x": 0,
    "y": 0,
    "z": 0
  },
  "cameraOffset": {
    "x": 0,
    "y": 14,
    "z": 24
  },
  "lookAtOffset": {
    "x": 0,
    "y": 6.5,
    "z": 0
  },
  "color": "#E26345",
  "accentColor": "#F5C73B",
  "palette": [
    "#E26345",
    "#F5C73B",
    "#5AA4D6",
    "#95CD4F",
    "#F8F0D8"
  ],
  "elevatorPitch": "在這裡可以學到照顧自己的心、對身邊的人說謝謝，也用日常選擇愛護地球。每週三晚上，我們一起吃飯、上社課，從共餐、感恩卡、蔬食到淨灘，把這些事一件一件練習起來。",
  "courses": []
};

  const BWY_ZONES = [
  {
    "id": "zone-veggie-diner",
    "code": "Z01",
    "name": "西式蔬食快餐館",
    "shortName": "蔬食快餐館",
    "subtitle": "蔬食月 × 料理 DIY × 植感生活展",
    "category": "sustainability",
    "categoryLabel": "飲食永續 · 蔬食推廣",
    "metaphor": "美式復古蔬食漢堡薯條快餐店與戶外紅傘座席",
    "position": {
      "x": 13.5,
      "y": 0,
      "z": 22.2
    },
    "cameraOffset": {
      "x": 21.5,
      "y": 9.5,
      "z": 31.2
    },
    "lookAtOffset": {
      "x": 13.5,
      "y": 2.2,
      "z": 22.2
    },
    "color": "#E26345",
    "accentColor": "#F5C73B",
    "activeMonths": [
      10,
      11
    ],
    "elevatorPitch": "在這裡可以學到怎麼吃得好吃，也吃得對地球友善。我們辦蔬食擺攤與靜態展、看蔬食電影，也親手做映心凍和夏日優格杯，從一餐開始認識低碳生活。",
    "courses": []
  },
  {
    "id": "zone-chinese-feast",
    "code": "Z02",
    "name": "中式團圓飯館",
    "shortName": "蹭飯團飯館",
    "subtitle": "週二週三蹭飯團 × 期末關懷饗宴",
    "category": "companionship",
    "categoryLabel": "善友陪伴 · 家的溫暖",
    "metaphor": "高掛紅燈籠、木格花窗與圓桌蒸籠的中式團圓餐館",
    "position": {
      "x": 14.5,
      "y": 0,
      "z": 10.5
    },
    "cameraOffset": {
      "x": 22.5,
      "y": 9.5,
      "z": 19.5
    },
    "lookAtOffset": {
      "x": 14.5,
      "y": 2.2,
      "z": 10.5
    },
    "color": "#D94E34",
    "accentColor": "#F4B942",
    "activeMonths": [
      2,
      6,
      8,
      9,
      12
    ],
    "elevatorPitch": "在這裡可以學到怎麼陪伴人，也讓自己被陪伴。每週三 18:30 社課前，我們一起吃家常蔬食、聊天，期末還有多道豐盛餐點的期末關懷；離家求學的人，在這裡有家的感覺。",
    "courses": []
  },
  {
    "id": "zone-beach-cleanup",
    "code": "Z03",
    "name": "陽光淨灘海灣",
    "shortName": "陽光淨灘灣",
    "subtitle": "南寮跨校淨灘 × 無痕減塑行動",
    "category": "sustainability",
    "categoryLabel": "海洋護生 · 減塑行動",
    "metaphor": "蔚藍漸層海浪、金色沙灘、微笑綠蠵龜與淨灘竹簍海灣",
    "position": {
      "x": 18,
      "y": 0,
      "z": -1.5
    },
    "cameraOffset": {
      "x": 26.5,
      "y": 9.5,
      "z": 6.5
    },
    "lookAtOffset": {
      "x": 18,
      "y": 1.8,
      "z": -1.5
    },
    "color": "#3B9AB2",
    "accentColor": "#F2D16B",
    "activeMonths": [
      4,
      5,
      9
    ],
    "elevatorPitch": "在這裡可以學到把環保從想法變成行動。我們揪團去新竹南寮漁港淨灘，親手撿起海廢、做分類，也練習減塑和無痕生活，守護海洋生態。",
    "courses": []
  },
  {
    "id": "zone-botanical-garden",
    "code": "Z04",
    "name": "綠意微縮植物園",
    "shortName": "微縮植物園",
    "subtitle": "種樹護地球 × 水苔球 × 綠保標章",
    "category": "sustainability",
    "categoryLabel": "大地復育 · 綠手指手作",
    "metaphor": "圓頂玻璃溫室、海岸防風林樹苗與懸掛水苔球花園",
    "position": {
      "x": 11.5,
      "y": 0,
      "z": -15
    },
    "cameraOffset": {
      "x": 19.5,
      "y": 9.5,
      "z": -22.5
    },
    "lookAtOffset": {
      "x": 11.5,
      "y": 2.2,
      "z": -15
    },
    "color": "#68B645",
    "accentColor": "#A8E063",
    "activeMonths": [
      3,
      9,
      10
    ],
    "elevatorPitch": "在這裡可以學到照顧植物，也認識食物背後的土地。我們手作水苔球、到海邊種樹，也學著看懂有機驗證與綠色保育標章，知道自己的選擇支持了什麼。",
    "courses": []
  },
  {
    "id": "zone-emotion-weather",
    "code": "Z05",
    "name": "情緒氣象觀測屋",
    "shortName": "情緒氣象屋",
    "subtitle": "情緒覺察練習 × 忍者食堂",
    "category": "mindfulness",
    "categoryLabel": "情緒覺察 · 壓力調節",
    "metaphor": "晴雨太陽風向儀木屋與日式「忍者食堂」屋台",
    "position": {
      "x": 0,
      "y": 0,
      "z": -17.5
    },
    "cameraOffset": {
      "x": 0,
      "y": 9.5,
      "z": -26.5
    },
    "lookAtOffset": {
      "x": 0,
      "y": 2.2,
      "z": -17.5
    },
    "color": "#5AA4D6",
    "accentColor": "#FF9F43",
    "activeMonths": [
      3,
      10
    ],
    "elevatorPitch": "在這裡可以學到先看懂自己的情緒，再決定怎麼回應。社課用遊戲和練習陪我們辨認情緒、按下暫停鍵，實驗和報告壓得喘不過氣時，也知道怎麼安頓自己。",
    "courses": []
  },
  {
    "id": "zone-gratitude-post",
    "code": "Z06",
    "name": "感恩卡傳郵局",
    "shortName": "感恩卡傳郵局",
    "subtitle": "教師母親節寄卡 × 果凍蠟手作",
    "category": "gratitude",
    "categoryLabel": "觀功念恩 · 卡片傳恩情",
    "metaphor": "復古暖綠郵局亭、紅綠雙郵筒、飛翔翅膀明信片與手作工坊",
    "position": {
      "x": -11.5,
      "y": 0,
      "z": -15
    },
    "cameraOffset": {
      "x": -19.5,
      "y": 9.5,
      "z": -22.5
    },
    "lookAtOffset": {
      "x": -11.5,
      "y": 2,
      "z": -15
    },
    "color": "#E87A90",
    "accentColor": "#52A675",
    "activeMonths": [
      4,
      5,
      9
    ],
    "elevatorPitch": "在這裡可以學到把感謝說出口、寫下來。每年教師節和母親節，我們在校園搭起免費卡片攤位、幫忙代寄，也做果凍蠟燭手作，把心底的謝謝送到重要的人手上。",
    "courses": []
  },
  {
    "id": "zone-chant-stage",
    "code": "Z07",
    "name": "天空之旅露天音樂台",
    "shortName": "讚頌音樂台",
    "subtitle": "讚頌團 GCM × MIT 攝影 × Podcast",
    "category": "mindfulness",
    "categoryLabel": "藝術淨化 · 發現美好",
    "metaphor": "金色音符拱門、木吉他與爵士架子鼓舞台、星光草地劇場",
    "position": {
      "x": -18,
      "y": 0,
      "z": -1.5
    },
    "cameraOffset": {
      "x": -26.5,
      "y": 9.5,
      "z": 6.5
    },
    "lookAtOffset": {
      "x": -18,
      "y": 2.2,
      "z": -1.5
    },
    "color": "#8B73B4",
    "accentColor": "#F5C73B",
    "activeMonths": [
      5,
      7,
      12
    ],
    "elevatorPitch": "在這裡可以學到用音樂和影像記錄校園裡的美好。我們有合唱與樂團演出、結合蔬食與音樂故事的 Live Podcast，也有攝影團隊記錄活動，都是同一件事的不同形式。",
    "courses": []
  },
  {
    "id": "zone-growth-wheel",
    "code": "Z08",
    "name": "生命領航摩天輪與成長車站",
    "shortName": "領航摩天輪",
    "subtitle": "大專營 × 職涯講座 × 期中歐趴補給",
    "category": "growth",
    "categoryLabel": "立志利他 · 職涯與營隊",
    "metaphor": "八色玩具摩天輪、希望蒸汽火車站與 All Pass 糖得來速亭",
    "position": {
      "x": -14.5,
      "y": 0,
      "z": 10.5
    },
    "cameraOffset": {
      "x": -22.5,
      "y": 10.5,
      "z": 19.5
    },
    "lookAtOffset": {
      "x": -14.5,
      "y": 3.5,
      "z": 10.5
    },
    "color": "#F59E0B",
    "accentColor": "#3B82F6",
    "activeMonths": [
      1,
      3,
      4,
      7,
      8,
      10,
      12
    ],
    "elevatorPitch": "在這裡可以學到思考人生方向與職涯選擇。社團辦四天三夜的生命成長營和職涯講座，請科技業前輩來對談；考試週也有學長姐的關懷補給，陪你撐過最忙的時候。",
    "courses": []
  },
  {
    "id": "zone-yacht-marina",
    "code": "Z09",
    "name": "全球福青揚帆遊艇碼頭",
    "shortName": "全球遊艇碼頭",
    "subtitle": "全台 7 區 × 北美 3 區 · 61 校連線",
    "category": "network",
    "categoryLabel": "全球聯動 · 跨校福青網路",
    "metaphor": "紅白條紋海港燈塔、木棧遊艇碼頭、揚帆雙遊艇與全球航線羅盤",
    "position": {
      "x": -13.5,
      "y": 0,
      "z": 22.2
    },
    "cameraOffset": {
      "x": -21.5,
      "y": 9.5,
      "z": 31.5
    },
    "lookAtOffset": {
      "x": -13.5,
      "y": 1.8,
      "z": 22.2
    },
    "color": "#2B8A9E",
    "accentColor": "#F5C73B",
    "activeMonths": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12
    ],
    "isGlobalMarina": true,
    "elevatorPitch": "在這裡可以學到和不同學校的人一起做事、互相支持。清大和竹區其他學校會聯合辦活動，全台與海外也有許多校園據點；出國交換或跨校交流時，都能找到一起學習的夥伴。",
    "courses": []
  },
  {
    "id": "zone-sky-veggie-portal",
    "code": "Z10",
    "name": "天空之城・蔬食浮島飛空艇驛站",
    "shortName": "天空蔬食驛站",
    "subtitle": "清大蔬食地圖連動 · 清鏡門與胖達",
    "category": "network",
    "categoryLabel": "跨島連動 · 天空之城蔬食地圖",
    "metaphor": "微縮天空之城浮島、清大公共藝術「清鏡門」（1/3 北京清華校門與玻璃鏡）、青花菜熱氣球與清大 75 秒讀秒紅綠燈",
    "position": {
      "x": 0,
      "y": 0,
      "z": 17.5
    },
    "cameraOffset": {
      "x": 0,
      "y": 10.5,
      "z": 27.5
    },
    "lookAtOffset": {
      "x": 0,
      "y": 3.2,
      "z": 17.5
    },
    "color": "#4A8584",
    "accentColor": "#EA7A2E",
    "activeMonths": [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      9,
      10,
      11,
      12
    ],
    "isSkyIslandPortal": true,
    "elevatorPitch": "在這裡可以學到找好吃的蔬食，也把發現分享給更多人。我們整理清交周邊的蔬食餐廳、維護線上蔬食地圖，從這座驛站就能連到完整的校外蔬食地圖。",
    "courses": []
  }
];

  const BWY_TREASURES = [
  {
    "id": "egg-01",
    "name": "五色希望小熱氣球",
    "zoneId": "hub-balloon",
    "zoneName": "福青希望熱氣球主廣場",
    "hint": "仰望中央主廣場左上方天空，尋找伴隨主氣球冉冉升起的黃白格紋迷你熱氣球。",
    "meaning": "象徵「即便只有螢火微光，也要捧出來溫暖世界」的初心。",
    "position": {
      "x": -6.2,
      "y": 10,
      "z": 2.2
    }
  },
  {
    "id": "egg-02",
    "name": "蒙民偉樓 315 福青社窩 社課歡迎立牌",
    "zoneId": "hub-balloon",
    "zoneName": "福青希望熱氣球主廣場",
    "hint": "點擊熱氣球廣場正前方迎賓拱門旁的木質歡迎立牌。",
    "meaning": "每週三 18:30 先吃飯、19:00 社課，隨時為你留一個位子！",
    "position": {
      "x": 2.8,
      "y": 1,
      "z": 5.2
    }
  },
  {
    "id": "egg-03",
    "name": "特蔬任務巨無霸未來漢堡",
    "zoneId": "zone-veggie-diner",
    "zoneName": "西式蔬食快餐館",
    "hint": "點擊佇立在東南角西式快餐館屋頂上的金黃芝麻蔬食大漢堡。",
    "meaning": "少肉多蔬食，生產植物性飲食可省下 90% 水資源！",
    "position": {
      "x": 12.65,
      "y": 3.45,
      "z": 21.9
    }
  },
  {
    "id": "egg-04",
    "name": "晶透茶香「映心凍」",
    "zoneId": "zone-veggie-diner",
    "zoneName": "西式蔬食快餐館",
    "hint": "點擊快餐館戶外紅傘野餐桌上的晶透茶凍甜點杯。",
    "meaning": "來自大道茶文化協會合辦社課的獨家有機茶點手作記憶。",
    "position": {
      "x": 15.9,
      "y": 1.15,
      "z": 24.1
    }
  },
  {
    "id": "egg-05",
    "name": "老師手作窯烤麵包與燉麵鍋",
    "zoneId": "zone-chinese-feast",
    "zoneName": "中式團圓飯館",
    "hint": "點擊中式團圓飯館前庭大圓桌中央的竹蒸籠與燉麵鍋。",
    "meaning": "匯聚輔導老師群手作窯烤麵包、牛番茄燉麵與芋頭西米露的期末饗宴。",
    "position": {
      "x": 14.55,
      "y": 1.25,
      "z": 12.8
    }
  },
  {
    "id": "egg-06",
    "name": "微笑綠蠵龜母子",
    "zoneId": "zone-beach-cleanup",
    "zoneName": "陽光淨灘海灣",
    "hint": "點擊正東方陽光淨灘海灣淺水沙灘邊的綠蠵龜母子。",
    "meaning": "感謝清大同學在南寮漁港淨灘並成為「不塑之客」，讓海龜安心回家。",
    "position": {
      "x": 19.8,
      "y": 0.6,
      "z": -0.15
    }
  },
  {
    "id": "egg-07",
    "name": "苔苔不絕心意水苔球",
    "zoneId": "zone-botanical-garden",
    "zoneName": "綠意微縮植物園",
    "hint": "點擊東北角玻璃溫室旁木架上圓滾滾的水苔球盆栽。",
    "meaning": "親手揉製的綠意禮物，代表對師長的感謝與對土地的溫柔。",
    "position": {
      "x": 13.6,
      "y": 1.85,
      "z": -13.6
    }
  },
  {
    "id": "egg-08",
    "name": "公共藝術「清鏡門」（1/3 北京清華二校門）",
    "zoneId": "zone-sky-veggie-portal",
    "zoneName": "天空之城蔬食浮島連動門",
    "hint": "仰望並點擊正南方漂浮天空之城蔬食浮島上鑲嵌青綠鏡牆的白色「清鏡門」。",
    "meaning": "清大校園著名公共藝術「清鏡門」映照雙校情誼，也邀請我們像照鏡子般看見善念與成長。",
    "position": {
      "x": 0.35,
      "y": 5.2,
      "z": 17.88
    }
  },
  {
    "id": "egg-09",
    "name": "忍者食堂「情緒辨辨丸」",
    "zoneId": "zone-emotion-weather",
    "zoneName": "情緒氣象觀測屋",
    "hint": "點擊正北方情緒氣象觀測屋旁屋台上的日式三色糰子串。",
    "meaning": "SEE-L 情緒忍術奧義：先為身體按下暫停鍵，看見並溫柔接納自己的情緒。",
    "position": {
      "x": 1.85,
      "y": 2.8,
      "z": -16.1
    }
  },
  {
    "id": "egg-10",
    "name": "飛翔翅膀感恩明信片",
    "zoneId": "zone-gratitude-post",
    "zoneName": "感恩卡傳郵局",
    "hint": "點擊西北角感恩卡傳郵局屋頂上插著潔白翅膀的巨型明信片。",
    "meaning": "免費卡片、免費寄送！自 2002 年起把清大學子的感謝寄往全球。",
    "position": {
      "x": -11.5,
      "y": 4.2,
      "z": -15.2
    }
  },
  {
    "id": "egg-11",
    "name": "天空之旅黃金木吉他",
    "zoneId": "zone-chant-stage",
    "zoneName": "天空之旅露天音樂台",
    "hint": "點擊正西方露天音樂台音符拱門右側的巨型溫暖木吉他。",
    "meaning": "用美好的心歌唱美好的心，乘著讚頌的翅膀飛向幸福。",
    "position": {
      "x": -16.8,
      "y": 2.2,
      "z": -1.6
    }
  },
  {
    "id": "egg-12",
    "name": "期中歐趴「All Pass 糖」能量包",
    "zoneId": "zone-growth-wheel",
    "zoneName": "生命領航摩天輪與成長車站",
    "hint": "點擊西南角摩天輪車站旁「關懷得來速」藍金小亭前方的歐趴糖能量禮袋。",
    "meaning": "期中期末考馬拉松最暖心的補給，祝你關關輕鬆過、懷抱高分歸！",
    "position": {
      "x": -11.7,
      "y": 1.35,
      "z": 12.2
    }
  }
];

  const BWY_QUIZ_QUESTIONS = [
  {
    "id": "q1",
    "question": "1. 週三晚上 18:30 剛下課，走進清大蒙民偉樓，你現在最渴望什麼？",
    "options": [
      {
        "label": "A. 來一碗熱騰騰的家常飯菜，跟朋友邊吃邊聊今天發生的事",
        "weights": {
          "zone-chinese-feast": 3,
          "zone-veggie-diner": 2
        }
      },
      {
        "label": "B. 報告跟考試快把我淹沒了，想找個角落讓大腦按下「暫停鍵」喘口氣",
        "weights": {
          "zone-emotion-weather": 3,
          "zone-chant-stage": 2
        }
      },
      {
        "label": "C. 想動手做點療癒小物（像是水苔球、果凍蠟燭或甜點 DIY）",
        "weights": {
          "zone-botanical-garden": 3,
          "zone-gratitude-post": 2,
          "zone-veggie-diner": 1
        }
      },
      {
        "label": "D. 想聽科技業學長姐分享職涯方向，或認識跨校熱血夥伴",
        "weights": {
          "zone-growth-wheel": 3,
          "zone-beach-cleanup": 2
        }
      }
    ]
  },
  {
    "id": "q2",
    "question": "2. 如果週末有一整天自由時間，哪種活動最吸引你？",
    "options": [
      {
        "label": "A. 去南寮漁港看海、吹海風，順便跟大家一起淨灘守護海龜",
        "weights": {
          "zone-beach-cleanup": 3,
          "zone-botanical-garden": 2
        }
      },
      {
        "label": "B. 探索新竹好吃的隱藏版蔬食漢堡、甜點或逛無痕市集",
        "weights": {
          "zone-veggie-diner": 3,
          "zone-chinese-feast": 2
        }
      },
      {
        "label": "C. 聽一場溫暖的現場音樂會或 Live Podcast 故事分享",
        "weights": {
          "zone-chant-stage": 3,
          "zone-emotion-weather": 1
        }
      },
      {
        "label": "D. 去苗栗熊月山莊兩天一夜看螢火蟲，或參加大型成長營隊",
        "weights": {
          "zone-growth-wheel": 3,
          "zone-chinese-feast": 1
        }
      }
    ]
  },
  {
    "id": "q3",
    "question": "3. 當朋友問起「你在大學社團最想收穫什麼能力？」，你的答案是？",
    "options": [
      {
        "label": "A. 高 EQ 的情緒覺察力：面對壓力與衝突時能溫柔穩定自己",
        "weights": {
          "zone-emotion-weather": 3,
          "zone-gratitude-post": 1
        }
      },
      {
        "label": "B. 說謝謝的勇氣：學會發現別人的好（觀功念恩），把感謝寫進卡片裡",
        "weights": {
          "zone-gratitude-post": 3,
          "zone-chinese-feast": 2
        }
      },
      {
        "label": "C. 永續行動與策展力：親手企劃蔬食擺攤、綠化植栽與環保倡議",
        "weights": {
          "zone-veggie-diner": 2,
          "zone-botanical-garden": 3,
          "zone-beach-cleanup": 2
        }
      },
      {
        "label": "D. 領導力與生命格局：學會寫企劃書、帶團隊，確立未來職涯志向",
        "weights": {
          "zone-growth-wheel": 3,
          "zone-chant-stage": 2
        }
      }
    ]
  }
];

  function parseBwyAlbumCsv(csvText) {
    const src = String(csvText || '').replace(/^\uFEFF/, '');
    const rows = [];
    let row = [];
    let field = '';
    let inQuotes = false;

    for (let i = 0; i < src.length; i++) {
      const ch = src[i];
      if (inQuotes) {
        if (ch === '"') {
          if (src[i + 1] === '"') {
            field += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          field += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field);
        field = '';
      } else if (ch === '\r' || ch === '\n') {
        if (ch === '\r' && src[i + 1] === '\n') i++;
        row.push(field);
        field = '';
        if (row.some((cell) => cell !== '')) rows.push(row);
        row = [];
      } else {
        field += ch;
      }
    }
    if (field !== '' || row.length > 0) {
      row.push(field);
      if (row.some((cell) => cell !== '')) rows.push(row);
    }
    if (rows.length < 2) return [];

    const header = rows[0].map((h) => h.trim());
    const col = (name) => header.indexOf(name);
    const iZone = col('zone');
    const iSem = col('semester');
    const iDate = col('date');
    const iPlace = col('place');
    const iTitle = col('title');
    const iSummary = col('summary');
    const iAlbum = col('albumUrl');
    const iLabel = col('linkLabel');

    return rows.slice(1).map((r) => {
      const course = {
        semester: r[iSem] || '',
        date: r[iDate] || '',
        title: r[iTitle] || '',
        place: r[iPlace] || '',
        summary: r[iSummary] || ''
      };
      if (iAlbum >= 0 && r[iAlbum]) course.albumUrl = r[iAlbum];
      if (iLabel >= 0 && r[iLabel]) course.linkLabel = r[iLabel];
      return { zone: (r[iZone] || '').trim(), course };
    });
  }

  function getBwyLiveStatus(now = new Date()) {
    const day = now.getDay();
    const hour = now.getHours();
    const minute = now.getMinutes();
    const month = now.getMonth() + 1;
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

  const allTargetsById = new Map();
  const allTargetsByCode = new Map();
  [BWY_CENTRAL_HUB, ...BWY_ZONES].forEach((t) => {
    allTargetsById.set(t.id, t);
    allTargetsByCode.set(t.code, t);
  });

  const api = {
    BWY_META,
    BWY_CATEGORIES,
    BWY_CENTRAL_HUB,
    BWY_ZONES,
    BWY_TREASURES,
    BWY_QUIZ_QUESTIONS,
    BWY_GLOBAL_CLUBS: null,
    BWY_SKY_ISLAND_LINK: null,
    detailLoaded: false,
    albumsLoaded: false,
    parseBwyAlbumCsv,
    applyDetailPayload(payload) {
      if (!payload || typeof payload !== 'object') return;
      if (payload.zones) {
        Object.keys(payload.zones).forEach((id) => {
          const target = allTargetsById.get(id);
          if (target) Object.assign(target, payload.zones[id]);
        });
      }
      if (payload.globalClubs) api.BWY_GLOBAL_CLUBS = payload.globalClubs;
      if (payload.skyIslandLink) api.BWY_SKY_ISLAND_LINK = payload.skyIslandLink;
      api.detailLoaded = true;
    },
    applyAlbumCsv(csvText) {
      const entries = parseBwyAlbumCsv(csvText);
      const buckets = new Map();
      allTargetsByCode.forEach((_, code) => buckets.set(code, []));
      entries.forEach(({ zone, course }) => {
        if (!buckets.has(zone)) return;
        buckets.get(zone).push(course);
      });
      buckets.forEach((list, code) => {
        const target = allTargetsByCode.get(code);
        if (target) target.courses = list;
      });
      api.albumsLoaded = true;
      return entries.length;
    },
    getBwyLiveStatus,
    filterBwyZones,
    doesBwyTargetMatchQuery,
    getBwyCopyPitch,
    computeQuizRecommendation
  };

  global.BWY_DATA = api;
  if (global.__BWY_DETAIL_PAYLOAD__) {
    api.applyDetailPayload(global.__BWY_DETAIL_PAYLOAD__);
  }
})(window);
