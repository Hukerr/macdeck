"use strict";

const _mapsPro = (() => {
  const MIN_ZOOM = 3;
  const MAX_ZOOM = 17;
  const MAX_LAT = 85.05112878;
  const EARTH_RADIUS_M = 6371000;
  const DEFAULT_CENTER = { lat: 39.9163, lon: 116.3972, zoom: 12.2 };

  const CATEGORY_META = {
    landmark: { label: "城市地标", color: "#ff3b30", glyph: "flag" },
    park: { label: "自然公园", color: "#30b856", glyph: "trees" },
    tech: { label: "科技园区", color: "#007aff", glyph: "globe" },
    culture: { label: "文化街区", color: "#af52de", glyph: "book-open" },
    shopping: { label: "都市商圈", color: "#ff9500", glyph: "shopping-bag" },
    live: { label: "在线检索", color: "#5856d6", glyph: "pin" }
  };

  const STYLE_META = {
    explore: {
      name: "探索",
      ocean: "#a8d5f7",
      oceanDeep: "#97cbf2",
      coast: "#83bce8",
      land: "#f4f1e8",
      landBlock: "#ece8dc",
      building: "#e3ded0",
      buildingStroke: "#d4cebe",
      park: "#cce7ba",
      parkStroke: "#b3d79e",
      water: "#a1d2f7",
      waterStroke: "#80bae6",
      minorCasing: "#ddd7c9",
      minorFill: "#ffffff",
      secondaryCasing: "#e1d3ae",
      secondaryFill: "#fef5dc",
      arterialCasing: "#deaa46",
      arterialFill: "#fdd478",
      highwayCasing: "#d18722",
      highwayFill: "#f8b84e",
      highwayCenter: "rgba(255,255,255,0.55)",
      label: "#262b35",
      labelSub: "#525b6a",
      labelHalo: "rgba(255,255,255,0.92)",
      waterLabel: "#2d6fa8",
      parkLabel: "#326e3a",
      grid: "rgba(90,115,148,0.11)",
      routeGlow: "rgba(0,122,255,0.26)",
      routeCasing: "#004ea8",
      routeFill: "#0a84ff",
      routeInner: "#72ccff"
    },
    driving: {
      name: "驾车",
      ocean: "#b8cde0",
      oceanDeep: "#a6bfd6",
      coast: "#91aec9",
      land: "#edf0f4",
      landBlock: "#e3e7ee",
      building: "#d8dde7",
      buildingStroke: "#c7cedb",
      park: "#cfe1d0",
      parkStroke: "#b5ccb7",
      water: "#b2c8dc",
      waterStroke: "#93afc9",
      minorCasing: "#ced5df",
      minorFill: "#f8fafc",
      secondaryCasing: "#d7a533",
      secondaryFill: "#fde68a",
      arterialCasing: "#c25d11",
      arterialFill: "#fb923c",
      highwayCasing: "#9a3412",
      highwayFill: "#f97316",
      highwayCenter: "rgba(255,255,255,0.72)",
      label: "#161d29",
      labelSub: "#475569",
      labelHalo: "rgba(255,255,255,0.95)",
      waterLabel: "#3b658c",
      parkLabel: "#35643c",
      grid: "rgba(71,85,105,0.1)",
      routeGlow: "rgba(10,132,255,0.34)",
      routeCasing: "#003b88",
      routeFill: "#007aff",
      routeInner: "#93d5ff"
    },
    satellite: {
      name: "深色卫星",
      ocean: "#071324",
      oceanDeep: "#040c18",
      coast: "#143459",
      land: "#121d2b",
      landBlock: "#172436",
      building: "#1e2f45",
      buildingStroke: "#2b425e",
      park: "#132e26",
      parkStroke: "#1e473a",
      water: "#0a1e38",
      waterStroke: "#163c66",
      minorCasing: "#0d1724",
      minorFill: "#243b55",
      secondaryCasing: "#102740",
      secondaryFill: "#2d5d8c",
      arterialCasing: "#0c3c5e",
      arterialFill: "#38bdf8",
      highwayCasing: "#083344",
      highwayFill: "#22d3ee",
      highwayCenter: "rgba(224,242,254,0.62)",
      label: "#f1f5f9",
      labelSub: "#94a3b8",
      labelHalo: "rgba(7,14,26,0.92)",
      waterLabel: "#60a5fa",
      parkLabel: "#4ade80",
      grid: "rgba(56,189,248,0.1)",
      routeGlow: "rgba(56,189,248,0.34)",
      routeCasing: "#0369a1",
      routeFill: "#38bdf8",
      routeInner: "#e0f2fe"
    }
  };

  // 24 Curated Iconic Landmarks across 10 cities (北京、上海、深圳、杭州、成都、香港、东京、旧金山、伦敦、纽约)
  const LANDMARKS = [
    {
      id: "bj-palace", name: "故宫博物院", city: "北京", cityKey: "beijing", country: "中国",
      category: "landmark", lat: 39.9163, lon: 116.3972, zoom: 14.2,
      address: "北京市东城区景山前街4号",
      desc: "明清两代皇家宫殿建筑群，世界文化遗产与北京中轴线核心。",
      aliases: "gugong forbidden city palace museum beijing bj"
    },
    {
      id: "bj-tiananmen", name: "天安门广场", city: "北京", cityKey: "beijing", country: "中国",
      category: "landmark", lat: 39.9055, lon: 116.3976, zoom: 14.2,
      address: "北京市东城区东长安街",
      desc: "长安街核心地标广场，北望天安门城楼与故宫端门。",
      aliases: "tiananmen square beijing bj changan"
    },
    {
      id: "bj-birdnest", name: "国家体育场（鸟巢）", city: "北京", cityKey: "beijing", country: "中国",
      category: "landmark", lat: 39.9929, lon: 116.3965, zoom: 14.0,
      address: "北京市朝阳区国家体育场南路1号",
      desc: "北京奥林匹克公园标志性钢结构体育场，毗邻水立方与奥森公园。",
      aliases: "bird nest niaochao national stadium olympic beijing bj"
    },
    {
      id: "bj-summer", name: "颐和园", city: "北京", cityKey: "beijing", country: "中国",
      category: "park", lat: 39.9999, lon: 116.2755, zoom: 13.8,
      address: "北京市海淀区新建宫门路19号",
      desc: "以昆明湖与万寿山为基址的大型皇家山水园林。",
      aliases: "yiheyuan summer palace kunming lake beijing bj"
    },
    {
      id: "sh-bund", name: "外滩", city: "上海", cityKey: "shanghai", country: "中国",
      category: "landmark", lat: 31.2400, lon: 121.4905, zoom: 14.2,
      address: "上海市黄浦区中山东一路",
      desc: "黄浦江西岸万国建筑博览群，隔江遥望陆家嘴天际线。",
      aliases: "waitan the bund shanghai sh huangpu"
    },
    {
      id: "sh-tower", name: "上海中心大厦", city: "上海", cityKey: "shanghai", country: "中国",
      category: "tech", lat: 31.2335, lon: 121.5056, zoom: 14.5,
      address: "上海市浦东新区银城中路501号",
      desc: "陆家嘴金融区 632 米螺旋造型超高层建筑与云端观光厅。",
      aliases: "shanghai tower lujiazui pudong sh"
    },
    {
      id: "sh-xintiandi", name: "新天地", city: "上海", cityKey: "shanghai", country: "中国",
      category: "culture", lat: 31.2194, lon: 121.4748, zoom: 14.5,
      address: "上海市黄浦区太仓路181弄",
      desc: "融合海派石库门历史建筑与现代设计、咖啡文化的漫步街区。",
      aliases: "xintiandi shanghai sh shikumen"
    },
    {
      id: "sz-bay", name: "深圳湾公园", city: "深圳", cityKey: "shenzhen", country: "中国",
      category: "park", lat: 22.5194, lon: 113.9462, zoom: 13.6,
      address: "深圳市南山区滨海大道",
      desc: "绵延 13 公里的滨海骑行与观鸟长廊，远眺香港元朗海岸。",
      aliases: "shenzhen bay park shenzhenwan sz"
    },
    {
      id: "sz-pingan", name: "平安金融中心", city: "深圳", cityKey: "shenzhen", country: "中国",
      category: "tech", lat: 22.5333, lon: 114.0554, zoom: 14.4,
      address: "深圳市福田区益田路5033号",
      desc: "福田 CBD 核心 599 米地标塔楼，设有 Free Sky 云际观光层。",
      aliases: "pingan finance center futian shenzhen sz"
    },
    {
      id: "sz-nanshan", name: "南山科技园", city: "深圳", cityKey: "shenzhen", country: "中国",
      category: "tech", lat: 22.5403, lon: 113.9477, zoom: 14.2,
      address: "深圳市南山区科苑路高新科技园",
      desc: "中国最具活力的硬件与互联网创新集群，毗邻深圳大学与后海。",
      aliases: "nanshan hi-tech park kejiyuan shenzhen sz"
    },
    {
      id: "hz-westlake", name: "杭州西湖（断桥残雪）", city: "杭州", cityKey: "hangzhou", country: "中国",
      category: "park", lat: 30.2591, lon: 120.1512, zoom: 13.8,
      address: "浙江省杭州市西湖区北山街与白堤交汇处",
      desc: "白堤起点与西湖十景之一，串联孤山、苏堤与湖滨景观带。",
      aliases: "west lake xihu duanqiao hangzhou hz"
    },
    {
      id: "hz-xixi", name: "西溪国家湿地公园", city: "杭州", cityKey: "hangzhou", country: "中国",
      category: "park", lat: 30.2683, lon: 120.0642, zoom: 13.5,
      address: "浙江省杭州市西湖区天目山路518号",
      desc: "城市西侧的水网芦苇湿地，以摇橹船水道与生态步道闻名。",
      aliases: "xixi wetland hangzhou hz"
    },
    {
      id: "cd-taikooli", name: "成都太古里", city: "成都", cityKey: "chengdu", country: "中国",
      category: "shopping", lat: 30.6512, lon: 104.0815, zoom: 14.5,
      address: "四川省成都市锦江区中纱帽街8号",
      desc: "围绕千年大慈寺打造的开放式低密度川西风格潮玩街区。",
      aliases: "taikooli chunxi chengdu cd"
    },
    {
      id: "cd-panda", name: "成都大熊猫繁育研究基地", city: "成都", cityKey: "chengdu", country: "中国",
      category: "park", lat: 30.7330, lon: 104.1462, zoom: 13.8,
      address: "四川省成都市成华区熊猫大道1375号",
      desc: "翠竹环绕的大熊猫科研与自然栖息园区，深受全球游客喜爱。",
      aliases: "panda base xiongmao chengdu cd"
    },
    {
      id: "hk-peak", name: "太平山顶", city: "香港", cityKey: "hongkong", country: "中国",
      category: "landmark", lat: 22.2759, lon: 114.1455, zoom: 14.0,
      address: "香港岛山顶道128号凌霄阁",
      desc: "俯瞰中环摩天楼群与维多利亚港全景的经典观景高地。",
      aliases: "victoria peak taiping shanding hong kong hk"
    },
    {
      id: "hk-harbour", name: "维多利亚港（星光大道）", city: "香港", cityKey: "hongkong", country: "中国",
      category: "landmark", lat: 22.2930, lon: 114.1742, zoom: 14.2,
      address: "香港九龙尖沙咀海滨长廊",
      desc: "连接港岛与九龙的世界级深水海港，每晚呈现幻彩咏香江夜景。",
      aliases: "victoria harbour tsim sha tsui hong kong hk"
    },
    {
      id: "tyo-tower", name: "东京塔", city: "东京", cityKey: "tokyo", country: "日本",
      category: "landmark", lat: 35.6586, lon: 139.7454, zoom: 14.2,
      address: "日本东京都港区芝公园4-2-8",
      desc: "332.9 米红白相间的经典广播铁塔，矗立于芝公园绿地之间。",
      aliases: "tokyo tower dongjingta tyo japan"
    },
    {
      id: "tyo-shibuya", name: "涩谷十字路口", city: "东京", cityKey: "tokyo", country: "日本",
      category: "shopping", lat: 35.6595, lon: 139.7004, zoom: 14.6,
      address: "日本东京都涩谷区道玄坂2-2-1",
      desc: "全球最繁忙的行人全向交叉路口，汇聚前沿科技大屏与潮流文化。",
      aliases: "shibuya crossing segu tokyo tyo japan"
    },
    {
      id: "sf-ggb", name: "金门大桥", city: "旧金山", cityKey: "sf", country: "美国",
      category: "landmark", lat: 37.8199, lon: -122.4783, zoom: 13.4,
      address: "Golden Gate Bridge, San Francisco, CA",
      desc: "跨越金门海峡的国际橙色悬索桥，旧金山湾区最具辨识度的建筑。",
      aliases: "golden gate bridge jinmen san francisco sf"
    },
    {
      id: "sf-applepark", name: "Apple Park（库比蒂诺）", city: "旧金山", cityKey: "sf", country: "美国",
      category: "tech", lat: 37.3346, lon: -122.0090, zoom: 14.2,
      address: "One Apple Park Way, Cupertino, CA",
      desc: "硅谷库比蒂诺的环形玻璃飞船总部与访客中心，macOS 诞生地。",
      aliases: "apple park cupertino silicon valley sf jiujinshan"
    },
    {
      id: "ldn-bigben", name: "大本钟与议会大厦", city: "伦敦", cityKey: "london", country: "英国",
      category: "landmark", lat: 51.5007, lon: -0.1246, zoom: 14.4,
      address: "Westminster, London SW1A 0AA",
      desc: "泰晤士河北岸威斯敏斯特宫伊丽莎白塔，伦敦最具代表性的钟楼。",
      aliases: "big ben westminster parliament london ldn uk"
    },
    {
      id: "ldn-bridge", name: "伦敦塔桥", city: "伦敦", cityKey: "london", country: "英国",
      category: "landmark", lat: 51.5055, lon: -0.0754, zoom: 14.4,
      address: "Tower Bridge Rd, London SE1 2UP",
      desc: "横跨泰晤士河的维多利亚时代双塔开启桥，紧邻伦敦塔古堡。",
      aliases: "tower bridge lundun taqiao london ldn uk"
    },
    {
      id: "nyc-centralpark", name: "中央公园", city: "纽约", cityKey: "nyc", country: "美国",
      category: "park", lat: 40.7829, lon: -73.9654, zoom: 13.6,
      address: "Central Park, New York, NY 10024",
      desc: "曼哈顿核心 3.4 平方公里城市绿洲，拥有大草坪与杰奎琳水库。",
      aliases: "central park manhattan new york nyc niuyue"
    },
    {
      id: "nyc-times", name: "时代广场", city: "纽约", cityKey: "nyc", country: "美国",
      category: "shopping", lat: 40.7580, lon: -73.9855, zoom: 14.6,
      address: "Manhattan, New York, NY 10036",
      desc: "百老汇与第七大道交汇处的璀璨十字路口与剧院核心区。",
      aliases: "times square broadway new york nyc niuyue"
    }
  ];

  const LANDMARK_BY_ID = new Map(LANDMARKS.map(p => [p.id, p]));

  const CURATED_CITIES = [
    { key: "beijing", name: "北京", lat: 39.928, lon: 116.391, zoom: 11.8 },
    { key: "shanghai", name: "上海", lat: 31.232, lon: 121.488, zoom: 12.6 },
    { key: "shenzhen", name: "深圳", lat: 22.536, lon: 113.996, zoom: 11.9 },
    { key: "hangzhou", name: "杭州", lat: 30.258, lon: 120.125, zoom: 12.1 },
    { key: "chengdu", name: "成都", lat: 30.672, lon: 104.095, zoom: 11.8 },
    { key: "hongkong", name: "香港", lat: 22.287, lon: 114.165, zoom: 12.8 },
    { key: "tokyo", name: "东京", lat: 35.665, lon: 139.732, zoom: 12.4 },
    { key: "sf", name: "旧金山", lat: 37.765, lon: -122.415, zoom: 11.6 },
    { key: "london", name: "伦敦", lat: 51.505, lon: -0.105, zoom: 12.6 },
    { key: "nyc", name: "纽约", lat: 40.764, lon: -73.978, zoom: 12.4 }
  ];

  const EXTRA_WORLD_CITIES = [
    { name: "广州", lat: 23.129, lon: 113.264 },
    { name: "西安", lat: 34.342, lon: 108.940 },
    { name: "重庆", lat: 29.563, lon: 106.552 },
    { name: "武汉", lat: 30.593, lon: 114.306 },
    { name: "南京", lat: 32.060, lon: 118.797 },
    { name: "台北", lat: 25.033, lon: 121.565 },
    { name: "首尔", lat: 37.567, lon: 126.978 },
    { name: "新加坡", lat: 1.352, lon: 103.820 },
    { name: "巴黎", lat: 48.857, lon: 2.352 },
    { name: "悉尼", lat: -33.869, lon: 151.209 },
    { name: "洛杉矶", lat: 34.052, lon: -118.244 }
  ];

  const CURATED_GUIDES = [
    {
      id: "guide-beijing",
      title: "北京地标",
      subtitle: "中轴古建与现代奥运",
      accent: "linear-gradient(135deg, #d9483b 0%, #f59e0b 100%)",
      glyph: "flag",
      placeIds: ["bj-palace", "bj-tiananmen", "bj-birdnest", "bj-summer"]
    },
    {
      id: "guide-shanghai",
      title: "上海漫步",
      subtitle: "浦江两岸与海派风华",
      accent: "linear-gradient(135deg, #2563eb 0%, #06b6d4 100%)",
      glyph: "compass",
      placeIds: ["sh-bund", "sh-tower", "sh-xintiandi"]
    },
    {
      id: "guide-tech",
      title: "科技圣地",
      subtitle: "从硅谷飞船到创新之都",
      accent: "linear-gradient(135deg, #4f46e5 0%, #9333ea 100%)",
      glyph: "globe",
      placeIds: ["sf-applepark", "sz-nanshan", "sz-pingan", "sh-tower", "tyo-shibuya"]
    }
  ];

  const ROUTE_PRESETS = [
    { from: "bj-palace", to: "bj-birdnest", label: "故宫 → 鸟巢", sub: "北京中轴线" },
    { from: "sh-bund", to: "sh-tower", label: "外滩 → 上海中心", sub: "跨越黄浦江" },
    { from: "sz-bay", to: "sz-pingan", label: "深圳湾 → 平安中心", sub: "滨海大道线" },
    { from: "sf-ggb", to: "sf-applepark", label: "金门大桥 → Apple Park", sub: "湾区硅谷线" }
  ];

  // Simplified realistic world landmass polygons [lat, lon] so low-zoom 3..9 shows a true world map
  const WORLD_LANDMASSES = [
    // Eurasia (generous coastal envelope so major coastal cities sit cleanly on land)
    [
      [36, -9], [43, -9], [48, -5], [51, 2], [54, 9], [58, 10], [63, 6], [70, 20], [70, 42],
      [68, 68], [72, 105], [70, 142], [66, 172], [60, 165], [53, 141], [43, 134], [38, 129],
      [35, 129], [35, 126], [39, 124], [40, 121], [38.5, 118], [37.5, 122.5], [35.5, 120.2],
      [32, 122], [30.5, 122.2], [28, 121.6], [24.5, 118.8], [22.2, 114.6], [21.5, 111],
      [20, 106.5], [15, 109], [10, 106.8], [13.5, 100.5], [2, 103.9], [7, 98.5], [16, 97],
      [22, 91], [21, 87], [15, 80.5], [8, 77.5], [19, 72.5], [24, 67], [25, 57], [29, 48],
      [23, 59], [13, 44], [29, 34.5], [36, 35.5], [37, 27], [40, 26], [38, 22], [44, 15],
      [41, 16], [44, 9], [42, 3], [36, -5]
    ],
    // Great Britain
    [[50.1, -5.6], [51.5, -5.1], [53.4, -4.5], [55.5, -5.5], [58.5, -5.0], [58.6, -3.0], [56.0, -2.5], [53.6, 0.2], [52.6, 1.8], [51.1, 1.5], [50.6, -1.3], [50.1, -5.6]],
    // Ireland
    [[51.5, -9.8], [54.3, -8.5], [55.2, -6.1], [52.2, -6.3], [51.5, -9.8]],
    // Japan (Honshu + Kyushu + Hokkaido simplified)
    [[31.1, 130.5], [33.5, 130.0], [34.5, 132.5], [35.4, 136.5], [37.5, 138.8], [41.3, 140.4], [43.8, 141.5], [44.2, 145.0], [42.0, 143.3], [39.5, 142.1], [35.8, 140.9], [35.1, 139.9], [34.4, 136.9], [33.4, 135.8], [32.7, 132.8], [31.1, 130.5]],
    // Taiwan
    [[21.9, 120.8], [23.5, 120.1], [25.2, 121.6], [24.0, 121.7], [21.9, 120.8]],
    // Hainan
    [[18.2, 109.5], [19.4, 108.6], [20.1, 110.3], [19.0, 110.6], [18.2, 109.5]],
    // Philippines
    [[6.5, 125.5], [12.5, 121.5], [18.4, 121.0], [16.5, 122.4], [10.0, 126.0], [6.5, 125.5]],
    // Borneo / Sumatra / Java
    [[-5.8, 105.5], [5.5, 95.3], [3.5, 99.8], [-3.0, 106.0], [-5.8, 105.5]],
    [[-8.5, 114.4], [-6.2, 105.9], [-6.9, 112.8], [-8.5, 114.4]],
    [[1.0, 109.2], [6.8, 117.2], [1.0, 118.8], [-3.4, 115.6], [-2.5, 110.2], [1.0, 109.2]],
    // Africa
    [[35.8, -5.8], [37.0, 10.2], [31.5, 32.5], [22.0, 37.0], [11.8, 51.2], [-1.0, 41.5], [-15.0, 40.5], [-26.0, 33.0], [-34.6, 20.0], [-28.0, 15.5], [-12.0, 13.5], [4.5, 9.2], [5.2, -4.0], [14.7, -17.5], [27.5, -13.2], [35.8, -5.8]],
    // Madagascar
    [[-25.5, 45.2], [-12.2, 49.3], [-15.5, 50.2], [-25.0, 47.0], [-25.5, 45.2]],
    // North America
    [[15.0, -92.5], [22.8, -106.0], [32.5, -117.3], [37.8, -122.7], [48.5, -124.8], [60.0, -148.0], [66.0, -166.0], [71.0, -156.0], [69.0, -128.0], [66.0, -92.0], [60.0, -64.0], [47.0, -53.0], [44.5, -66.5], [40.5, -74.0], [35.2, -75.5], [25.2, -80.2], [29.5, -83.5], [29.2, -94.8], [21.5, -97.5], [21.4, -87.0], [15.5, -84.0], [9.0, -79.5], [15.0, -92.5]],
    // Greenland
    [[60.0, -44.0], [70.0, -54.0], [81.0, -60.0], [82.0, -24.0], [70.0, -22.0], [60.0, -44.0]],
    // South America
    [[10.5, -75.5], [11.0, -62.0], [1.0, -50.0], [-6.0, -35.0], [-23.0, -43.0], [-35.0, -56.5], [-54.0, -68.0], [-42.0, -74.0], [-18.5, -70.5], [-4.5, -81.2], [8.5, -77.5], [10.5, -75.5]],
    // Australia
    [[-12.0, 130.8], [-11.5, 142.5], [-20.0, 149.0], [-28.0, 153.6], [-37.8, 149.9], [-38.3, 141.0], [-31.8, 131.5], [-34.5, 115.0], [-21.8, 114.1], [-12.0, 130.8]],
    // New Zealand
    [[-34.8, 173.0], [-37.6, 178.4], [-41.5, 175.0], [-46.3, 167.5], [-40.8, 172.5], [-34.8, 173.0]]
  ];

  // Regional rivers visible at mid zoom
  const MACRO_RIVERS = [
    { name: "长江", pts: [[30.5, 104.0], [29.56, 106.55], [30.7, 111.3], [30.59, 114.31], [31.8, 118.2], [32.06, 118.8], [31.9, 120.5], [31.4, 121.8]] },
    { name: "黄河", pts: [[36.0, 103.8], [38.5, 106.3], [40.5, 109.8], [35.5, 110.4], [34.8, 113.7], [36.7, 117.0], [37.7, 119.2]] },
    { name: "珠江", pts: [[23.3, 111.5], [23.13, 113.26], [22.75, 113.62], [22.35, 113.85]] }
  ];

  // Curated City Vector Geography (water bodies, parks, rivers, arterials & highways)
  const CITY_FEATURES = {
    beijing: {
      center: [39.928, 116.391],
      parks: [
        { name: "奥林匹克森林公园", pts: [[40.004, 116.378], [40.025, 116.378], [40.025, 116.409], [40.004, 116.409]] },
        { name: "颐和园", pts: [[39.985, 116.256], [40.008, 116.258], [40.007, 116.286], [39.986, 116.284]] },
        { name: "天坛公园", pts: [[39.876, 116.401], [39.890, 116.401], [39.890, 116.422], [39.876, 116.422]] },
        { name: "景山与北海公园", pts: [[39.921, 116.382], [39.934, 116.382], [39.934, 116.402], [39.921, 116.402]] },
        { name: "朝阳公园", pts: [[39.932, 116.472], [39.951, 116.472], [39.951, 116.494], [39.932, 116.494]] },
        { name: "紫竹院与玉渊潭", pts: [[39.910, 116.312], [39.921, 116.312], [39.921, 116.332], [39.910, 116.332]] }
      ],
      water: [
        { name: "昆明湖", pts: [[39.987, 116.262], [39.998, 116.264], [39.998, 116.280], [39.988, 116.278]] },
        { name: "什刹海 · 北海", pts: [[39.908, 116.383], [39.930, 116.384], [39.941, 116.389], [39.939, 116.394], [39.926, 116.390], [39.908, 116.389]] },
        { name: "奥海", pts: [[40.008, 116.388], [40.015, 116.388], [40.015, 116.399], [40.008, 116.399]] }
      ],
      rivers: [],
      roads: [
        { kind: "arterial", name: "长安街", pts: [[39.906, 116.22], [39.907, 116.34], [39.907, 116.40], [39.908, 116.49], [39.909, 116.58]] },
        { kind: "arterial", name: "北京中轴线", pts: [[39.85, 116.397], [39.905, 116.397], [39.945, 116.397], [40.015, 116.397]] },
        { kind: "highway", name: "二环路", pts: [[39.948, 116.354], [39.948, 116.435], [39.873, 116.435], [39.873, 116.354], [39.948, 116.354]] },
        { kind: "highway", name: "三环路", pts: [[39.968, 116.311], [39.968, 116.462], [39.856, 116.462], [39.856, 116.311], [39.968, 116.311]] },
        { kind: "highway", name: "四环路", pts: [[39.988, 116.274], [39.988, 116.492], [39.835, 116.492], [39.835, 116.274], [39.988, 116.274]] },
        { kind: "highway", name: "首都机场高速", pts: [[39.958, 116.456], [39.992, 116.495], [40.048, 116.565]] },
        { kind: "secondary", name: "平安大街", pts: [[39.933, 116.345], [39.933, 116.445]] },
        { kind: "secondary", name: "北土城路", pts: [[39.977, 116.325], [39.977, 116.450]] }
      ]
    },
    shanghai: {
      center: [31.232, 121.488],
      parks: [
        { name: "世纪公园", pts: [[31.210, 121.545], [31.224, 121.545], [31.224, 121.564], [31.210, 121.564]] },
        { name: "人民公园", pts: [[31.229, 121.468], [31.235, 121.468], [31.235, 121.477], [31.229, 121.477]] },
        { name: "陆家嘴中心绿地", pts: [[31.235, 121.500], [31.241, 121.500], [31.241, 121.507], [31.235, 121.507]] },
        { name: "复兴公园", pts: [[31.215, 121.465], [31.220, 121.465], [31.220, 121.471], [31.215, 121.471]] }
      ],
      water: [
        { name: "黄浦江", pts: [[31.160, 121.460], [31.196, 121.488], [31.220, 121.498], [31.241, 121.494], [31.253, 121.512], [31.280, 121.552], [31.275, 121.560], [31.248, 121.520], [31.239, 121.501], [31.218, 121.504], [31.192, 121.494], [31.158, 121.468]] }
      ],
      rivers: [
        { name: "苏州河", width: 3.5, pts: [[31.238, 121.375], [31.235, 121.425], [31.243, 121.462], [31.244, 121.493]] }
      ],
      roads: [
        { kind: "highway", name: "延安高架路", pts: [[31.202, 121.375], [31.221, 121.438], [31.229, 121.478], [31.233, 121.493]] },
        { kind: "highway", name: "南北高架路", pts: [[31.182, 121.470], [31.228, 121.469], [31.268, 121.462], [31.305, 121.456]] },
        { kind: "highway", name: "内环高架", pts: [[31.255, 121.425], [31.265, 121.515], [31.210, 121.540], [31.190, 121.455], [31.220, 121.418], [31.255, 121.425]] },
        { kind: "arterial", name: "世纪大道", pts: [[31.239, 121.498], [31.228, 121.525], [31.218, 121.548]] },
        { kind: "arterial", name: "中山东一路", pts: [[31.225, 121.497], [31.244, 121.491]] },
        { kind: "secondary", name: "南京路", pts: [[31.227, 121.448], [31.235, 121.474], [31.239, 121.490]] },
        { kind: "secondary", name: "淮海中路", pts: [[31.210, 121.440], [31.221, 121.474], [31.224, 121.488]] }
      ]
    },
    shenzhen: {
      center: [22.536, 113.996],
      parks: [
        { name: "莲花山公园", pts: [[22.548, 114.048], [22.561, 114.048], [22.561, 114.065], [22.548, 114.065]] },
        { name: "深圳湾公园", pts: [[22.514, 113.938], [22.523, 113.942], [22.526, 114.006], [22.519, 114.005]] },
        { name: "塘朗山公园", pts: [[22.565, 113.972], [22.585, 113.975], [22.584, 114.018], [22.564, 114.012]] }
      ],
      water: [
        { name: "深圳湾", pts: [[22.455, 113.885], [22.516, 113.942], [22.521, 114.005], [22.495, 114.018], [22.452, 113.965]] }
      ],
      rivers: [],
      roads: [
        { kind: "highway", name: "深南大道", pts: [[22.542, 113.902], [22.539, 113.952], [22.541, 114.055], [22.545, 114.122]] },
        { kind: "highway", name: "滨海大道", pts: [[22.517, 113.918], [22.524, 113.958], [22.529, 114.045], [22.533, 114.105]] },
        { kind: "highway", name: "北环大道", pts: [[22.556, 113.915], [22.562, 113.980], [22.565, 114.078]] },
        { kind: "arterial", name: "科苑路", pts: [[22.516, 113.947], [22.548, 113.948], [22.572, 113.949]] },
        { kind: "arterial", name: "益田路", pts: [[22.518, 114.055], [22.556, 114.055]] }
      ]
    },
    hangzhou: {
      center: [30.258, 120.125],
      parks: [
        { name: "西湖风景名胜区", pts: [[30.218, 120.105], [30.264, 120.105], [30.264, 120.158], [30.218, 120.158]] },
        { name: "西溪国家湿地公园", pts: [[30.256, 120.048], [30.281, 120.048], [30.281, 120.084], [30.256, 120.084]] }
      ],
      water: [
        { name: "西湖", pts: [[30.232, 120.130], [30.246, 120.128], [30.260, 120.138], [30.259, 120.156], [30.242, 120.158], [30.229, 120.146]] },
        { name: "钱塘江", pts: [[30.165, 120.105], [30.198, 120.148], [30.236, 120.205], [30.268, 120.258], [30.258, 120.268], [30.224, 120.212], [30.188, 120.156], [30.156, 120.114]] }
      ],
      rivers: [
        { name: "京杭大运河", width: 2.8, pts: [[30.330, 120.142], [30.282, 120.163], [30.256, 120.185]] }
      ],
      roads: [
        { kind: "highway", name: "中河高架", pts: [[30.195, 120.171], [30.255, 120.172], [30.320, 120.174]] },
        { kind: "arterial", name: "天目山路", pts: [[30.266, 120.040], [30.268, 120.115], [30.270, 120.165]] },
        { kind: "arterial", name: "北山街 · 湖滨路", pts: [[30.254, 120.132], [30.260, 120.152], [30.245, 120.161]] },
        { kind: "secondary", name: "苏堤", pts: [[30.232, 120.139], [30.257, 120.138]] }
      ]
    },
    chengdu: {
      center: [30.672, 104.095],
      parks: [
        { name: "熊猫基地生态林", pts: [[30.725, 104.136], [30.744, 104.136], [30.744, 104.158], [30.725, 104.158]] },
        { name: "人民公园 · 浣花溪", pts: [[30.654, 104.028], [30.664, 104.028], [30.664, 104.058], [30.654, 104.058]] }
      ],
      water: [],
      rivers: [
        { name: "锦江", width: 3.5, pts: [[30.715, 104.045], [30.678, 104.072], [30.653, 104.088], [30.632, 104.092], [30.585, 104.080]] }
      ],
      roads: [
        { kind: "highway", name: "天府大道", pts: [[30.520, 104.066], [30.657, 104.066], [30.742, 104.066]] },
        { kind: "arterial", name: "蜀都大道", pts: [[30.663, 103.995], [30.657, 104.066], [30.650, 104.135]] },
        { kind: "highway", name: "二环高架", pts: [[30.692, 104.020], [30.692, 104.115], [30.625, 104.115], [30.625, 104.020], [30.692, 104.020]] },
        { kind: "arterial", name: "熊猫大道", pts: [[30.715, 104.095], [30.733, 104.146], [30.742, 104.175]] }
      ]
    },
    hongkong: {
      center: [22.287, 114.165],
      parks: [
        { name: "太平山郊野公园", pts: [[22.264, 114.134], [22.279, 114.134], [22.279, 114.158], [22.264, 114.158]] },
        { name: "九龙公园", pts: [[22.297, 114.168], [22.303, 114.168], [22.303, 114.173], [22.297, 114.173]] }
      ],
      water: [
        { name: "维多利亚港", pts: [[22.286, 114.118], [22.297, 114.156], [22.292, 114.175], [22.303, 114.208], [22.288, 114.228], [22.280, 114.198], [22.282, 114.162], [22.279, 114.130]] },
        { name: "南丫海峡", pts: [[22.215, 114.100], [22.248, 114.135], [22.245, 114.220], [22.210, 114.230]] }
      ],
      rivers: [],
      roads: [
        { kind: "highway", name: "干诺道 · 东区走廊", pts: [[22.287, 114.132], [22.283, 114.158], [22.282, 114.188], [22.290, 114.215]] },
        { kind: "arterial", name: "弥敦道", pts: [[22.295, 114.172], [22.318, 114.170], [22.332, 114.166]] },
        { kind: "highway", name: "红磡海底隧道", pts: [[22.282, 114.182], [22.302, 114.180]] },
        { kind: "secondary", name: "山顶道", pts: [[22.279, 114.161], [22.275, 114.146]] }
      ]
    },
    tokyo: {
      center: [35.665, 139.732],
      parks: [
        { name: "代代木公园", pts: [[35.667, 139.690], [35.678, 139.690], [35.678, 139.704], [35.667, 139.704]] },
        { name: "皇居东御苑", pts: [[35.679, 139.746], [35.691, 139.746], [35.691, 139.760], [35.679, 139.760]] },
        { name: "新宿御苑", pts: [[35.681, 139.706], [35.689, 139.706], [35.689, 139.718], [35.681, 139.718]] },
        { name: "芝公园", pts: [[35.654, 139.742], [35.661, 139.742], [35.661, 139.751], [35.654, 139.751]] }
      ],
      water: [
        { name: "东京湾", pts: [[35.565, 139.765], [35.632, 139.754], [35.656, 139.772], [35.646, 139.832], [35.560, 139.855]] }
      ],
      rivers: [
        { name: "隅田川", width: 3.8, pts: [[35.728, 139.806], [35.698, 139.794], [35.673, 139.784], [35.653, 139.771]] }
      ],
      roads: [
        { kind: "highway", name: "首都高速都心环状线", pts: [[35.692, 139.735], [35.692, 139.775], [35.654, 139.764], [35.656, 139.732], [35.692, 139.735]] },
        { kind: "arterial", name: "青山通", pts: [[35.658, 139.698], [35.666, 139.714], [35.676, 139.734]] },
        { kind: "arterial", name: "明治通", pts: [[35.645, 139.712], [35.660, 139.702], [35.692, 139.704], [35.728, 139.714]] },
        { kind: "highway", name: "彩虹大桥", pts: [[35.641, 139.753], [35.635, 139.771]] }
      ]
    },
    sf: {
      center: [37.765, -122.415],
      parks: [
        { name: "金门公园", pts: [[37.764, -122.510], [37.774, -122.510], [37.774, -122.454], [37.764, -122.454]] },
        { name: "普雷西迪奥公园", pts: [[37.788, -122.482], [37.806, -122.482], [37.806, -122.448], [37.788, -122.448]] },
        { name: "Apple Park 绿环", pts: [[37.330, -122.015], [37.340, -122.015], [37.340, -122.003], [37.330, -122.003]] }
      ],
      water: [
        { name: "旧金山湾", pts: [[37.840, -122.468], [37.810, -122.410], [37.740, -122.375], [37.600, -122.330], [37.460, -122.100], [37.540, -122.060], [37.780, -122.300], [37.880, -122.360]] },
        { name: "太平洋", pts: [[37.680, -122.620], [37.860, -122.620], [37.860, -122.512], [37.790, -122.512], [37.730, -122.505], [37.680, -122.500]] }
      ],
      rivers: [],
      roads: [
        { kind: "highway", name: "US-101 · 金门大桥", pts: [[37.845, -122.486], [37.8199, -122.4783], [37.802, -122.468], [37.775, -122.415], [37.620, -122.398], [37.420, -122.105], [37.365, -122.010]] },
        { kind: "highway", name: "I-280 硅谷高速", pts: [[37.768, -122.398], [37.705, -122.458], [37.540, -122.345], [37.336, -122.025], [37.322, -121.960]] },
        { kind: "highway", name: "海湾大桥 I-80", pts: [[37.784, -122.398], [37.809, -122.368], [37.824, -122.308]] },
        { kind: "arterial", name: "Market St", pts: [[37.762, -122.435], [37.794, -122.394]] }
      ]
    },
    london: {
      center: [51.505, -0.105],
      parks: [
        { name: "海德公园", pts: [[51.501, -0.188], [51.513, -0.188], [51.513, -0.153], [51.501, -0.153]] },
        { name: "摄政公园", pts: [[51.523, -0.165], [51.536, -0.165], [51.536, -0.144], [51.523, -0.144]] },
        { name: "圣詹姆斯公园", pts: [[51.500, -0.142], [51.505, -0.142], [51.505, -0.128], [51.500, -0.128]] }
      ],
      water: [],
      rivers: [
        { name: "泰晤士河", width: 5.2, pts: [[51.482, -0.175], [51.491, -0.129], [51.501, -0.122], [51.508, -0.114], [51.511, -0.095], [51.506, -0.075], [51.501, -0.045], [51.506, -0.012]] }
      ],
      roads: [
        { kind: "arterial", name: "Oxford St · Holborn", pts: [[51.513, -0.158], [51.516, -0.130], [51.518, -0.105], [51.514, -0.078]] },
        { kind: "arterial", name: "Victoria Embankment", pts: [[51.496, -0.126], [51.508, -0.118], [51.511, -0.092]] },
        { kind: "highway", name: "A40 Westway", pts: [[51.518, -0.210], [51.522, -0.168], [51.527, -0.130]] },
        { kind: "secondary", name: "Tower Bridge Rd", pts: [[51.494, -0.080], [51.5055, -0.0754], [51.515, -0.074]] }
      ]
    },
    nyc: {
      center: [40.764, -73.978],
      parks: [
        { name: "中央公园", pts: [[40.764, -73.981], [40.800, -73.958], [40.796, -73.949], [40.768, -73.973]] },
        { name: "巴特里公园", pts: [[40.701, -74.018], [40.706, -74.018], [40.706, -74.012], [40.701, -74.012]] }
      ],
      water: [
        { name: "哈德逊河", pts: [[40.680, -74.042], [40.750, -74.022], [40.840, -73.968], [40.840, -73.948], [40.750, -74.006], [40.680, -74.018]] },
        { name: "东河", pts: [[40.685, -74.012], [40.710, -73.986], [40.745, -73.968], [40.785, -73.942], [40.785, -73.930], [40.745, -73.956], [40.706, -73.976], [40.682, -74.002]] }
      ],
      rivers: [],
      roads: [
        { kind: "arterial", name: "Broadway", pts: [[40.704, -74.013], [40.735, -73.991], [40.758, -73.9855], [40.788, -73.975], [40.822, -73.954]] },
        { kind: "arterial", name: "Fifth Avenue", pts: [[40.731, -73.996], [40.764, -73.973], [40.798, -73.952]] },
        { kind: "highway", name: "FDR Drive", pts: [[40.702, -74.008], [40.730, -73.974], [40.765, -73.956], [40.795, -73.936]] },
        { kind: "highway", name: "West Side Hwy", pts: [[40.705, -74.015], [40.755, -74.005], [40.810, -73.962]] },
        { kind: "secondary", name: "42nd St", pts: [[40.761, -74.001], [40.749, -73.969]] },
        { kind: "secondary", name: "Brooklyn Bridge", pts: [[40.712, -74.005], [40.701, -73.990]] }
      ]
    }
  };

  // Runtime state per window (canvas bindings, animations, hit targets)
  const runtimeMap = new WeakMap();
  const livePlaceCache = new Map();
  let lastSearchResults = [];
  let searchTimer = null;
  let searchSeq = 0;
  let routeSeq = 0;
  let wheelZoomSignalTimer = null;

  // ==================== Safe Environment Bridges ====================

  function isLiveAllowed() {
    return typeof liveAllowed === "function" && !!liveAllowed();
  }

  function safeSave() {
    if (typeof save === "function") save();
  }

  function safeSignal(...args) {
    if (typeof signal === "function") signal(...args);
  }

  function safeToast(msg) {
    if (typeof toast === "function") toast(msg);
  }

  function safeDraw(w) {
    if (w && typeof draw === "function") draw(w);
  }

  function reduceMotionOn() {
    return typeof document !== "undefined" && !!document.body?.classList?.contains("reduce");
  }

  function openMapsWins() {
    if (typeof wins === "undefined" || !wins || typeof wins.values !== "function") return [];
    return [...wins.values()].filter(w => w && w.app === "maps");
  }

  function ensureMapsWin(w) {
    if (w?.app === "maps") return w;
    return openMapsWins()[0] || null;
  }

  function hashSeed(str) {
    let h = 2166136261;
    const s = String(str || "");
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function clampNum(v, min, max) {
    const n = Number(v);
    if (!Number.isFinite(n)) return min;
    return Math.max(min, Math.min(max, n));
  }

  function normalizeLon(lon) {
    let x = Number(lon);
    if (!Number.isFinite(x)) return 0;
    while (x > 180) x -= 360;
    while (x < -180) x += 360;
    return x;
  }

  // ==================== Web Mercator Projection Engine ====================

  function worldSize(zoom) {
    return 256 * Math.pow(2, zoom);
  }

  function latLonToWorld(lat, lon, zoom) {
    const clampedLat = clampNum(lat, -MAX_LAT, MAX_LAT);
    const sinLat = Math.sin((clampedLat * Math.PI) / 180);
    const size = worldSize(zoom);
    const x = ((normalizeLon(lon) + 180) / 360) * size;
    const y = (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * size;
    return { x, y };
  }

  function worldToLatLon(x, y, zoom) {
    const size = worldSize(zoom);
    const lon = normalizeLon((x / size) * 360 - 180);
    const yClamped = clampNum(y, 0, size);
    const latRad = Math.atan(Math.sinh(Math.PI * (1 - 2 * (yClamped / size))));
    const lat = clampNum((latRad * 180) / Math.PI, -MAX_LAT, MAX_LAT);
    return { lat, lon };
  }

  function latLonToScreen(lat, lon, centerLat, centerLon, zoom, width, height) {
    const c = latLonToWorld(centerLat, centerLon, zoom);
    const p = latLonToWorld(lat, lon, zoom);
    const ws = worldSize(zoom);
    let dx = p.x - c.x;
    if (dx > ws / 2) dx -= ws;
    else if (dx < -ws / 2) dx += ws;
    return { x: width / 2 + dx, y: height / 2 + (p.y - c.y) };
  }

  function screenToLatLon(sx, sy, centerLat, centerLon, zoom, width, height) {
    const c = latLonToWorld(centerLat, centerLon, zoom);
    const wx = c.x + (sx - width / 2);
    const wy = c.y + (sy - height / 2);
    return worldToLatLon(wx, wy, zoom);
  }

  function haversineMeters(lat1, lon1, lat2, lon2) {
    const toRad = d => (d * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return 2 * EARTH_RADIUS_M * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
  }

  function computeScaleBar(lat, zoom) {
    const metersPerPx =
      (156543.03392 * Math.cos((clampNum(lat, -80, 80) * Math.PI) / 180)) / Math.pow(2, zoom);
    const steps = [
      10, 20, 50, 100, 200, 500,
      1000, 2000, 5000, 10000, 20000, 50000,
      100000, 200000, 500000, 1000000, 2000000
    ];
    let chosen = steps[steps.length - 1];
    let px = 72;
    for (const step of steps) {
      const w = step / Math.max(0.01, metersPerPx);
      if (w >= 46 && w <= 118) {
        chosen = step;
        px = Math.round(w);
        break;
      }
      if (w > 118) {
        chosen = step;
        px = Math.round(clampNum(w, 46, 118));
        break;
      }
    }
    const label = chosen >= 1000 ? `${chosen / 1000} km` : `${chosen} m`;
    return { meters: chosen, px: clampNum(px, 44, 118), label };
  }

  function fitBoundsCamera(points, width = 620, height = 420) {
    if (!Array.isArray(points) || !points.length) return { ...DEFAULT_CENTER };
    if (points.length === 1) {
      return { lat: points[0].lat, lon: points[0].lon, zoom: 14 };
    }
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const pt of points) {
      const w = latLonToWorld(pt.lat, pt.lon, 0);
      if (w.x < minX) minX = w.x;
      if (w.x > maxX) maxX = w.x;
      if (w.y < minY) minY = w.y;
      if (w.y > maxY) maxY = w.y;
    }
    const spanX = Math.max(0.00015, maxX - minX);
    const spanY = Math.max(0.00015, maxY - minY);
    const padW = Math.max(180, width * 0.68);
    const padH = Math.max(140, height * 0.64);
    const zx = Math.log2(padW / spanX);
    const zy = Math.log2(padH / spanY);
    const zoom = clampNum(Math.min(zx, zy), MIN_ZOOM, 15.2);
    const mid = worldToLatLon((minX + maxX) / 2, (minY + maxY) / 2, 0);
    return { lat: mid.lat, lon: mid.lon, zoom };
  }

  // ==================== Formatting Helpers ====================

  function fmtCoordShort(lat, lon) {
    const ns = lat >= 0 ? "N" : "S";
    const ew = lon >= 0 ? "E" : "W";
    return `${Math.abs(lat).toFixed(4)}°${ns}, ${Math.abs(lon).toFixed(4)}°${ew}`;
  }

  function fmtDistance(meters) {
    const m = Math.max(0, Number(meters) || 0);
    if (m < 1000) return `${Math.max(10, Math.round(m / 10) * 10)} 米`;
    if (m < 10000) return `${(m / 1000).toFixed(1)} 公里`;
    return `${Math.round(m / 1000)} 公里`;
  }

  function fmtDuration(seconds) {
    const mins = Math.max(1, Math.round((Number(seconds) || 0) / 60));
    if (mins < 60) return `${mins} 分钟`;
    const h = Math.floor(mins / 60);
    const rem = mins % 60;
    return rem ? `${h} 小时 ${rem} 分` : `${h} 小时`;
  }

  // ==================== Favorites & Place Registry ====================

  function ensureFavorites() {
    if (typeof data !== "object" || !data) return [];
    if (!Array.isArray(data.mapsFavorites)) data.mapsFavorites = [];
    return data.mapsFavorites;
  }

  function normalizePlace(raw) {
    if (!raw || typeof raw !== "object") return null;
    const lat = Number(raw.lat);
    const lon = Number(raw.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
    const safeId = String(raw.id || ("p-" + hashSeed(`${raw.name}:${lat.toFixed(4)}:${lon.toFixed(4)}`)))
      .replace(/[^a-zA-Z0-9_-]/g, "");
    return {
      id: safeId,
      name: String(raw.name || "未命名地点"),
      city: String(raw.city || ""),
      country: String(raw.country || ""),
      category: CATEGORY_META[raw.category] ? raw.category : "live",
      lat: Number(lat.toFixed(6)),
      lon: Number(lon.toFixed(6)),
      zoom: clampNum(raw.zoom ?? 14.2, MIN_ZOOM, MAX_ZOOM),
      address: String(raw.address || fmtCoordShort(lat, lon)),
      desc: String(raw.desc || ""),
      live: !!raw.live
    };
  }

  function isFavoriteId(id) {
    if (!id) return false;
    return ensureFavorites().some(f => f && f.id === id);
  }

  function toggleFavorite(place) {
    const p = normalizePlace(place);
    if (!p) return { added: false, list: ensureFavorites() };
    const favs = ensureFavorites();
    const idx = favs.findIndex(f => f && f.id === p.id);
    let added = false;
    if (idx >= 0) {
      favs.splice(idx, 1);
      added = false;
    } else {
      favs.unshift({
        id: p.id,
        name: p.name,
        city: p.city,
        country: p.country,
        category: p.category,
        lat: p.lat,
        lon: p.lon,
        zoom: p.zoom,
        address: p.address,
        desc: p.desc,
        live: p.live
      });
      added = true;
    }
    safeSave();
    safeSignal("mapsFavorite", (added ? "add:" : "remove:") + p.name);
    return { added, place: p, list: favs };
  }

  function getPlaceById(id, w) {
    if (!id) return null;
    if (LANDMARK_BY_ID.has(id)) return LANDMARK_BY_ID.get(id);
    if (w?.state?.customPlaces?.[id]) return w.state.customPlaces[id];
    if (livePlaceCache.has(id)) return livePlaceCache.get(id);
    const fav = ensureFavorites().find(f => f && f.id === id);
    if (fav) return fav;
    return null;
  }

  function allKnownPlaces(w) {
    const seen = new Set();
    const out = [];
    const push = p => {
      if (!p || !p.id || seen.has(p.id)) return;
      seen.add(p.id);
      out.push(p);
    };
    if (w?.state?.customPlaces) {
      for (const p of Object.values(w.state.customPlaces)) push(p);
    }
    for (const p of ensureFavorites()) push(p);
    for (const p of LANDMARKS) push(p);
    return out;
  }

  function registerCustomPlace(place, w) {
    const p = normalizePlace(place);
    if (!p) return null;
    livePlaceCache.set(p.id, p);
    if (w?.state) {
      w.state.customPlaces ??= {};
      w.state.customPlaces[p.id] = p;
    }
    return p;
  }

  // ==================== Live Network Helpers (Nominatim & OSRM) ====================

  function extractFetchJson(res) {
    if (!res || res.ok === false) return null;
    const box = res.data !== undefined ? res.data : res;
    if (box && typeof box === "object" && typeof box.status === "number" && (box.status < 200 || box.status >= 400)) {
      return null;
    }
    const rawBody =
      typeof box?.body === "string"
        ? box.body
        : typeof res.body === "string"
        ? res.body
        : typeof box === "string"
        ? box
        : null;
    if (rawBody !== null) {
      try {
        return JSON.parse(rawBody);
      } catch {
        return null;
      }
    }
    if (Array.isArray(box)) return box;
    if (box && typeof box === "object") return box;
    return null;
  }

  async function liveFetchJson(url, timeoutMs = 12000) {
    if (!isLiveAllowed() || typeof liveRequest !== "function") return null;
    try {
      const res = await liveRequest("fetch", "GET|" + url, timeoutMs);
      return extractFetchJson(res);
    } catch {
      return null;
    }
  }

  function inferNominatimCategory(item) {
    const cls = String(item?.class || item?.category || "").toLowerCase();
    const typ = String(item?.type || "").toLowerCase();
    if (cls === "leisure" || cls === "natural" || typ.includes("park") || typ.includes("garden")) return "park";
    if (cls === "shop" || typ.includes("mall") || typ.includes("market")) return "shopping";
    if (cls === "tourism" || cls === "historic" || typ.includes("museum") || typ.includes("monument")) return "landmark";
    if (typ.includes("university") || typ.includes("office") || typ.includes("tech")) return "tech";
    return "live";
  }

  function parseNominatimResults(json) {
    if (!Array.isArray(json)) return [];
    const results = [];
    for (const item of json.slice(0, 6)) {
      if (!item || typeof item !== "object") continue;
      const lat = Number(item.lat);
      const lon = Number(item.lon);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
      const display = String(item.display_name || "").trim();
      const parts = display.split(/[,，]/).map(s => s.trim()).filter(Boolean);
      const primaryName = String(item.name || parts[0] || "搜索结果").trim();
      const city = parts.length >= 2 ? parts[Math.min(1, parts.length - 1)] : "";
      const country = parts.length >= 3 ? parts[parts.length - 1] : "";
      const pid = String(item.place_id || hashSeed(`${primaryName}:${lat.toFixed(4)}:${lon.toFixed(4)}`))
        .replace(/[^a-zA-Z0-9_-]/g, "");
      results.push({
        id: "nom-" + pid,
        name: primaryName,
        city,
        country,
        category: inferNominatimCategory(item),
        lat: Number(lat.toFixed(6)),
        lon: Number(lon.toFixed(6)),
        zoom: item.type === "city" || item.type === "administrative" ? 11.8 : 14.5,
        address: display || fmtCoordShort(lat, lon),
        desc: item.type ? `OpenStreetMap · ${item.type}` : "OpenStreetMap 实时检索地点",
        live: true
      });
    }
    return results;
  }

  function searchOfflinePlaces(rawQuery) {
    const q = String(rawQuery || "").trim().toLowerCase();
    if (!q) return [];
    const scored = [];
    for (const p of LANDMARKS) {
      const hay = `${p.name} ${p.city} ${p.country} ${p.address} ${p.aliases || ""}`.toLowerCase();
      if (!hay.includes(q)) continue;
      let score = 1;
      if (p.name.toLowerCase().startsWith(q)) score = 4;
      else if (p.name.toLowerCase().includes(q)) score = 3;
      else if (p.city.toLowerCase().includes(q)) score = 2;
      scored.push({ place: p, score });
    }
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 8).map(s => s.place);
  }

  function translateOsrmManeuver(step, idx, total, toName) {
    const m = step?.maneuver || {};
    const type = String(m.type || "");
    const mod = String(m.modifier || "");
    const road = String(step?.name || "").trim();
    const roadSuffix = road ? `进入「${road}」` : "";

    const modText = {
      left: "左转",
      "slight left": "向左前方行驶",
      "sharp left": "向左急转",
      right: "右转",
      "slight right": "向右前方行驶",
      "sharp right": "向右急转",
      straight: "直行",
      uturn: "掉头"
    }[mod];

    if (idx === 0 || type === "depart") {
      return road ? `从「${road}」出发` : "从起点出发";
    }
    if (idx === total - 1 || type === "arrive") {
      return `到达目的地「${toName || "终点"}」`;
    }
    if (type === "roundabout" || type === "rotary") {
      return `驶入环岛${roadSuffix ? "并" + roadSuffix : ""}`;
    }
    if (type === "merge") {
      return `汇入主路${roadSuffix}`;
    }
    if (type === "fork") {
      return `在岔路口${modText || "靠边行进"}${roadSuffix}`;
    }
    if (modText) {
      return `${modText}${roadSuffix}`;
    }
    return road ? `沿「${road}」继续行进` : "继续沿当前道路行进";
  }

  function parseOsrmRoute(json, fromPlace, toPlace, mode = "driving") {
    if (!json || typeof json !== "object" || !Array.isArray(json.routes) || !json.routes.length) {
      return null;
    }
    const r = json.routes[0];
    const coords = r?.geometry?.coordinates;
    if (!Array.isArray(coords) || coords.length < 2) return null;

    const points = [];
    for (const pair of coords) {
      if (!Array.isArray(pair) || pair.length < 2) continue;
      const lon = Number(pair[0]);
      const lat = Number(pair[1]);
      if (Number.isFinite(lat) && Number.isFinite(lon)) {
        points.push({ lat, lon });
      }
    }
    if (points.length < 2) return null;

    const distance = Number(r.distance);
    const duration = Number(r.duration);
    const rawSteps = Array.isArray(r.legs?.[0]?.steps) ? r.legs[0].steps : [];
    const steps = rawSteps.slice(0, 30).map((st, idx) => {
      const loc = Array.isArray(st?.maneuver?.location) ? st.maneuver.location : null;
      return {
        text: translateOsrmManeuver(st, idx, rawSteps.length, toPlace?.name),
        distance: Number(st?.distance) || 0,
        duration: Number(st?.duration) || 0,
        lat: loc && Number.isFinite(Number(loc[1])) ? Number(loc[1]) : points[Math.min(idx, points.length - 1)].lat,
        lon: loc && Number.isFinite(Number(loc[0])) ? Number(loc[0]) : points[Math.min(idx, points.length - 1)].lon
      };
    });

    if (!steps.length) {
      steps.push(
        { text: `从「${fromPlace?.name || "起点"}」出发`, distance: distance || 0, duration: duration || 0, lat: points[0].lat, lon: points[0].lon },
        { text: `到达目的地「${toPlace?.name || "终点"}」`, distance: 0, duration: 0, lat: points[points.length - 1].lat, lon: points[points.length - 1].lon }
      );
    }

    return {
      fromId: fromPlace?.id || "",
      toId: toPlace?.id || "",
      fromName: fromPlace?.name || "起点",
      toName: toPlace?.name || "终点",
      mode: mode === "walking" ? "walking" : "driving",
      distanceMeters: Number.isFinite(distance) && distance > 0 ? distance : haversineMeters(points[0].lat, points[0].lon, points[points.length - 1].lat, points[points.length - 1].lon),
      durationSeconds: Number.isFinite(duration) && duration > 0 ? duration : 600,
      points,
      steps,
      live: true,
      source: "OSRM"
    };
  }

  function buildOfflineRoute(fromPlace, toPlace, mode = "driving") {
    const straight = haversineMeters(fromPlace.lat, fromPlace.lon, toPlace.lat, toPlace.lon);
    const isIntercontinental = straight > 2500000;
    const isWalk = mode === "walking";
    const factor = isIntercontinental ? 1.0 : isWalk ? 1.16 : straight > 50000 ? 1.18 : 1.24;
    const distanceMeters = Math.max(80, Math.round(straight * factor));

    let speedMps;
    if (isIntercontinental) {
      speedMps = 225; // ~810 km/h flight estimate for transcontinental routes
    } else if (isWalk) {
      speedMps = 1.33; // ~4.8 km/h
    } else if (straight > 80000) {
      speedMps = 23.6; // ~85 km/h intercity highway
    } else {
      speedMps = 11.2; // ~40 km/h urban driving
    }
    const durationSeconds = Math.max(60, Math.round(distanceMeters / speedMps));

    // Generate smooth curved polyline (quadratic Bezier arc in lat/lon with subtle curvature)
    const segments = 48;
    const dLat = toPlace.lat - fromPlace.lat;
    const dLon = toPlace.lon - fromPlace.lon;
    const distDeg = Math.hypot(dLat, dLon) || 0.001;
    const bend = isIntercontinental ? 0.16 : 0.11;
    const ctrlLat = (fromPlace.lat + toPlace.lat) / 2 + (isIntercontinental ? Math.abs(dLon) * 0.12 : (-dLon / distDeg) * distDeg * bend);
    const ctrlLon = (fromPlace.lon + toPlace.lon) / 2 + (isIntercontinental ? 0 : (dLat / distDeg) * distDeg * bend);

    const points = [];
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const omt = 1 - t;
      const lat = clampNum(omt * omt * fromPlace.lat + 2 * omt * t * ctrlLat + t * t * toPlace.lat, -MAX_LAT, MAX_LAT);
      const lon = normalizeLon(omt * omt * fromPlace.lon + 2 * omt * t * ctrlLon + t * t * toPlace.lon);
      points.push({ lat, lon });
    }

    const mid1 = points[Math.floor(segments * 0.33)];
    const mid2 = points[Math.floor(segments * 0.68)];
    const bearingDeg = ((Math.atan2(dLon * Math.cos(((fromPlace.lat + toPlace.lat) * Math.PI) / 360), dLat) * 180) / Math.PI + 360) % 360;
    const dirs = ["正北", "东北", "正东", "东南", "正南", "西南", "正西", "西北"];
    const dirLabel = dirs[Math.round(bearingDeg / 45) % 8];

    const steps = isIntercontinental
      ? [
          { text: `从「${fromPlace.name}」出发（跨洲际距离估算）`, distance: Math.round(distanceMeters * 0.15), duration: Math.round(durationSeconds * 0.15), lat: fromPlace.lat, lon: fromPlace.lon },
          { text: `沿${dirLabel}方向大圆航线行进`, distance: Math.round(distanceMeters * 0.7), duration: Math.round(durationSeconds * 0.7), lat: mid1.lat, lon: mid1.lon },
          { text: `抵达目的地「${toPlace.name}」`, distance: Math.round(distanceMeters * 0.15), duration: Math.round(durationSeconds * 0.15), lat: toPlace.lat, lon: toPlace.lon }
        ]
      : [
          { text: `从「${fromPlace.name}」出发，朝${dirLabel}方向行进`, distance: Math.round(distanceMeters * 0.25), duration: Math.round(durationSeconds * 0.25), lat: fromPlace.lat, lon: fromPlace.lon },
          { text: isWalk ? `沿城市步道继续向${dirLabel}步行` : `沿主干道向${dirLabel}方向行驶`, distance: Math.round(distanceMeters * 0.45), duration: Math.round(durationSeconds * 0.45), lat: mid1.lat, lon: mid1.lon },
          { text: `接近「${toPlace.city || toPlace.name}」目标区域`, distance: Math.round(distanceMeters * 0.3), duration: Math.round(durationSeconds * 0.3), lat: mid2.lat, lon: mid2.lon },
          { text: `到达目的地「${toPlace.name}」`, distance: 0, duration: 0, lat: toPlace.lat, lon: toPlace.lon }
        ];

    return {
      fromId: fromPlace.id,
      toId: toPlace.id,
      fromName: fromPlace.name,
      toName: toPlace.name,
      mode: isWalk ? "walking" : "driving",
      distanceMeters,
      durationSeconds,
      points,
      steps,
      live: false,
      intercontinental: isIntercontinental,
      source: isIntercontinental ? "大圆航线估算" : "离线球面估算"
    };
  }

  // ==================== Window State Init ====================

  function initState(w) {
    const s = w.state || (w.state = {});
    if (!Number.isFinite(Number(s.centerLat))) s.centerLat = DEFAULT_CENTER.lat;
    if (!Number.isFinite(Number(s.centerLon))) s.centerLon = DEFAULT_CENTER.lon;
    if (!Number.isFinite(Number(s.zoom))) s.zoom = DEFAULT_CENTER.zoom;
    if (!STYLE_META[s.style]) s.style = "explore";
    if (s.sideTab !== "route") s.sideTab = "explore";
    if (typeof s.query !== "string") s.query = "";
    if (typeof s.activeGuide !== "string") s.activeGuide = "";
    if (typeof s.hideSide !== "boolean") s.hideSide = false;
    if (typeof s.selectedId !== "string") s.selectedId = "bj-palace";
    if (typeof s.cardOpen !== "boolean") s.cardOpen = false;
    if (!s.routeFrom) s.routeFrom = "bj-palace";
    if (!s.routeTo) s.routeTo = "bj-birdnest";
    if (s.routeMode !== "walking") s.routeMode = "driving";
    s.customPlaces ??= {};
    return s;
  }

  // ==================== High-DPI Vector Canvas Renderer ====================

  function cellHash(ix, iy) {
    let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }

  function tracePoly(ctx, pts, project) {
    if (!pts || pts.length < 3) return;
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const p = project(pts[i][0], pts[i][1]);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
  }

  function traceLine(ctx, pts, project) {
    if (!pts || pts.length < 2) return;
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const p = project(pts[i][0], pts[i][1]);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
  }

  function drawProceduralUrbanFabric(ctx, s, theme, width, height) {
    if (s.zoom < 11.4) return;
    const zBlock = 13.5;
    const cWorld = latLonToWorld(s.centerLat, s.centerLon, s.zoom);
    const scaleRatio = Math.pow(2, s.zoom - zBlock);
    const cellPx = 128 * scaleRatio;
    if (cellPx < 22 || cellPx > 680) return;

    const minWorldX = cWorld.x - width / 2;
    const maxWorldX = cWorld.x + width / 2;
    const minWorldY = cWorld.y - height / 2;
    const maxWorldY = cWorld.y + height / 2;

    const ix0 = Math.floor(minWorldX / cellPx) - 1;
    const ix1 = Math.ceil(maxWorldX / cellPx) + 1;
    const iy0 = Math.floor(minWorldY / cellPx) - 1;
    const iy1 = Math.ceil(maxWorldY / cellPx) + 1;

    // Limit iteration budget for ultra-smooth 60fps panning
    if ((ix1 - ix0) * (iy1 - iy0) > 260) return;

    const showBuildings = s.zoom >= 13.4;
    const alpha = clampNum((s.zoom - 11.4) / 1.4, 0, 1);

    ctx.save();
    ctx.globalAlpha = alpha;

    for (let ix = ix0; ix <= ix1; ix++) {
      for (let iy = iy0; iy <= iy1; iy++) {
        const sx = ix * cellPx - minWorldX;
        const sy = iy * cellPx - minWorldY;
        const h1 = cellHash(ix, iy);
        const h2 = cellHash(ix + 19, iy - 31);
        const pad = Math.max(2, cellPx * 0.055);

        // Occasional procedural neighborhood green square
        if (h1 > 0.86) {
          ctx.fillStyle = theme.park;
          ctx.fillRect(sx + pad, sy + pad, cellPx - pad * 2, cellPx - pad * 2);
        } else {
          ctx.fillStyle = theme.landBlock;
          ctx.fillRect(sx + pad, sy + pad, cellPx - pad * 2, cellPx - pad * 2);
        }

        // Crisp Apple Maps minor neighborhood street borders
        ctx.strokeStyle = theme.minorCasing;
        ctx.lineWidth = Math.max(1.2, cellPx * 0.048);
        ctx.strokeRect(sx, sy, cellPx, cellPx);
        ctx.strokeStyle = theme.minorFill;
        ctx.lineWidth = Math.max(0.8, cellPx * 0.032);
        ctx.strokeRect(sx, sy, cellPx, cellPx);

        // Internal sub-street bisecting some blocks
        if (h2 > 0.42 && cellPx > 54) {
          ctx.beginPath();
          if (h1 > 0.5) {
            const my = sy + cellPx * (0.38 + (h2 - 0.42) * 0.45);
            ctx.moveTo(sx, my);
            ctx.lineTo(sx + cellPx, my);
          } else {
            const mx = sx + cellPx * (0.38 + (h2 - 0.42) * 0.45);
            ctx.moveTo(mx, sy);
            ctx.lineTo(mx, sy + cellPx);
          }
          ctx.strokeStyle = theme.minorFill;
          ctx.lineWidth = Math.max(1, cellPx * 0.024);
          ctx.stroke();
        }

        // Building footprints at street-level zoom
        if (showBuildings && h1 <= 0.86 && cellPx > 72) {
          const bPad = pad * 2.1;
          const innerW = cellPx - bPad * 2;
          const innerH = cellPx - bPad * 2;
          ctx.fillStyle = theme.building;
          ctx.strokeStyle = theme.buildingStroke;
          ctx.lineWidth = 0.8;
          const cols = h2 > 0.55 ? 2 : 1;
          const rows = h1 > 0.4 ? 2 : 1;
          const gap = Math.max(3, cellPx * 0.04);
          const bw = (innerW - gap * (cols - 1)) / cols;
          const bh = (innerH - gap * (rows - 1)) / rows;
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              const bx = sx + bPad + c * (bw + gap);
              const by = sy + bPad + r * (bh + gap);
              const shrink = 0.78 + cellHash(ix * 7 + c, iy * 11 + r) * 0.2;
              const fw = bw * shrink;
              const fh = bh * shrink;
              ctx.fillRect(bx, by, fw, fh);
              ctx.strokeRect(bx, by, fw, fh);
            }
          }
        }
      }
    }
    ctx.restore();
  }

  function drawTeardropPin(ctx, x, y, color, selected, hovered, isFav, isRouteEnd) {
    const scale = selected ? 1.28 : hovered ? 1.14 : 1.0;
    const r = 10.5 * scale;
    const tipY = y;
    const cy = y - r * 2.15;

    ctx.save();

    // Glowing halo for selected / hovered / route pins
    if (selected || hovered || isRouteEnd) {
      const glowR = selected ? r * 2.3 : r * 1.75;
      const grad = ctx.createRadialGradient(x, cy, r * 0.2, x, cy, glowR);
      grad.addColorStop(0, selected ? "rgba(0,122,255,0.42)" : "rgba(0,122,255,0.22)");
      grad.addColorStop(1, "rgba(0,122,255,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, cy, glowR, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ground drop shadow
    ctx.fillStyle = "rgba(10,18,36,0.28)";
    ctx.beginPath();
    ctx.ellipse(x, tipY + 1.5, r * 0.62, r * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();

    // Teardrop silhouette
    ctx.beginPath();
    ctx.moveTo(x, tipY);
    ctx.bezierCurveTo(x - r * 0.85, tipY - r * 0.95, x - r * 1.1, cy + r * 0.35, x - r, cy);
    ctx.arc(x, cy, r, Math.PI, 0, false);
    ctx.bezierCurveTo(x + r * 1.1, cy + r * 0.35, x + r * 0.85, tipY - r * 0.95, x, tipY);
    ctx.closePath();

    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = selected ? 2.4 : 1.8;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();

    // Inner white core (star dot for favorite, crisp circle otherwise)
    ctx.fillStyle = "#ffffff";
    if (isFav) {
      const sr = r * 0.44;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const ang = -Math.PI / 2 + (i * Math.PI) / 5;
        const rad = i % 2 === 0 ? sr : sr * 0.45;
        const px = x + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(x, cy, r * 0.36, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    return { cx: x, cy, hitR: r * 1.65 };
  }

  function scheduleRender(w) {
    if (!w?.el?.isConnected) return;
    const rt = runtimeMap.get(w) || {};
    if (rt.renderRaf) return;
    if (typeof requestAnimationFrame !== "function") {
      renderCanvas(w);
      return;
    }
    rt.renderRaf = requestAnimationFrame(() => {
      rt.renderRaf = 0;
      if (w.el?.isConnected && (typeof document === "undefined" || !document.hidden)) {
        renderCanvas(w);
      }
    });
    runtimeMap.set(w, rt);
  }

  function renderCanvas(w) {
    if (!w?.el) return;
    const rt = runtimeMap.get(w) || {};
    if (rt.renderRaf && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(rt.renderRaf);
      rt.renderRaf = 0;
    }
    const canvas = rt.canvas?.isConnected ? rt.canvas : $(".maps-canvas", w.el);
    if (!canvas || typeof canvas.getContext !== "function") return;
    if (rt.canvas !== canvas) {
      rt.canvas = canvas;
      rt.ctx = null;
      rt.oceanGrad = null;
      rt.oceanGradKey = "";
      rt.cssWidth = 0;
      rt.cssHeight = 0;
    }
    const s = initState(w);
    const theme = STYLE_META[s.style] || STYLE_META.explore;
    let width = rt.cssWidth;
    let height = rt.cssHeight;
    if (!width || !height) {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(160, Math.round(rect.width || canvas.clientWidth || 540));
      height = Math.max(160, Math.round(rect.height || canvas.clientHeight || 380));
      rt.cssWidth = width;
      rt.cssHeight = height;
    }
    const dpr = Math.min(2.5, (typeof window !== "undefined" && window.devicePixelRatio) || 1);

    const targetW = Math.round(width * dpr);
    const targetH = Math.round(height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
      rt.oceanGrad = null;
      rt.oceanGradKey = "";
    }

    const ctx = rt.ctx || (rt.ctx = canvas.getContext("2d"));
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);

    const project = (lat, lon) => latLonToScreen(lat, lon, s.centerLat, s.centerLon, s.zoom, width, height);

    // 1. Ocean Base (cached gradient per style + height)
    const oceanKey = `${s.style}|${height}`;
    if (rt.oceanGradKey !== oceanKey || !rt.oceanGrad) {
      const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
      oceanGrad.addColorStop(0, theme.ocean);
      oceanGrad.addColorStop(1, theme.oceanDeep);
      rt.oceanGrad = oceanGrad;
      rt.oceanGradKey = oceanKey;
    }
    ctx.fillStyle = rt.oceanGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle latitude/longitude graticule at macro zooms
    if (s.zoom < 9.5) {
      const stepDeg = s.zoom < 4.5 ? 30 : s.zoom < 6.5 ? 15 : 5;
      ctx.strokeStyle = theme.grid;
      ctx.lineWidth = 1;
      for (let lon = -180; lon <= 180; lon += stepDeg) {
        const pTop = project(80, lon);
        const pBot = project(-75, lon);
        if (pTop.x < -20 || pTop.x > width + 20) continue;
        ctx.beginPath();
        ctx.moveTo(pTop.x, 0);
        ctx.lineTo(pBot.x, height);
        ctx.stroke();
      }
      for (let lat = -60; lat <= 75; lat += stepDeg) {
        const p = project(lat, s.centerLon);
        if (p.y < -20 || p.y > height + 20) continue;
        ctx.beginPath();
        ctx.moveTo(0, p.y);
        ctx.lineTo(width, p.y);
        ctx.stroke();
      }
    }

    // 2. World Macro Landmasses + Land Clipping Mask for Procedural Urban Fabric
    const traceLandRegion = () => {
      ctx.beginPath();
      for (const poly of WORLD_LANDMASSES) {
        if (!poly || poly.length < 3) continue;
        for (let i = 0; i < poly.length; i++) {
          const p = project(poly[i][0], poly[i][1]);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.closePath();
      }
      if (s.zoom >= 10.5) {
        for (const cf of Object.values(CITY_FEATURES)) {
          const cp = project(cf.center[0], cf.center[1]);
          if (cp.x > -width && cp.x < width * 2 && cp.y > -height && cp.y < height * 2) {
            const rPx = Math.min(Math.max(width, height) * 1.4, 260 * Math.pow(2, s.zoom - 11));
            ctx.moveTo(cp.x + rPx, cp.y);
            ctx.arc(cp.x, cp.y, rPx, 0, Math.PI * 2);
          }
        }
        const selPlace = getPlaceById(s.selectedId, w);
        if (selPlace && selPlace.live) {
          const sp = project(selPlace.lat, selPlace.lon);
          if (sp.x > -width && sp.x < width * 2 && sp.y > -height && sp.y < height * 2) {
            const rPx = Math.max(width, height) * 0.9;
            ctx.moveTo(sp.x + rPx, sp.y);
            ctx.arc(sp.x, sp.y, rPx, 0, Math.PI * 2);
          }
        }
      }
    };

    ctx.fillStyle = theme.land;
    ctx.strokeStyle = theme.coast;
    ctx.lineWidth = s.zoom < 6 ? 1.2 : 1.8;
    ctx.lineJoin = "round";
    for (const poly of WORLD_LANDMASSES) {
      tracePoly(ctx, poly, project);
      ctx.fill();
      ctx.stroke();
    }

    // At high zoom inside land / curated cities, fill local land backdrop before water cutouts
    if (s.zoom >= 10.5) {
      for (const cf of Object.values(CITY_FEATURES)) {
        const cp = project(cf.center[0], cf.center[1]);
        if (cp.x > -width && cp.x < width * 2 && cp.y > -height && cp.y < height * 2) {
          const rPx = Math.min(Math.max(width, height) * 1.4, 260 * Math.pow(2, s.zoom - 11));
          ctx.fillStyle = theme.land;
          ctx.beginPath();
          ctx.arc(cp.x, cp.y, rPx, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      const selPlace = getPlaceById(s.selectedId, w);
      if (selPlace && selPlace.live) {
        const sp = project(selPlace.lat, selPlace.lon);
        if (sp.x > -width && sp.x < width * 2 && sp.y > -height && sp.y < height * 2) {
          ctx.fillStyle = theme.land;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, Math.max(width, height) * 0.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 3. Procedural Neighborhood Blocks, Streets & Building Footprints (z >= 11.4, clipped to land)
    if (s.zoom >= 11.4) {
      ctx.save();
      traceLandRegion();
      if (typeof ctx.clip === "function") ctx.clip();
      drawProceduralUrbanFabric(ctx, s, theme, width, height);
      ctx.restore();
    }

    // Collect visible cities for Layers 4-6 & 8
    const visibleCities = [];
    if (s.zoom >= 8.5) {
      for (const [key, cf] of Object.entries(CITY_FEATURES)) {
        const cp = project(cf.center[0], cf.center[1]);
        if (cp.x > -width * 1.5 && cp.x < width * 2.5 && cp.y > -height * 1.5 && cp.y < height * 2.5) {
          visibleCities.push({ key, cf });
        }
      }
    }

    // 4. Parks & Green Spaces
    for (const { cf } of visibleCities) {
      for (const park of cf.parks) {
        tracePoly(ctx, park.pts, project);
        ctx.fillStyle = theme.park;
        ctx.fill();
        ctx.strokeStyle = theme.parkStroke;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    // 5. Detailed Water Bodies & Rivers (macro + city-level)
    if (s.zoom >= 4.5 && s.zoom <= 10.8) {
      ctx.save();
      ctx.strokeStyle = theme.water;
      ctx.lineWidth = clampNum((s.zoom - 3.5) * 0.8, 1.4, 4.5);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (const r of MACRO_RIVERS) {
        traceLine(ctx, r.pts, project);
        ctx.stroke();
      }
      ctx.restore();
    }
    for (const { cf } of visibleCities) {
      for (const wb of cf.water) {
        tracePoly(ctx, wb.pts, project);
        ctx.fillStyle = theme.water;
        ctx.fill();
        ctx.strokeStyle = theme.waterStroke;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      for (const rv of cf.rivers) {
        const rw = (rv.width || 3.2) * clampNum(Math.pow(2, (s.zoom - 12) * 0.55), 0.65, 3.8);
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        traceLine(ctx, rv.pts, project);
        ctx.strokeStyle = theme.waterStroke;
        ctx.lineWidth = rw + 1.8;
        ctx.stroke();
        ctx.strokeStyle = theme.water;
        ctx.lineWidth = rw;
        ctx.stroke();
        ctx.restore();
      }
    }

    // 6. Dual-Pass Road Network (secondary -> arterial -> highway)
    if (s.zoom >= 9.2) {
      const roadScale = clampNum(Math.pow(2, (s.zoom - 12) * 0.42), 0.55, 2.3);
      const driveBoost = s.style === "driving" ? 1.28 : 1.0;
      const tiers = [
        { kind: "secondary", w: 3.2 * roadScale, casing: theme.secondaryCasing, fill: theme.secondaryFill, minZ: 11.4 },
        { kind: "arterial", w: 4.8 * roadScale * driveBoost, casing: theme.arterialCasing, fill: theme.arterialFill, minZ: 10.2 },
        { kind: "highway", w: 6.4 * roadScale * driveBoost, casing: theme.highwayCasing, fill: theme.highwayFill, minZ: 9.2 }
      ];
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (const tier of tiers) {
        if (s.zoom < tier.minZ) continue;
        // Pass A: casings
        for (const { cf } of visibleCities) {
          for (const rd of cf.roads) {
            if (rd.kind !== tier.kind) continue;
            traceLine(ctx, rd.pts, project);
            ctx.strokeStyle = tier.casing;
            ctx.lineWidth = tier.w + 2.2;
            ctx.stroke();
          }
        }
        // Pass B: fills
        for (const { cf } of visibleCities) {
          for (const rd of cf.roads) {
            if (rd.kind !== tier.kind) continue;
            traceLine(ctx, rd.pts, project);
            ctx.strokeStyle = tier.fill;
            ctx.lineWidth = tier.w;
            ctx.stroke();
            if (tier.kind === "highway" && s.zoom >= 12.2) {
              ctx.save();
              ctx.setLineDash([7, 7]);
              ctx.strokeStyle = theme.highwayCenter;
              ctx.lineWidth = 1;
              ctx.stroke();
              ctx.restore();
            }
          }
        }
      }
      ctx.restore();
    }

    // 7. Active Route Polyline (Real OSRM GeoJSON or Offline Haversine Curve)
    const activeRoute = s.route;
    if (activeRoute && Array.isArray(activeRoute.points) && activeRoute.points.length >= 2) {
      const screenPts = activeRoute.points.map(pt => project(pt.lat, pt.lon));
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      const pathRoute = () => {
        ctx.beginPath();
        for (let i = 0; i < screenPts.length; i++) {
          if (i === 0) ctx.moveTo(screenPts[i].x, screenPts[i].y);
          else ctx.lineTo(screenPts[i].x, screenPts[i].y);
        }
      };

      // Glow aura
      pathRoute();
      ctx.strokeStyle = theme.routeGlow;
      ctx.lineWidth = 14;
      ctx.stroke();

      // Deep casing
      pathRoute();
      ctx.strokeStyle = theme.routeCasing;
      ctx.lineWidth = 8.4;
      ctx.stroke();

      // Main Apple Maps navigation blue
      pathRoute();
      ctx.strokeStyle = theme.routeFill;
      ctx.lineWidth = 5.4;
      if (activeRoute.mode === "walking") ctx.setLineDash([1.5, 9]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Inner luminous highlight
      if (activeRoute.mode !== "walking") {
        pathRoute();
        ctx.strokeStyle = theme.routeInner;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // Start (A) and End (B) route endpoint badges
      const startPt = screenPts[0];
      const endPt = screenPts[screenPts.length - 1];
      const drawBadge = (pt, letter, fill) => {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 10, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = "#ffffff";
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.font = '700 11px "Segoe UI","Microsoft YaHei UI",sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(letter, pt.x, pt.y + 0.5);
      };
      drawBadge(startPt, "起", "#22c55e");
      drawBadge(endPt, "终", "#ff3b30");
      ctx.restore();
    }

    // 8. Geographic & City Labels with simple bounding-box collision avoidance
    const labelBoxes = [];
    const canPlaceLabel = (x, y, wBox, hBox) => {
      const x1 = x - wBox / 2;
      const y1 = y - hBox / 2;
      const x2 = x1 + wBox;
      const y2 = y1 + hBox;
      for (const b of labelBoxes) {
        if (x1 < b[2] && x2 > b[0] && y1 < b[3] && y2 > b[1]) return false;
      }
      labelBoxes.push([x1, y1, x2, y2]);
      return true;
    };

    const drawLabel = (text, x, y, font, fill, halo, priority = false) => {
      if (!text || x < -60 || x > width + 60 || y < -20 || y > height + 20) return;
      ctx.font = font;
      const tw = ctx.measureText(text).width + 10;
      const th = 16;
      if (!priority && !canPlaceLabel(x, y, tw, th)) return;
      if (priority) labelBoxes.push([x - tw / 2, y - th / 2, x + tw / 2, y + th / 2]);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = 3.2;
      ctx.lineJoin = "round";
      ctx.strokeStyle = halo;
      ctx.strokeText(text, x, y);
      ctx.fillStyle = fill;
      ctx.fillText(text, x, y);
    };

    // Park & Water feature labels at high zoom
    if (s.zoom >= 11.8) {
      for (const { cf } of visibleCities) {
        for (const wb of cf.water) {
          if (!wb.name || !wb.pts?.length) continue;
          const midLat = wb.pts.reduce((a, p) => a + p[0], 0) / wb.pts.length;
          const midLon = wb.pts.reduce((a, p) => a + p[1], 0) / wb.pts.length;
          const pt = project(midLat, midLon);
          drawLabel(wb.name, pt.x, pt.y, '600 11px "Segoe UI","Microsoft YaHei UI",sans-serif', theme.waterLabel, theme.labelHalo);
        }
        for (const pk of cf.parks) {
          if (!pk.name || !pk.pts?.length) continue;
          const midLat = pk.pts.reduce((a, p) => a + p[0], 0) / pk.pts.length;
          const midLon = pk.pts.reduce((a, p) => a + p[1], 0) / pk.pts.length;
          const pt = project(midLat, midLon);
          drawLabel(pk.name, pt.x, pt.y, '600 11px "Segoe UI","Microsoft YaHei UI",sans-serif', theme.parkLabel, theme.labelHalo);
        }
      }
    }

    // Major city labels at low-to-medium zoom
    if (s.zoom <= 11.4) {
      for (const c of CURATED_CITIES) {
        const pt = project(c.lat, c.lon);
        if (pt.x < -30 || pt.x > width + 30 || pt.y < -20 || pt.y > height + 20) continue;
        ctx.fillStyle = theme.label;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 2.8, 0, Math.PI * 2);
        ctx.fill();
        drawLabel(c.name, pt.x, pt.y - 11, '600 12px "Segoe UI","Microsoft YaHei UI",sans-serif', theme.label, theme.labelHalo);
      }
      if (s.zoom >= 4.2 && s.zoom <= 9.5) {
        for (const c of EXTRA_WORLD_CITIES) {
          const pt = project(c.lat, c.lon);
          drawLabel(c.name, pt.x, pt.y, '500 10.5px "Segoe UI","Microsoft YaHei UI",sans-serif', theme.labelSub, theme.labelHalo);
        }
      }
    }

    // 9. Clickable Glowing Apple Maps Teardrop Pins
    const hoveredId = rt.hoveredId || "";
    const screenPins = [];
    const places = allKnownPlaces(w);

    // Sort so selected & hovered & route endpoints draw last (on top)
    const pinPriority = p => {
      if (p.id === s.selectedId) return 4;
      if (p.id === hoveredId) return 3;
      if (activeRoute && (p.id === activeRoute.fromId || p.id === activeRoute.toId)) return 2;
      if (isFavoriteId(p.id)) return 1;
      return 0;
    };
    const ordered = places.slice().sort((a, b) => pinPriority(a) - pinPriority(b));

    for (const p of ordered) {
      const pt = project(p.lat, p.lon);
      if (pt.x < -28 || pt.x > width + 28 || pt.y < -28 || pt.y > height + 36) continue;
      const isSelected = p.id === s.selectedId;
      const isHovered = p.id === hoveredId;
      const isFav = isFavoriteId(p.id);
      const isRouteEnd = !!(activeRoute && (p.id === activeRoute.fromId || p.id === activeRoute.toId));

      // At very low world zoom (< 6), show only selected/favorites/route/first-per-city to avoid clutter
      if (s.zoom < 6.2 && !isSelected && !isFav && !isRouteEnd && !p.live) {
        const firstInCity = LANDMARKS.find(l => l.cityKey === p.cityKey);
        if (firstInCity && firstInCity.id !== p.id) continue;
      }

      const cat = CATEGORY_META[p.category] || CATEGORY_META.landmark;
      const pinColor = isSelected ? "#007aff" : cat.color;
      const hit = drawTeardropPin(ctx, pt.x, pt.y, pinColor, isSelected, isHovered, isFav, isRouteEnd);
      screenPins.push({ x: hit.cx, y: hit.cy, tipX: pt.x, tipY: pt.y, hitR: hit.hitR, place: p });

      if (s.zoom >= 9.4 || isSelected || isHovered || isRouteEnd) {
        drawLabel(
          p.name,
          pt.x,
          pt.y + 11,
          (isSelected || isHovered ? "700 12px " : "600 11px ") + '"Segoe UI","Microsoft YaHei UI",sans-serif',
          theme.label,
          theme.labelHalo,
          isSelected || isHovered
        );
      }
    }

    rt.screenPins = screenPins;
    rt.lastWidth = width;
    rt.lastHeight = height;
    runtimeMap.set(w, rt);

    ctx.restore();
    updateHudElements(w, s, rt);
  }

  function updateHudElements(w, s, rt) {
    if (!w?.el) return;
    const state = rt || runtimeMap.get(w) || {};
    const scale = computeScaleBar(s.centerLat, s.zoom);
    if (state.lastScaleLabel !== scale.label) {
      const scaleTxt = state.hudScaleTxt?.isConnected
        ? state.hudScaleTxt
        : (state.hudScaleTxt = $("[data-maps-scale-text]", w.el));
      if (scaleTxt && scaleTxt.textContent !== scale.label) scaleTxt.textContent = scale.label;
      state.lastScaleLabel = scale.label;
    }
    if (state.lastScalePx !== scale.px) {
      const scaleBar = state.hudScaleBar?.isConnected
        ? state.hudScaleBar
        : (state.hudScaleBar = $("[data-maps-scale-bar]", w.el));
      const wPx = scale.px + "px";
      if (scaleBar && scaleBar.style.width !== wPx) scaleBar.style.width = wPx;
      state.lastScalePx = scale.px;
    }
    const zoomStr = `${Math.round(s.zoom)}×`;
    if (state.lastZoomText !== zoomStr) {
      const zoomEl = state.hudZoomEl?.isConnected
        ? state.hudZoomEl
        : (state.hudZoomEl = $("[data-maps-zoom]", w.el));
      if (zoomEl && zoomEl.textContent !== zoomStr) zoomEl.textContent = zoomStr;
      state.lastZoomText = zoomStr;
    }
    const coordStr = fmtCoordShort(s.centerLat, s.centerLon);
    if (state.lastCoordText !== coordStr) {
      const coordEl = state.hudCoordEl?.isConnected
        ? state.hudCoordEl
        : (state.hudCoordEl = $("[data-maps-coords]", w.el));
      if (coordEl && coordEl.textContent !== coordStr) coordEl.textContent = coordStr;
      state.lastCoordText = coordStr;
    }
    runtimeMap.set(w, state);
  }

  function stopCameraAnim(w) {
    const rt = runtimeMap.get(w);
    if (rt?.animId && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(rt.animId);
      rt.animId = 0;
    }
    if (rt) {
      rt.targetZoom = null;
      rt.targetLat = null;
      rt.targetLon = null;
    }
  }

  function flyTo(w, targetLat, targetLon, targetZoom) {
    if (!w) return;
    const s = initState(w);
    const toLat = clampNum(targetLat, -MAX_LAT, MAX_LAT);
    const toLon = normalizeLon(targetLon);
    const toZoom = clampNum(targetZoom ?? s.zoom, MIN_ZOOM, MAX_ZOOM);

    stopCameraAnim(w);

    if (typeof requestAnimationFrame !== "function" || reduceMotionOn() || !w.el?.isConnected) {
      s.centerLat = toLat;
      s.centerLon = toLon;
      s.zoom = toZoom;
      renderCanvas(w);
      return;
    }

    const fromLat = s.centerLat;
    const fromLon = s.centerLon;
    const fromZoom = s.zoom;
    let dLon = toLon - fromLon;
    if (dLon > 180) dLon -= 360;
    else if (dLon < -180) dLon += 360;

    const startTs = performance.now();
    const duration = 380;
    const rt = runtimeMap.get(w) || {};
    rt.targetLat = toLat;
    rt.targetLon = toLon;
    rt.targetZoom = toZoom;

    const step = now => {
      if (!w.el?.isConnected) {
        rt.animId = 0;
        rt.targetZoom = null;
        return;
      }
      const t = clampNum((now - startTs) / duration, 0, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      s.centerLat = fromLat + (toLat - fromLat) * ease;
      s.centerLon = normalizeLon(fromLon + dLon * ease);
      s.zoom = fromZoom + (toZoom - fromZoom) * ease;
      renderCanvas(w);
      if (t < 1) {
        rt.animId = requestAnimationFrame(step);
      } else {
        rt.animId = 0;
        rt.targetZoom = null;
        rt.targetLat = null;
        rt.targetLon = null;
      }
    };
    rt.animId = requestAnimationFrame(step);
    runtimeMap.set(w, rt);
  }

  // ==================== Search & Routing Workflows ====================

  function renderSearchDropdown(query, liveItems = null, loading = false) {
    const q = String(query || "").trim();
    if (!q) return "";
    const rows = [];

    if (Array.isArray(liveItems) && liveItems.length) {
      liveItems.forEach((p, idx) => {
        const sub = [p.city, p.country].filter(Boolean).join(" · ") || p.address;
        rows.push(`<button type="button" class="maps-sr-row" data-do="mapsSelect:nom@${idx}">
          <span class="maps-sr-dot" style="background:${(CATEGORY_META[p.category] || CATEGORY_META.live).color}"></span>
          <span class="maps-sr-main"><b>${esc(p.name)}</b><small>${esc(sub)}</small></span>
          <span class="maps-sr-tag live">OSM</span>
        </button>`);
      });
    } else {
      const localMatches = searchOfflinePlaces(q);
      for (const p of localMatches) {
        const cat = CATEGORY_META[p.category] || CATEGORY_META.landmark;
        rows.push(`<button type="button" class="maps-sr-row" data-do="mapsSelect:${esc(p.id)}">
          <span class="maps-sr-dot" style="background:${cat.color}"></span>
          <span class="maps-sr-main"><b>${esc(p.name)}</b><small>${esc(p.city)} · ${esc(cat.label)}</small></span>
          <span class="maps-sr-tag">${esc(p.city)}</span>
        </button>`);
      }
    }

    if (loading) {
      rows.push(`<div class="maps-sr-hint">${icon("globe", 13)}<span>正在 OpenStreetMap 检索全球地点…</span></div>`);
    } else if (!rows.length) {
      rows.push(`<div class="maps-sr-hint">${icon("search", 13)}<span>未找到「${esc(q)}」${isLiveAllowed() ? "" : "（离线内置 24 个地标）"}</span></div>`);
    }
    return rows.join("");
  }

  function cancelPendingSearch() {
    clearTimeout(searchTimer);
    searchTimer = null;
    searchSeq++;
  }

  function scheduleLiveSearch(query, w) {
    cancelPendingSearch();
    const seq = searchSeq;
    const q = String(query || "").trim();
    if (!q || !isLiveAllowed()) return;

    searchTimer = setTimeout(async () => {
      searchTimer = null;
      if (seq !== searchSeq || !isLiveAllowed() || String(w?.state?.query || "").trim() !== q) return;
      const box = $(".maps-search-results", w?.el);
      if (box) {
        box.hidden = false;
        box.innerHTML = renderSearchDropdown(q, null, true);
      }
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=6&accept-language=zh-CN&q=${encodeURIComponent(q)}`;
      const json = await liveFetchJson(url, 12000);
      if (seq !== searchSeq || !isLiveAllowed() || String(w?.state?.query || "").trim() !== q) return;
      const parsed = parseNominatimResults(json);
      lastSearchResults = parsed;

      const curBox = $(".maps-search-results", w?.el);
      if (curBox && String(w?.state?.query || "").trim() === q) {
        curBox.hidden = false;
        curBox.innerHTML = renderSearchDropdown(q, parsed.length ? parsed : null, false);
      }
    }, 320);
  }

  async function calculateRoute(w, fromId, toId, mode) {
    const win = ensureMapsWin(w);
    if (!win) return null;
    const s = initState(win);
    const fromPlace = getPlaceById(fromId || s.routeFrom, win) || LANDMARKS[0];
    const toPlace = getPlaceById(toId || s.routeTo, win) || LANDMARKS[2];

    if (fromPlace.id === toPlace.id) {
      safeToast("起点与终点相同，请选择不同地点。");
      return null;
    }

    s.routeFrom = fromPlace.id;
    s.routeTo = toPlace.id;
    s.routeMode = mode === "walking" ? "walking" : "driving";
    s.sideTab = "route";
    s.routeError = "";

    const seq = ++routeSeq;
    const straight = haversineMeters(fromPlace.lat, fromPlace.lon, toPlace.lat, toPlace.lon);

    // Offline or transcontinental (>2500km) -> immediate deterministic route
    if (!isLiveAllowed() || straight > 2500000) {
      const route = buildOfflineRoute(fromPlace, toPlace, s.routeMode);
      s.route = route;
      s.routeLoading = false;
      const rt = runtimeMap.get(win);
      const cam = fitBoundsCamera(route.points, rt?.lastWidth || 580, rt?.lastHeight || 400);
      s.centerLat = cam.lat;
      s.centerLon = cam.lon;
      s.zoom = cam.zoom;
      safeDraw(win);
      safeSignal("mapsRoute", `${fromPlace.name}->${toPlace.name}`);
      return route;
    }

    // Online: query real OSRM public router
    s.routeLoading = true;
    safeDraw(win);

    const profile = s.routeMode === "walking" ? "foot" : "driving";
    const url = `https://router.project-osrm.org/route/v1/${profile}/${fromPlace.lon.toFixed(6)},${fromPlace.lat.toFixed(6)};${toPlace.lon.toFixed(6)},${toPlace.lat.toFixed(6)}?overview=full&geometries=geojson&steps=true`;

    const json = await liveFetchJson(url, 15000);
    if (seq !== routeSeq) return null;

    let route = parseOsrmRoute(json, fromPlace, toPlace, s.routeMode);
    if (!route) {
      route = buildOfflineRoute(fromPlace, toPlace, s.routeMode);
    }

    s.route = route;
    s.routeLoading = false;
    const rt = runtimeMap.get(win);
    const cam = fitBoundsCamera(route.points, rt?.lastWidth || 580, rt?.lastHeight || 400);
    s.centerLat = cam.lat;
    s.centerLon = cam.lon;
    s.zoom = cam.zoom;
    safeDraw(win);
    safeSignal("mapsRoute", `${fromPlace.name}->${toPlace.name}`);
    return route;
  }

  // ==================== View Rendering ====================

  function renderPlaceCard(w, s) {
    if (!s.cardOpen || !s.selectedId) return "";
    const p = getPlaceById(s.selectedId, w);
    if (!p) return "";
    const cat = CATEGORY_META[p.category] || CATEGORY_META.landmark;
    const fav = isFavoriteId(p.id);

    return `<aside class="maps-place-card" role="region" aria-label="${esc(p.name)} 地点详情">
      <div class="maps-pc-top">
        <span class="maps-pc-badge" style="--cat:${cat.color}">
          <i></i>${esc(cat.label)}
        </span>
        ${p.live ? '<span class="maps-pc-live">OSM 实时</span>' : ""}
        <span class="grow"></span>
        <button type="button" class="maps-pc-close" data-do="mapsCloseCard" aria-label="关闭地点卡片">${icon("x", 13)}</button>
      </div>
      <h3 class="maps-pc-title">${esc(p.name)}</h3>
      <p class="maps-pc-addr">${esc(p.address)}</p>
      ${p.desc ? `<p class="maps-pc-desc">${esc(p.desc)}</p>` : ""}
      <div class="maps-pc-coords">
        <span>${icon("pin", 12)}<b>${esc(fmtCoordShort(p.lat, p.lon))}</b></span>
        <button type="button" class="maps-pc-copy" data-do="mapsCopyCoords" title="拷贝坐标" aria-label="拷贝坐标">${icon("copy", 12)}</button>
      </div>
      <div class="maps-pc-actions">
        <button type="button" class="primary maps-pc-btn" data-do="mapsRouteTo:${esc(p.id)}">${icon("corner-up-right", 14)}<span>路线</span></button>
        <button type="button" class="soft maps-pc-btn ${fav ? "is-fav" : ""}" data-do="mapsFavToggle:${esc(p.id)}" aria-pressed="${fav}">${icon("star", 14)}<span>${fav ? "已收藏" : "收藏"}</span></button>
      </div>
      <div class="maps-pc-web">
        <button type="button" class="maps-web-link" data-do="mapsOpenWeb:osm">${icon("move-up-right", 12)}<span>在真实地图网页打开</span></button>
        <button type="button" class="maps-web-link secondary" data-do="mapsOpenWeb:amap">${icon("globe", 12)}<span>高德地图</span></button>
      </div>
    </aside>`;
  }

  function renderExploreSidebar(w, s) {
    const favs = ensureFavorites();
    const activeGuide = s.activeGuide ? CURATED_GUIDES.find(g => g.id === s.activeGuide) : null;

    if (activeGuide) {
      const items = activeGuide.placeIds.map(id => LANDMARK_BY_ID.get(id)).filter(Boolean);
      return `<div class="maps-guide-detail">
        <button type="button" class="maps-back-btn" data-do="mapsCloseGuide">${icon("chevron-left", 14)}<span>返回精选指南</span></button>
        <div class="maps-guide-hero" style="background:${activeGuide.accent}">
          <span class="maps-guide-ic">${icon(activeGuide.glyph, 18)}</span>
          <div>
            <strong>${esc(activeGuide.title)}</strong>
            <small>${esc(activeGuide.subtitle)} · ${items.length} 个地点</small>
          </div>
        </div>
        <div class="maps-list">
          ${items.map(p => {
            const cat = CATEGORY_META[p.category] || CATEGORY_META.landmark;
            const cur = p.id === s.selectedId;
            return `<button type="button" class="maps-item-row ${cur ? "current" : ""}" data-do="mapsSelect:${esc(p.id)}">
              <span class="maps-item-dot" style="background:${cat.color}"></span>
              <span class="maps-item-meta"><b>${esc(p.name)}</b><small>${esc(p.city)} · ${esc(cat.label)}</small></span>
              ${icon("chevron-right", 13)}
            </button>`;
          }).join("")}
        </div>
      </div>`;
    }

    const favHtml = favs.length
      ? `<div class="maps-list">${favs.map(p => {
          const cat = CATEGORY_META[p.category] || CATEGORY_META.landmark;
          const cur = p.id === s.selectedId;
          return `<div class="maps-fav-wrap">
            <button type="button" class="maps-item-row ${cur ? "current" : ""}" data-do="mapsSelect:${esc(p.id)}">
              <span class="maps-item-dot" style="background:${cat.color}"></span>
              <span class="maps-item-meta"><b>${esc(p.name)}</b><small>${esc(p.city || p.address)}</small></span>
            </button>
            <button type="button" class="maps-fav-del" data-do="mapsFavToggle:${esc(p.id)}" title="取消收藏" aria-label="取消收藏 ${esc(p.name)}">${icon("x", 11)}</button>
          </div>`;
        }).join("")}</div>`
      : `<div class="maps-empty-hint">${icon("star", 13)}<span>点击地点卡片上的星标即可收藏</span></div>`;

    const guidesHtml = CURATED_GUIDES.map(g => `
      <button type="button" class="maps-guide-card" data-do="mapsGuide:${esc(g.id)}" style="--gbg:${g.accent}">
        <span class="maps-guide-ic">${icon(g.glyph, 16)}</span>
        <span class="maps-guide-meta">
          <b>${esc(g.title)}</b>
          <small>${esc(g.subtitle)}</small>
        </span>
        <span class="maps-guide-count">${g.placeIds.length}</span>
      </button>
    `).join("");

    const citiesHtml = CURATED_CITIES.map(c => `
      <button type="button" class="maps-city-chip" data-do="mapsCity:${esc(c.key)}">${esc(c.name)}</button>
    `).join("");

    return `
      <section class="maps-sec">
        <header class="maps-sec-hd">${icon("star", 12)}<span>个人收藏</span><small>${favs.length}</small></header>
        ${favHtml}
      </section>
      <section class="maps-sec">
        <header class="maps-sec-hd">${icon("book-open", 12)}<span>精选指南</span><small>${CURATED_GUIDES.length}</small></header>
        <div class="maps-guides">${guidesHtml}</div>
      </section>
      <section class="maps-sec">
        <header class="maps-sec-hd">${icon("globe", 12)}<span>热门城市</span><small>${CURATED_CITIES.length}</small></header>
        <div class="maps-city-grid">${citiesHtml}</div>
      </section>
    `;
  }

  function renderRouteSidebar(w, s) {
    const places = allKnownPlaces(w);
    const optionsFor = selectedId =>
      places
        .map(p => `<option value="${esc(p.id)}" ${p.id === selectedId ? "selected" : ""}>${esc(p.city ? `${p.city} · ${p.name}` : p.name)}</option>`)
        .join("");

    const route = s.route;
    let resultHtml = "";

    if (s.routeLoading) {
      resultHtml = `<div class="maps-route-loading">${icon("rotate-cw", 15)}<span>正在规划实时路线…</span></div>`;
    } else if (route) {
      const stepsHtml = (route.steps || []).map((st, idx) => `
        <button type="button" class="maps-step-row" data-do="mapsFocusStep:${idx}">
          <span class="maps-step-num">${idx + 1}</span>
          <span class="maps-step-body">
            <b>${esc(st.text)}</b>
            ${st.distance > 0 ? `<small>${esc(fmtDistance(st.distance))}</small>` : ""}
          </span>
        </button>
      `).join("");

      resultHtml = `<div class="maps-route-summary">
        <div class="maps-rs-head">
          <div class="maps-rs-metrics">
            <strong>${esc(fmtDuration(route.durationSeconds))}</strong>
            <span>${esc(fmtDistance(route.distanceMeters))}</span>
          </div>
          <span class="maps-rs-tag ${route.live ? "live" : "offline"}">${esc(route.live ? "实时 · OSRM" : route.source)}</span>
        </div>
        <div class="maps-rs-sub">${esc(route.fromName)} → ${esc(route.toName)}</div>
        <div class="maps-rs-actions">
          <button type="button" class="soft maps-rs-clear" data-do="mapsClearRoute">${icon("trash-2", 12)}<span>清除路线</span></button>
        </div>
      </div>
      <div class="maps-steps-list">${stepsHtml}</div>`;
    } else {
      resultHtml = `<section class="maps-sec">
        <header class="maps-sec-hd">${icon("corner-up-right", 12)}<span>快速示例路线</span></header>
        <div class="maps-list">
          ${ROUTE_PRESETS.map(pr => `
            <button type="button" class="maps-item-row" data-do="mapsPresetRoute:${esc(pr.from)}@${esc(pr.to)}">
              <span class="maps-item-dot" style="background:#007aff"></span>
              <span class="maps-item-meta"><b>${esc(pr.label)}</b><small>${esc(pr.sub)}</small></span>
              ${icon("chevron-right", 13)}
            </button>
          `).join("")}
        </div>
      </section>`;
    }

    return `<div class="maps-route-panel">
      <div class="maps-route-form">
        <div class="maps-route-row">
          <span class="maps-route-pin start">起</span>
          <select class="maps-route-select" data-input="mapsFrom" data-maps-from aria-label="选择起点">${optionsFor(s.routeFrom)}</select>
        </div>
        <div class="maps-route-row">
          <span class="maps-route-pin end">终</span>
          <select class="maps-route-select" data-input="mapsTo" data-maps-to aria-label="选择终点">${optionsFor(s.routeTo)}</select>
        </div>
        <div class="maps-route-controls">
          <div class="maps-mode-seg" role="group" aria-label="出行方式">
            <button type="button" data-do="mapsRouteMode:driving" class="${s.routeMode === "driving" ? "on" : ""}" aria-pressed="${s.routeMode === "driving"}">驾车</button>
            <button type="button" data-do="mapsRouteMode:walking" class="${s.routeMode === "walking" ? "on" : ""}" aria-pressed="${s.routeMode === "walking"}">步行</button>
          </div>
          <button type="button" class="soft maps-swap-btn" data-do="mapsSwapRoute" title="交换起终点" aria-label="交换起终点">${icon("arrow-down-up", 13)}</button>
        </div>
        <button type="button" class="primary maps-go-btn" data-do="mapsCalcRoute">${icon("corner-up-right", 14)}<span>开始规划路线</span></button>
      </div>
      ${resultHtml}
    </div>`;
  }

  function view(w) {
    const s = initState(w);
    const live = isLiveAllowed();
    const scaleInfo = computeScaleBar(s.centerLat, s.zoom);
    const searchHtml = s.query.trim() ? renderSearchDropdown(s.query, null, false) : "";
    const sideBody = s.sideTab === "route" ? renderRouteSidebar(w, s) : renderExploreSidebar(w, s);

    return `<div class="split maps-split ${s.hideSide ? "no-side" : ""}">
      <aside class="maps-aside">
        <header class="titlebar maps-side-bar">
          ${traffic()}
          <b>地图</b>
          <span class="grow"></span>
          <span class="maps-mode-dot ${live ? "live" : "offline"}" title="${live ? "实时联网已开启" : "离线矢量地图"}"></span>
        </header>
        <div class="maps-search-wrap">
          <label class="searchbox maps-searchbox">
            ${icon("search", 14)}
            <input data-input="mapsSearch" placeholder="${live ? "搜索全球地点或地标…" : "搜索内置 24 个地标…"}" aria-label="搜索地图地点" value="${esc(s.query)}" autocomplete="off" spellcheck="false">
            <button type="button" class="maps-search-clear" data-do="mapsClearSearch" aria-label="清除搜索" ${s.query ? "" : "hidden"}>${icon("x", 12)}</button>
          </label>
          <div class="maps-search-results" ${s.query.trim() ? "" : "hidden"}>${searchHtml}</div>
        </div>
        <div class="maps-side-tabs" role="tablist" aria-label="地图侧栏视图">
          <button type="button" role="tab" data-do="mapsTab:explore" class="${s.sideTab === "explore" ? "on" : ""}" aria-selected="${s.sideTab === "explore"}">${icon("compass", 13)}<span>探索</span></button>
          <button type="button" role="tab" data-do="mapsTab:route" class="${s.sideTab === "route" ? "on" : ""}" aria-selected="${s.sideTab === "route"}">${icon("corner-up-right", 13)}<span>路线规划</span></button>
        </div>
        <div class="maps-side-body scroll">${sideBody}</div>
      </aside>
      <section class="maps-main style-${esc(s.style)}">
        <header class="titlebar maps-main-bar">
          ${traffic()}
          ${button("mapsSidebar", s.hideSide ? "显示边栏" : "隐藏边栏", "panel-left", "", "tool maps-tb-btn")}
          <span class="maps-status-pill ${live ? "live" : "offline"}">
            <i class="maps-dot"></i>
            <span>${live ? "实时 · OSM / OSRM" : "离线矢量地图"}</span>
          </span>
          <span class="grow"></span>
          <div class="maps-style-seg" role="group" aria-label="地图样式">
            <button type="button" data-do="mapsStyle:explore" class="${s.style === "explore" ? "on" : ""}" aria-pressed="${s.style === "explore"}">探索</button>
            <button type="button" data-do="mapsStyle:driving" class="${s.style === "driving" ? "on" : ""}" aria-pressed="${s.style === "driving"}">驾车</button>
            <button type="button" data-do="mapsStyle:satellite" class="${s.style === "satellite" ? "on" : ""}" aria-pressed="${s.style === "satellite"}">深色卫星</button>
          </div>
        </header>
        <div class="maps-stage">
          <canvas class="maps-canvas" aria-label="交互式矢量地图"></canvas>
          <div class="maps-hud-tr">
            <button type="button" class="maps-hud-pill maps-compass-btn" data-do="mapsRecenter" title="正北朝上并居中" aria-label="指北针与居中">
              <span class="maps-compass-n">N</span>
              ${icon("compass", 14)}
            </button>
            <button type="button" class="maps-hud-pill maps-recenter-btn" data-do="mapsRecenter" title="回到居中位置" aria-label="回到居中位置">
              ${icon("focus", 14)}
            </button>
          </div>
          <div class="maps-hud-br">
            <div class="maps-zoom-group" role="group" aria-label="缩放控制">
              <button type="button" data-do="mapsZoom:in" title="放大" aria-label="放大地图">${icon("plus", 14)}</button>
              <span class="maps-zoom-val" data-maps-zoom>${Math.round(s.zoom)}×</span>
              <button type="button" data-do="mapsZoom:out" title="缩小" aria-label="缩小地图">${icon("minus", 14)}</button>
            </div>
          </div>
          <div class="maps-hud-bl">
            <div class="maps-scale-pill">
              <span class="maps-scale-label" data-maps-scale-text>${esc(scaleInfo.label)}</span>
              <span class="maps-scale-bar" data-maps-scale-bar style="width:${scaleInfo.px}px"></span>
            </div>
            <span class="maps-coord-pill" data-maps-coords>${esc(fmtCoordShort(s.centerLat, s.centerLon))}</span>
          </div>
          ${renderPlaceCard(w, s)}
        </div>
      </section>
    </div>`;
  }

  // ==================== Canvas Interaction Wiring (`prepareMaps`) ====================

  function hitTestPin(w, sx, sy) {
    const rt = runtimeMap.get(w);
    const pins = rt?.screenPins;
    if (!Array.isArray(pins) || !pins.length) return null;
    // Reverse order so top-most rendered pin wins
    for (let i = pins.length - 1; i >= 0; i--) {
      const p = pins[i];
      const dHead = Math.hypot(sx - p.x, sy - p.y);
      const dTip = Math.hypot(sx - p.tipX, sy - p.tipY);
      if (dHead <= p.hitR || dTip <= p.hitR * 0.85) return p.place;
    }
    return null;
  }

  function prepare(w) {
    if (!w || w.app !== "maps" || !w.el) return;
    initState(w);
    const canvas = $(".maps-canvas", w.el);
    const stage = $(".maps-stage", w.el);
    if (!canvas || !stage) return;

    const prevRt = runtimeMap.get(w) || {};
    if (prevRt.observer) {
      prevRt.observer.disconnect();
      prevRt.observer = null;
    }
    if (prevRt.renderRaf && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(prevRt.renderRaf);
      prevRt.renderRaf = 0;
    }
    prevRt.canvas = canvas;
    prevRt.ctx = null;
    prevRt.oceanGrad = null;
    prevRt.oceanGradKey = "";
    prevRt.cssWidth = 0;
    prevRt.cssHeight = 0;
    prevRt.hudScaleTxt = null;
    prevRt.hudScaleBar = null;
    prevRt.hudZoomEl = null;
    prevRt.hudCoordEl = null;
    prevRt.lastScaleLabel = null;
    prevRt.lastScalePx = null;
    prevRt.lastZoomText = null;
    prevRt.lastCoordText = null;
    runtimeMap.set(w, prevRt);

    if (!canvas.dataset.mapsBound) {
      canvas.dataset.mapsBound = "1";

      canvas.addEventListener("pointerdown", e => {
        if (e.button !== 0) return;
        const s = initState(w);
        stopCameraAnim(w);
        const startX = e.clientX;
        const startY = e.clientY;
        const startCenter = latLonToWorld(s.centerLat, s.centerLon, s.zoom);
        let dragged = false;

        canvas.classList.add("dragging");
        try { canvas.setPointerCapture(e.pointerId); } catch {}

        const onMove = ev => {
          if (ev.pointerId !== e.pointerId) return;
          const dx = ev.clientX - startX;
          const dy = ev.clientY - startY;
          if (!dragged && Math.hypot(dx, dy) >= 5) dragged = true;
          if (!dragged) return;
          const next = worldToLatLon(startCenter.x - dx, startCenter.y - dy, s.zoom);
          s.centerLat = next.lat;
          s.centerLon = next.lon;
          scheduleRender(w);
        };

        const onUp = ev => {
          if (ev.pointerId !== e.pointerId) return;
          canvas.classList.remove("dragging");
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          window.removeEventListener("pointercancel", onUp);
          try { canvas.releasePointerCapture(e.pointerId); } catch {}

          if (!dragged && ev.type === "pointerup") {
            const rect = canvas.getBoundingClientRect();
            const sx = ev.clientX - rect.left;
            const sy = ev.clientY - rect.top;
            const hit = hitTestPin(w, sx, sy);
            if (hit) {
              selectPlace(w, hit, false);
            }
          }
        };

        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
        window.addEventListener("pointercancel", onUp);
      });

      canvas.addEventListener("pointermove", e => {
        if (canvas.classList.contains("dragging")) return;
        const sx = e.offsetX;
        const sy = e.offsetY;
        const hit = hitTestPin(w, sx, sy);
        const rt = runtimeMap.get(w) || {};
        const nextHover = hit ? hit.id : "";
        const wantCursor = hit ? "pointer" : "grab";
        if (canvas.style.cursor !== wantCursor) canvas.style.cursor = wantCursor;
        if (nextHover !== (rt.hoveredId || "")) {
          rt.hoveredId = nextHover;
          runtimeMap.set(w, rt);
          scheduleRender(w);
        }
      });

      canvas.addEventListener("pointerleave", () => {
        const rt = runtimeMap.get(w);
        if (rt?.hoveredId) {
          rt.hoveredId = "";
          scheduleRender(w);
        }
      });

      canvas.addEventListener("wheel", e => {
        e.preventDefault();
        const s = initState(w);
        stopCameraAnim(w);
        const rt = runtimeMap.get(w) || {};
        let cw = rt.cssWidth;
        let ch = rt.cssHeight;
        let sx = e.offsetX;
        let sy = e.offsetY;
        if (!cw || !ch || e.target !== canvas) {
          const rect = canvas.getBoundingClientRect();
          cw = Math.max(160, Math.round(rect.width || canvas.clientWidth || 540));
          ch = Math.max(160, Math.round(rect.height || canvas.clientHeight || 380));
          rt.cssWidth = cw;
          rt.cssHeight = ch;
          sx = e.clientX - rect.left;
          sy = e.clientY - rect.top;
        }
        const anchor = screenToLatLon(sx, sy, s.centerLat, s.centerLon, s.zoom, cw, ch);
        const delta = e.deltaY < 0 ? 0.55 : -0.55;
        const nextZoom = clampNum(s.zoom + delta, MIN_ZOOM, MAX_ZOOM);
        if (Math.abs(nextZoom - s.zoom) < 0.001) return;
        s.zoom = nextZoom;
        // Keep the geographic point under cursor stationary
        const anchorW = latLonToWorld(anchor.lat, anchor.lon, s.zoom);
        const newCenter = worldToLatLon(anchorW.x - (sx - cw / 2), anchorW.y - (sy - ch / 2), s.zoom);
        s.centerLat = newCenter.lat;
        s.centerLon = newCenter.lon;
        scheduleRender(w);

        clearTimeout(wheelZoomSignalTimer);
        wheelZoomSignalTimer = setTimeout(() => {
          safeSignal("mapsZoom", Math.round(s.zoom));
        }, 200);
      }, { passive: false });

      canvas.addEventListener("dblclick", e => {
        const s = initState(w);
        const rt = runtimeMap.get(w) || {};
        let cw = rt.cssWidth;
        let ch = rt.cssHeight;
        let sx = e.offsetX;
        let sy = e.offsetY;
        if (!cw || !ch || e.target !== canvas) {
          const rect = canvas.getBoundingClientRect();
          cw = Math.max(160, Math.round(rect.width || canvas.clientWidth || 540));
          ch = Math.max(160, Math.round(rect.height || canvas.clientHeight || 380));
          sx = e.clientX - rect.left;
          sy = e.clientY - rect.top;
        }
        if (hitTestPin(w, sx, sy)) return;
        const target = screenToLatLon(sx, sy, s.centerLat, s.centerLon, s.zoom, cw, ch);
        const nextZoom = clampNum(s.zoom + 1.5, MIN_ZOOM, MAX_ZOOM);
        flyTo(w, target.lat, target.lon, nextZoom);
        safeSignal("mapsZoom", Math.round(nextZoom));
      });
    }

    if (typeof ResizeObserver === "function") {
      const rt = runtimeMap.get(w) || {};
      rt.observer = new ResizeObserver(entries => {
        const entry = entries[entries.length - 1];
        if (entry?.contentRect) {
          const nw = Math.max(160, Math.round(entry.contentRect.width));
          const nh = Math.max(160, Math.round(entry.contentRect.height));
          if (nw === rt.cssWidth && nh === rt.cssHeight) return;
          rt.cssWidth = nw;
          rt.cssHeight = nh;
          rt.oceanGrad = null;
          rt.oceanGradKey = "";
        } else {
          rt.cssWidth = 0;
          rt.cssHeight = 0;
        }
        if (canvas.isConnected) scheduleRender(w);
      });
      rt.observer.observe(canvas);
      runtimeMap.set(w, rt);
    }

    renderCanvas(w);
  }

  // ==================== Place Selection & Actions ====================

  function selectPlace(w, place, zoomToPlace = true) {
    const win = ensureMapsWin(w);
    if (!win || !place) return;
    const s = initState(win);
    const p = place.live ? registerCustomPlace(place, win) : place;
    s.selectedId = p.id;
    s.cardOpen = true;
    s.query = "";
    cancelPendingSearch();
    const targetZoom = zoomToPlace ? clampNum(p.zoom || 14.2, Math.max(s.zoom, 12.2), 15.6) : Math.max(s.zoom, 12.0);
    safeDraw(win);
    flyTo(win, p.lat, p.lon, targetZoom);
    safeSignal("mapsSelect", p.name);
  }

  function openExternalMap(w, provider) {
    const win = ensureMapsWin(w);
    const s = win ? initState(win) : { centerLat: DEFAULT_CENTER.lat, centerLon: DEFAULT_CENTER.lon, zoom: 13 };
    const place = win && s.selectedId ? getPlaceById(s.selectedId, win) : null;
    const lat = place ? place.lat : s.centerLat;
    const lon = place ? place.lon : s.centerLon;
    const z = Math.round(clampNum(s.zoom, 3, 17));
    const name = place ? place.name : "选定位置";

    const url =
      provider === "amap"
        ? `https://uri.amap.com/marker?position=${lon.toFixed(6)},${lat.toFixed(6)}&name=${encodeURIComponent(name)}`
        : `https://www.openstreetmap.org/?mlat=${lat.toFixed(6)}&mlon=${lon.toFixed(6)}#map=${z}/${lat.toFixed(6)}/${lon.toFixed(6)}`;

    if (typeof launch === "function" && typeof browse === "function") {
      browse(launch("safari"), url);
    } else {
      safeToast("将在 Safari 中打开：" + url);
    }
    return url;
  }

  function pickSmartOrigin(destPlace) {
    const sameCity = LANDMARKS.find(l => l.cityKey === destPlace.cityKey && l.id !== destPlace.id);
    if (sameCity) return sameCity.id;
    return destPlace.id === "bj-palace" ? "bj-birdnest" : "bj-palace";
  }

  function command(action, arg, w) {
    switch (action) {
      case "mapsSidebar": {
        const win = ensureMapsWin(w);
        if (!win) return true;
        const s = initState(win);
        s.hideSide = !s.hideSide;
        safeDraw(win);
        return true;
      }
      case "mapsTab": {
        const win = ensureMapsWin(w);
        if (!win) return true;
        const s = initState(win);
        s.sideTab = arg === "route" ? "route" : "explore";
        s.hideSide = false;
        s.query = "";
        cancelPendingSearch();
        safeDraw(win);
        return true;
      }
      case "mapsStyle": {
        const win = ensureMapsWin(w);
        if (!win) return true;
        const s = initState(win);
        const next = STYLE_META[arg] ? arg : "explore";
        s.style = next;
        safeDraw(win);
        safeSignal("mapsStyle", next);
        return true;
      }
      case "mapsZoom": {
        const win = ensureMapsWin(w);
        if (!win) return true;
        const s = initState(win);
        const rt = runtimeMap.get(win);
        const baseZ = Number.isFinite(rt?.targetZoom) ? rt.targetZoom : s.zoom;
        const baseLat = Number.isFinite(rt?.targetLat) ? rt.targetLat : s.centerLat;
        const baseLon = Number.isFinite(rt?.targetLon) ? rt.targetLon : s.centerLon;
        let next = baseZ;
        if (arg === "in") next = clampNum(baseZ + 1, MIN_ZOOM, MAX_ZOOM);
        else if (arg === "out") next = clampNum(baseZ - 1, MIN_ZOOM, MAX_ZOOM);
        else if (Number.isFinite(Number(arg))) next = clampNum(Number(arg), MIN_ZOOM, MAX_ZOOM);
        flyTo(win, baseLat, baseLon, next);
        safeSignal("mapsZoom", Math.round(next));
        return true;
      }
      case "mapsRecenter": {
        const win = ensureMapsWin(w);
        if (!win) return true;
        const s = initState(win);
        const p = getPlaceById(s.selectedId, win);
        if (p) {
          flyTo(win, p.lat, p.lon, clampNum(p.zoom || 13.5, 11.5, 15.2));
        } else {
          flyTo(win, DEFAULT_CENTER.lat, DEFAULT_CENTER.lon, DEFAULT_CENTER.zoom);
        }
        return true;
      }
      case "mapsSelect": {
        const win = ensureMapsWin(w);
        if (!win) return true;
        let place = null;
        if (String(arg || "").startsWith("nom@")) {
          const idx = Number(String(arg).slice(4));
          place = lastSearchResults[idx] || null;
          if (place) {
            const q = String(win.state?.query || "").trim();
            if (q) safeSignal("mapsSearch", q);
          }
        } else {
          place = getPlaceById(arg, win);
          const q = String(win.state?.query || "").trim();
          if (place && q) safeSignal("mapsSearch", q);
        }
        if (place) selectPlace(win, place, true);
        return true;
      }
      case "mapsCity": {
        const win = ensureMapsWin(w);
        if (!win) return true;
        const city = CURATED_CITIES.find(c => c.key === arg);
        if (!city) return true;
        const s = initState(win);
        const lead = LANDMARKS.find(l => l.cityKey === city.key);
        if (lead) s.selectedId = lead.id;
        s.cardOpen = false;
        flyTo(win, city.lat, city.lon, city.zoom);
        safeSignal("mapsSelect", city.name);
        return true;
      }
      case "mapsGuide": {
        const win = ensureMapsWin(w);
        if (!win) return true;
        const guide = CURATED_GUIDES.find(g => g.id === arg);
        if (!guide) return true;
        const s = initState(win);
        s.sideTab = "explore";
        s.activeGuide = guide.id;
        const pts = guide.placeIds.map(id => LANDMARK_BY_ID.get(id)).filter(Boolean);
        if (pts.length) {
          s.selectedId = pts[0].id;
          s.cardOpen = true;
          const rt = runtimeMap.get(win);
          const cam = fitBoundsCamera(pts, rt?.lastWidth || 580, rt?.lastHeight || 400);
          s.centerLat = cam.lat;
          s.centerLon = cam.lon;
          s.zoom = cam.zoom;
        }
        safeDraw(win);
        safeSignal("mapsSelect", guide.title);
        return true;
      }
      case "mapsCloseGuide": {
        const win = ensureMapsWin(w);
        if (!win) return true;
        initState(win).activeGuide = "";
        safeDraw(win);
        return true;
      }
      case "mapsCloseCard": {
        const win = ensureMapsWin(w);
        if (!win) return true;
        initState(win).cardOpen = false;
        safeDraw(win);
        return true;
      }
      case "mapsFavToggle": {
        const win = ensureMapsWin(w);
        const place = getPlaceById(arg || win?.state?.selectedId, win);
        if (!place) return true;
        const res = toggleFavorite(place);
        safeToast(res.added ? `已收藏「${place.name}」` : `已取消收藏「${place.name}」`);
        for (const mw of openMapsWins()) safeDraw(mw);
        return true;
      }
      case "mapsClearSearch": {
        const win = ensureMapsWin(w);
        if (!win) return true;
        const s = initState(win);
        s.query = "";
        cancelPendingSearch();
        const inp = $('[data-input="mapsSearch"]', win.el);
        if (inp) {
          inp.value = "";
          inp.focus();
        }
        const box = $(".maps-search-results", win.el);
        if (box) {
          box.innerHTML = "";
          box.hidden = true;
        }
        const clr = $(".maps-search-clear", win.el);
        if (clr) clr.hidden = true;
        return true;
      }
      case "mapsFocusSearch": {
        const win = ensureMapsWin(w);
        if (!win) return true;
        const s = initState(win);
        if (s.hideSide) {
          s.hideSide = false;
          safeDraw(win);
        }
        const inp = $('[data-input="mapsSearch"]', win.el);
        if (inp) {
          inp.focus();
          inp.select?.();
        }
        return true;
      }
      case "mapsRouteTo": {
        const win = ensureMapsWin(w);
        if (!win) return true;
        const s = initState(win);
        const dest = getPlaceById(arg || s.selectedId, win);
        if (!dest) return true;
        s.hideSide = false;
        s.sideTab = "route";
        const fromId =
          s.routeFrom && s.routeFrom !== dest.id && getPlaceById(s.routeFrom, win)
            ? s.routeFrom
            : pickSmartOrigin(dest);
        calculateRoute(win, fromId, dest.id, s.routeMode);
        return true;
      }
      case "mapsRouteMode": {
        const win = ensureMapsWin(w);
        if (!win) return true;
        const s = initState(win);
        s.routeMode = arg === "walking" ? "walking" : "driving";
        if (s.route) {
          calculateRoute(win, s.routeFrom, s.routeTo, s.routeMode);
        } else {
          safeDraw(win);
        }
        return true;
      }
      case "mapsSwapRoute": {
        const win = ensureMapsWin(w);
        if (!win) return true;
        const s = initState(win);
        const tmp = s.routeFrom;
        s.routeFrom = s.routeTo;
        s.routeTo = tmp;
        if (s.route) {
          calculateRoute(win, s.routeFrom, s.routeTo, s.routeMode);
        } else {
          safeDraw(win);
        }
        return true;
      }
      case "mapsRoute": {
        const win = ensureMapsWin(w);
        if (!win) return true;
        const s = initState(win);
        const raw = String(arg || "");
        if (raw.includes("@")) {
          const [fromId, toId] = raw.split("@");
          calculateRoute(win, fromId, toId, s.routeMode);
        } else if (raw) {
          return command("mapsRouteTo", raw, win);
        } else {
          calculateRoute(win, s.routeFrom, s.routeTo, s.routeMode);
        }
        return true;
      }
      case "mapsCalcRoute": {
        const win = ensureMapsWin(w);
        if (!win) return true;
        const s = initState(win);
        calculateRoute(win, s.routeFrom, s.routeTo, s.routeMode);
        return true;
      }
      case "mapsPresetRoute": {
        const win = ensureMapsWin(w);
        if (!win) return true;
        const [fromId, toId] = String(arg || "").split("@");
        if (!fromId || !toId) return true;
        const s = initState(win);
        calculateRoute(win, fromId, toId, s.routeMode);
        return true;
      }
      case "mapsClearRoute": {
        const win = ensureMapsWin(w);
        if (!win) return true;
        const s = initState(win);
        routeSeq++;
        s.route = null;
        s.routeLoading = false;
        safeDraw(win);
        return true;
      }
      case "mapsFocusStep": {
        const win = ensureMapsWin(w);
        if (!win) return true;
        const s = initState(win);
        const st = s.route?.steps?.[Number(arg)];
        if (st && Number.isFinite(st.lat) && Number.isFinite(st.lon)) {
          flyTo(win, st.lat, st.lon, Math.max(s.zoom, 14.4));
        }
        return true;
      }
      case "mapsOpenWeb": {
        openExternalMap(w, arg === "amap" ? "amap" : "osm");
        return true;
      }
      case "mapsCopyCoords": {
        const win = ensureMapsWin(w);
        const s = win ? initState(win) : DEFAULT_CENTER;
        const p = win && s.selectedId ? getPlaceById(s.selectedId, win) : null;
        const lat = p ? p.lat : s.centerLat;
        const lon = p ? p.lon : s.centerLon;
        const text = `${lat.toFixed(6)}, ${lon.toFixed(6)}`;
        if (typeof recordClip === "function") {
          recordClip({ text });
        } else if (typeof pushHostClipboard === "function") {
          pushHostClipboard(text);
        }
        try {
          if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(text).catch(() => {});
          }
        } catch {}
        safeToast(`已拷贝坐标 ${text}`);
        return true;
      }
      default:
        return false;
    }
  }

  function input(field, value, w) {
    const key = typeof field === "string" ? field : field?.dataset?.input;
    const win = ensureMapsWin(w || (typeof getWin === "function" && typeof Element !== "undefined" && field instanceof Element ? getWin(field) : null));
    if (!win) return false;
    const s = initState(win);
    const val = value !== undefined ? String(value) : String(field?.value ?? "");

    if (key === "mapsSearch") {
      s.query = val;
      const trimmed = val.trim();
      const box = $(".maps-search-results", win.el);
      const clr = $(".maps-search-clear", win.el);
      if (clr) clr.hidden = !val;
      if (box) {
        box.hidden = !trimmed;
        box.innerHTML = trimmed ? renderSearchDropdown(trimmed, null, false) : "";
      }
      if (trimmed) {
        safeSignal("mapsSearch", trimmed);
        if (isLiveAllowed()) scheduleLiveSearch(trimmed, win);
      } else {
        cancelPendingSearch();
      }
      return true;
    }

    if (key === "mapsFrom") {
      if (s.routeFrom !== val) {
        s.routeFrom = val;
      }
      return true;
    }

    if (key === "mapsTo") {
      if (s.routeTo !== val) {
        s.routeTo = val;
      }
      return true;
    }

    return false;
  }

  function menus(type, w) {
    const win = ensureMapsWin(w);
    const s = win ? initState(win) : { style: "explore", hideSide: false, selectedId: "", route: null };
    const hasSel = !!(win && s.selectedId && getPlaceById(s.selectedId, win));

    if (type === "file") {
      return [
        ["mapsOpenWeb:osm", "在 OpenStreetMap 中打开", "⇧⌘O", !hasSel],
        ["mapsOpenWeb:amap", "在高德地图网页中打开", "", !hasSel],
        null,
        ["mapsCopyCoords", "拷贝当前坐标", "⌥⌘C"]
      ];
    }
    if (type === "edit") {
      return [
        ["mapsFocusSearch", "搜索地点…", "⌘F"],
        ["mapsCopyCoords", "拷贝坐标", "⌥⌘C"]
      ];
    }
    if (type === "view") {
      return [
        ["mapsStyle:explore", (s.style === "explore" ? "✓　" : "") + "探索地图", "⌘1"],
        ["mapsStyle:driving", (s.style === "driving" ? "✓　" : "") + "驾车地图", "⌘2"],
        ["mapsStyle:satellite", (s.style === "satellite" ? "✓　" : "") + "深色卫星", "⌘3"],
        null,
        ["mapsZoom:in", "放大", "⌘+"],
        ["mapsZoom:out", "缩小", "⌘−"],
        ["mapsRecenter", "回到居中位置", "⌘0"],
        null,
        ["mapsSidebar", s.hideSide ? "显示边栏" : "隐藏边栏", "⌥⌘S"],
        ["mapsTab:route", "路线规划", "⌘R"],
        ["mapsClearRoute", "清除路线", "", !s.route]
      ];
    }
    return [];
  }

  // Scoped DOM listeners for keyboard convenience inside Maps search & route selects
  if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
    document.addEventListener("change", e => {
      const t = e.target;
      if (!t?.matches?.(".win.maps [data-maps-from], .win.maps [data-maps-to]")) return;
      const win = typeof getWin === "function" ? getWin(t) : null;
      if (!win || win.app !== "maps") return;
      const s = initState(win);
      if (t.hasAttribute("data-maps-from")) s.routeFrom = t.value;
      else if (t.hasAttribute("data-maps-to")) s.routeTo = t.value;
    });

    document.addEventListener("keydown", e => {
      if (e.isComposing || e.target?.dataset?.input !== "mapsSearch") return;
      const win = typeof getWin === "function" ? getWin(e.target) : null;
      if (!win || win.app !== "maps") return;
      if (e.key === "Enter") {
        const first = $(".maps-search-results .maps-sr-row", win.el);
        if (first) {
          e.preventDefault();
          e.stopPropagation();
          first.click();
        }
      } else if (e.key === "Escape" && e.target.value) {
        e.preventDefault();
        e.stopPropagation();
        command("mapsClearSearch", "", win);
      }
    });
  }

  return {
    view,
    command,
    input,
    prepare,
    menus,
    // Internal helpers exposed on _mapsPro for verification & diagnostics
    LANDMARKS,
    CURATED_GUIDES,
    latLonToWorld,
    worldToLatLon,
    latLonToScreen,
    screenToLatLon,
    haversineMeters,
    computeScaleBar,
    fitBoundsCamera,
    parseNominatimResults,
    parseOsrmRoute,
    buildOfflineRoute,
    searchOfflinePlaces,
    toggleFavorite,
    calculateRoute
  };
})();

function mapsView(w) { return _mapsPro.view(w); }
function mapsCommand(action, arg, w, el) { return _mapsPro.command(action, arg, w, el); }
function mapsInput(field, value, w) { return _mapsPro.input(field, value, w); }
function prepareMaps(w) { return _mapsPro.prepare(w); }
function mapsMenus(type, w) { return _mapsPro.menus(type, w); }
