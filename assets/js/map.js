/* =====================================================================
   翠微有信 · 城院地图导览（主界面）
   校园示意图 + 周边环境示意 + 地点导览卡；右下角/左下角打开文化手账（story.html）
   ===================================================================== */
(function () {
  'use strict';
  var SFX = window.CUIHUI_SFX || { play: function () {} };
  function sound(name) { try { SFX.play(name); } catch (e) {} }
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var BOX_W = 1440, BOX_H = 810, MAP_W = 858, MAP_H = 1024;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
  if (/[?&]touch=1\b/.test(location.search)) canHover = false;
  var touchMode = !canHover;
  var HINT_CAMPUS = touchMode ? '点标记看导览 · 单指拖动 / 双指缩放' : '点标记看导览 · 拖动 / 滚轮缩放';
  var HINT_AROUND = '点周边标记看景点 · 点中心校园图形返回校园导览';
  var artboard = $('#artboard'), mapViewport = $('#mapViewport'), mapWorld = $('#mapWorld');
  var mapPois = $('#mapPois'), mapView = $('#mapView'), aroundView = $('#aroundView'), aroundCampus = $('#aroundCampus');
  var aroundNodes = $('#aroundNodes'), mapControls = $('#mapControls'), infoPanel = $('#infoPanel');
  var mapHint = $('#mapHint');
  var storyWrap = $('#storyFrameWrap'), storyFrame = $('#storyFrame'), mapWipe = $('#mapWipe'), mapTour = $('#mapTour');
  var photoStage = $('#photoStage'), photoDeck = $('#photoDeck'), photoReal = $('#photoReal'), photoSticker = $('#photoSticker');
  var photoStickerWrap = $('#photoStickerWrap'), photoName = $('#photoName'), photoNo = $('#photoNo');
  var zooView = $('#zooView'), zooDeck = $('#zooDeck'), zooWindow = $('#zooWindow'), zooReal = $('#zooReal'), zooSpot = $('#zooSpot');
  var zooSticker = $('#zooSticker'), zooStickerWrap = $('#zooStickerWrap'), zooTabs = $('#zooTabs'), zooAnimals = $('#zooAnimals');
  var zooScenes = $('#zooScenes'), zooName = $('#zooName'), zooNo = $('#zooNo'), zooKind = $('#zooKind'), zooBadgeText = $('#zooBadgeText');
  var zooNoteText = $('#zooNoteText'), zooHint = $('#zooHint'), zooBack = $('#zooBack');
  var shihuView = $('#shihuView'), shihuDeck = $('#shihuDeck'), shihuWindow = $('#shihuWindow'), shihuReal = $('#shihuReal');
  var shihuSticker = $('#shihuSticker'), shihuStickerWrap = $('#shihuStickerWrap'), shihuTabs = $('#shihuTabs');
  var shihuName = $('#shihuName'), shihuNo = $('#shihuNo'), shihuKind = $('#shihuKind'), shihuBadgeText = $('#shihuBadgeText');
  var shihuNoteText = $('#shihuNoteText'), shihuHint = $('#shihuHint'), shihuBack = $('#shihuBack');
  var fitScale = 1;
  var MIN_SCALE = Math.min(BOX_W / MAP_W, BOX_H / MAP_H) * 0.94, MAX_SCALE = 3.6;
  var cam = { x: 0, y: 0, s: MIN_SCALE };
  var state = { mode: 'campus', selected: null, hoverPhoto: null, photoId: null, gateDismissed: false, frameOpen: false, zooOpen: false, zooId: 'flamingo', shihuOpen: false, shihuId: 'golden-bridge', storyLoaded: false, storyReady: false, storyPage: 'cover', transitioning: false };
  var storyAfterReady = null;
  var WIPE_COVER_MS = 340, WIPE_REVEAL_MS = 470;
  var zooTimer = null, zooBoopTimer = null;
  var shihuTimer = null, shihuBoopTimer = null;
  var zooSwipe = null, zooSwipedAt = 0, shihuSwipe = null, shihuSwipedAt = 0;

  var CATS = {
    landmark: { label: '地标', color: '#E8A33D' },
    scenery: { label: '风景', color: '#4D9EC2' },
    learn: { label: '学习', color: '#2064A9' },
    sport: { label: '运动', color: '#5C9E78' },
    life: { label: '生活', color: '#A63C31' },
    culture: { label: '文化', color: '#9276C4' },
    service: { label: '服务', color: '#C5892F' },
    shop: { label: '商圈', color: '#C05A3C' },
    zoo: { label: '动物', color: '#D9822B' },
    transit: { label: '交通', color: '#2064A9' }
  };

  var CAMPUS = [
    // ===== 建筑贴纸点位（素材：素材/作业素材；img 为透明底 PNG 切图，名称取自素材文件名） =====
    // 注：v6 起 cuiwei-library.png 与 sakura-river.png 的素材图已按确认结果对调。
    { id: 'library', type: 'building', name: '翠微图书馆', short: '翠微图书馆', glyph: '图', cat: 'landmark', x: 15.4, y: 43.4,
      img: 'assets/img/campus-assets/cuiwei-library.png', sub: '临湖书香 · 翠微有信的起点',
      photo: 'assets/img/landmarks/cuiwei-library.jpg', photoPos: '50% 50%', tilt: 7,
      introPhotos: [{ src: 'assets/img/landmarks/fan-zhongyan-statue.jpg', caption: '范仲淹雕像 · 翠微图书馆旁的人文一景' }],
      desc: '翠微图书馆是校园里最具辨识度的文化地标之一：通透的玻璃立面倒映在湖面上，与岸边绿树相映成趣，像一座安静浮在水上的书房。四时窗景的主视觉，正是从这里的湖光与书香出发。',
      tags: ['翠微图书馆', '临湖书房', '四时窗景'],
      note: '名称来自素材文件名；点位为示意，非学校官方测绘坐标。',
      storyPage: 'windows', storyLabel: '打开「四时窗景」文化手账' },
    // 位置：中央地标（landmark）正下方，与 landmark 同为 x:49.0，下移约 10% 地图高度（y 48.6 → 58.5）
    { id: 'sakura', type: 'building', name: '樱花河道', short: '樱花河道', glyph: '樱', cat: 'scenery', x: 49.0, y: 58.5,
      img: 'assets/img/campus-assets/sakura-river.png', sub: '樱花夹岸 · 临水亭廊',
      photo: 'assets/img/landmarks/sakura-river.jpg', photoPos: '50% 50%', tilt: -6,
      desc: '一池碧水、临水亭廊与岸边的樱花相映成景；春日里沿河散步，花影入水、书香作伴，是校园里最温柔的一段水岸风景。',
      tags: ['樱花河道', '樱花夹岸', '临水亭廊'],
      note: '名称来自素材文件名；点位为示意，非学校官方测绘坐标。',
      storyPage: 'scenery', storyLabel: '打开「校园风景」贴纸手账' },
    { id: 'zonghe', type: 'building', name: '综合楼', short: '综合楼', glyph: '综', cat: 'learn', x: 38.0, y: 46.2,
      img: 'assets/img/campus-assets/zonghe-building.png', sub: '教学、办公与公共服务',
      photo: 'assets/img/landmarks/zonghe-building.jpg', photoPos: '50% 55%', tilt: 5,
      desc: '白色立面与成排玻璃窗构成的综合楼，是校园里集教学、办公和公共服务于一体的综合建筑。干净利落的横向线条，也是平面插画里很有代表性的一幢楼。',
      tags: ['综合楼', '教学与办公', '现代立面'],
      note: '名称来自素材文件名；点位为示意，具体楼栋功能以学校官方信息为准。',
      storyPage: 'scenery', storyLabel: '打开「校园风景」贴纸手账' },
    { id: 'gym', type: 'building', name: '体育馆', short: '体育馆', glyph: '体', cat: 'sport', x: 58.5, y: 26.0,
      sub: '校园室内运动场馆',
      desc: '体育馆是校园里的室内运动场馆，体育课程、球类运动与日常锻炼常在这里展开。喜欢运动的同学，下课后不妨来这里动一动；具体场地开放与预约安排以学校通知为准。',
      tags: ['体育馆', '体育运动', '校园场馆'],
      note: '点位为示意；场馆功能与开放安排以学校官方通知为准。' },
    { id: 'international', type: 'building', name: '国际交流中心', short: '国际交流中心', glyph: '交', cat: 'learn', x: 60.8, y: 34.2,
      sub: '国际交流 · 校际合作',
      desc: '国际交流中心位于体育馆下方一点的红屋顶建筑，是学校开展国际交流、校际合作与相关访学活动的窗口。如需前往办事，请以学校官网公布的办公地点与时间为准。',
      tags: ['国际交流', '校际合作', '办事窗口'],
      note: '点位为示意；办公地点与开放时间以学校官方信息为准。' },
    { id: 'teaching', type: 'building', name: '教学楼', short: '教学楼', glyph: '教', cat: 'learn', x: 12.2, y: 27.0,
      sub: '日常上课与自习的教学楼群',
      photo: 'assets/img/landmarks/teaching-building.jpg', photoPos: '50% 50%',
      introPhotos: [{ src: 'assets/img/landmarks/teaching-building.jpg', caption: '教学楼 · 蓝天下的围合庭院与弧形台阶' }],
      desc: '教学楼群就在翠微图书馆上方，是日常上课与课间自习的主要空间。一栋栋教学楼围着庭院，楼间绿植与连廊串起了同学们每天往返教室的校园日常。',
      tags: ['教学楼', '课堂教学', '学习空间'],
      note: '点位为示意；楼栋编号与教室分布以学校官方信息为准。' },
    { id: 'diyishequ', type: 'building', name: '宿舍楼', short: '宿舍楼', glyph: '宿', cat: 'life', x: 77.0, y: 23.0,
      img: 'assets/img/campus-assets/dorm-1.png', sub: '第一社区 · 学生公寓',
      photo: 'assets/img/landmarks/dorm-1.jpg', photoPos: '50% 64%', tilt: -8,
      desc: '入口处挂着“第一社区”蓝色标识的宿舍楼，是城院人日常生活的重要一站：一排排阳台、空调机与楼下的绿树，构成了最熟悉的校园生活背景。',
      tags: ['宿舍楼', '第一社区', '生活区'],
      note: '楼内标识为“第一社区”；点位为示意。',
      storyPage: 'cover', storyLabel: '打开文化手账' },
    { id: 'activity', type: 'building', name: '学生活动中心', short: '学生活动中心', glyph: '活', cat: 'culture', x: 72.4, y: 40.0,
      img: 'assets/img/campus-assets/student-center.png', sub: '社团、演出与校园文化',
      photo: 'assets/img/landmarks/student-center.jpg', photoPos: '50% 50%', tilt: 7,
      desc: '圆形柱廊与玻璃幕墙构成的学生活动中心，是讲座、演出、社团活动与校园市集的主场；昆曲、评弹、非遗体验等校园文化活动，也常在这里与同学们相遇。',
      tags: ['学生活动中心', '社团文化', '校园活动'],
      note: '名称来自素材文件名；点位为示意，开放与活动安排以学校公告为准。',
      storyPage: 'culture', storyLabel: '打开「文化建设」文化手账' },
    { id: 'landmark', type: 'building', name: '中央地标', short: '中央地标', glyph: '标', cat: 'culture', x: 49.0, y: 48.6,
      img: 'assets/img/campus-assets/central-landmark.png', sub: '橙红色校园地标装置',
      photo: 'assets/img/landmarks/central-landmark.jpg', photoPos: '50% 50%', tilt: -6,
      desc: '橙红色的立体景观装置，两端是印章式的红色图形，中间由环形金属结构相连，像一枚放大的校园印记；鲜明的色彩让它在校园里格外醒目，也很适合作为合影背景。',
      tags: ['中央地标', '印章图形', '打卡点'],
      note: '名称来自素材文件名；点位为示意，非学校官方测绘坐标。',
      storyPage: 'culture', storyLabel: '打开「文化建设」文化手账' },
    { id: 'gate', type: 'building', name: '东大门', short: '东大门', glyph: '门', cat: 'service', x: 66.0, y: 82.0,
      img: 'assets/img/campus-assets/east-gate.png', sub: '双塔门柱与校园入口广场',
      photo: 'assets/img/landmarks/east-gate.jpg', photoPos: '50% 50%', tilt: 6,
      desc: '两座浅色门柱与入口广场组成的东大门，是新生报到、毕业合影和访客到校的第一站；从这里走进校园，也就走进了一封写给城院的“翠微来信”。',
      tags: ['东大门', '校园入口', '合影打卡'],
      note: '名称来自素材文件名；点位为示意，出入校园请以门岗实际开放安排为准。',
      storyPage: 'postcard', storyLabel: '打开「贴纸明信片」' },

    // ===== 区域点位 =====
    { id: 'lake', type: 'area', name: '翠微湖', short: '翠微湖', glyph: '湖', cat: 'scenery', x: 16.0, y: 58.0, pos: 'bottom',
      sub: '一湖春水，半部江南',
      photo: 'assets/img/landmarks/cuiwei-lake.jpg', photoPos: '50% 50%',
      introPhotos: [{ src: 'assets/img/landmarks/cuiwei-lake.jpg', caption: '翠微湖 · 垂柳、木栈道与湖对面的通透图书馆' }],
      desc: '翠微湖是校园最柔软的一角：垂柳、归燕与春水，把“山水之间的书房”托在湖面上；春天的窗景就取意于此。',
      tags: ['翠微湖', '垂柳归燕', '春湖·翠微春水'],
      note: '点位为示意；湖景为原创插画取意。',
      storyPage: 'windows', storyLabel: '打开「四时窗景」文化手账' },
    { id: 'water', type: 'area', name: '水岸步道', short: '水岸步道', glyph: '水', cat: 'scenery', x: 53.5, y: 68.5, pos: 'bottom',
      sub: '把湖区、教学区与运动场串起来',
      desc: '贯穿校园的滨水空间：水面、小桥与步道把湖区、教学区和运动场串联起来，是课间散步、傍晚慢跑与社团拍照的公共客厅。',
      tags: ['滨水步道', '小桥', '公共空间'],
      note: '点位为示意位置，非学校官方平面图。',
      storyPage: 'windows', storyLabel: '打开「四时窗景」文化手账' },
    { id: 'track', type: 'area', name: '田径场 · 运动区', short: '田径场', glyph: '跑', cat: 'sport', x: 62.5, y: 55.0, pos: 'bottom',
      photo: 'assets/img/landmarks/track.jpg', photoPos: '50% 50%', tilt: -7, stickerW: 136, img: 'assets/img/campus-assets/track-sticker.png',
      sub: '晨跑、校运会与傍晚散步',
      desc: '红色环形跑道与绿色足球场，是校运会、体育课、晨跑与傍晚散步的主场；具体场地开放时间以学校安排为准。',
      tags: ['田径场', '足球场', '运动区'],
      note: '点位为示意位置，非学校官方平面图。' },
    { id: 'garden', type: 'area', name: '园林绿地 · 文化空间', short: '园林绿地', glyph: '园', cat: 'culture', x: 88.0, y: 55.5, pos: 'bottom',
      sub: '校园里的苏式园林角落',
      desc: '亭台、曲水、花木与苏式园林式的校园景观，呼应“四时窗景”里的夏园与苏式花窗；非遗、昆曲、评弹与校园文化活动，也在这里与日常相遇。',
      tags: ['苏式园林', '四时窗景', '校园文化'],
      note: '点位为示意位置；文化内容详见文化手账「文化建设」页。',
      storyPage: 'culture', storyLabel: '打开「文化建设」文化手账' }
  ];

  var AROUND = [
    { id: 'shihu', name: '石湖景区', sub: '国家级太湖风景名胜区 · 紧邻学校', glyph: '湖', cat: 'scenery', x: 22.9, y: 29.6, pos: 'bottom', special: 'shihu',
      desc: '石湖景区紧邻学校，是国家级太湖风景名胜区的一部分。湖边漫步、骑行，看行春桥与“石湖串月”，也是“四时窗景·秋山”的灵感来源。',
      tags: ['石湖', '行春桥', '石湖串月'],
      note: '位置关系为示意；景区开放与游览信息以官方发布为准。',
      storyPage: 'windows', storyLabel: '打开「四时窗景」文化手账' },
    { id: 'shangfang', name: '上方山国家森林公园', sub: '毗邻学校的城市山林', glyph: '山', cat: 'scenery', x: 17.4, y: 61.7, pos: 'bottom',
      desc: '学校毗邻上方山与石湖；山脊上的楞伽塔是校园推窗可见的天然底图，也是“四时窗景·秋山”里的七层塔影。',
      tags: ['上方山', '楞伽塔', '城市山林'],
      note: '位置关系为示意；登山与景区开放信息以官方发布为准。',
      storyPage: 'windows', storyLabel: '打开「四时窗景」文化手账' },
    { id: 'zoo', name: '上方山森林动物世界', sub: '森林里的邻居 · 动物贴纸图鉴', glyph: '兽', cat: 'zoo', x: 27.5, y: 68.5, pos: 'bottom', special: 'zoo',
      desc: '上方山森林动物世界是学校周边的自然课堂：入口木门、游船码头、观景湖、游客中心、森林栈道与远山塔影，还有大象、长颈鹿、火烈鸟等动物朋友。',
      tags: ['动物贴纸册', '园内实拍', '手绘贴纸'],
      note: '点位为示意；动物园位于上方山景区周边，开放与场馆信息以官方发布为准。' },
    { id: 'wanda', name: '万达广场', sub: '石湖公园旁 · 逛街与觅食', glyph: '万', cat: 'shop', x: 41.0, y: 21.0, pos: 'bottom',
      desc: '石湖公园旁的万达广场，是课后逛街、看电影和找小吃的热闹去处。想吃点简餐，可以看看萨莉亚的意式料理；奶茶、甜品、小吃和各地风味也都能在这里找到，适合和同学一起边逛边吃。',
      tags: ['万达广场', '萨莉亚', '逛街觅食'],
      note: '小吃与店铺为同学推荐，营业情况以商场现场和平台信息为准。' },
    { id: 'yuexi', name: '越溪站', sub: '地铁 7 号线 · 步行约 1 公里', glyph: '铁', cat: 'transit', x: 62.5, y: 25.9, pos: 'bottom',
      desc: '从轨道交通 4 号线红庄站换乘 7 号线至越溪站，步行约 1 公里可到学校（学校招生网交通指引）；周边为越溪街道的生活配套。',
      tags: ['地铁 7 号线', '步行约 1 km'],
      note: '交通信息参考苏州城市学院招生网《联系我们》，出行请以实时导航与最新公告为准。' },
    { id: 'edupark', name: '苏州国际教育园', sub: '学校所在的科教板块', glyph: '教', cat: 'learn', x: 63.9, y: 53.0, pos: 'bottom',
      desc: '学校坐落于苏州国际教育园内，周边高校与教育资源集聚，是吴中区重要的科教板块；校城共生、融城发展也在这里发生。',
      tags: ['国际教育园', '科教资源', '融城发展'],
      note: '位置关系为示意；园区相关信息以官方发布为准。' },
    { id: 'sm-plaza', name: 'SM广场', sub: '课后逛街 · 小吃与生活配套', glyph: '购', cat: 'shop', x: 36.1, y: 84.0, pos: 'top',
      desc: '学校旁的 SM 广场，是课后逛街、买日用品和找点小吃的轻松一站。商场里有超市、轻餐与生活服务等业态，适合和同学一起逛逛；具体店铺与营业情况以现场为准。',
      tags: ['SM广场', '逛街小吃', '生活配套'],
      note: '周边功能为示意，商场店铺与营业安排以现场和平台信息为准。' },
    { id: 'metro7', name: '地铁7号线', sub: '轨道交通线路 · 周边出行参考', glyph: '7', cat: 'transit', x: 44.4, y: 76.2, pos: 'bottom',
      desc: '苏州轨道交通 7 号线经过吴中区，其中越溪站是学校周边较常用的站点；线路换乘、首末班车与站点调整以苏州轨道交通最新公告为准。',
      tags: ['地铁7号线', '越溪站', '出行参考'],
      note: '此处为地铁线路位置示意，不代表新增车站；出行请以苏州轨道交通官方信息为准。' },
    { id: 'road', name: '吴中大道 · 高速路网', sub: '学校地址：吴中大道 1188 号', glyph: '路', cat: 'service', x: 55.6, y: 80.2, pos: 'top',
      desc: '学校地址：江苏省苏州市吴中区吴中大道 1188 号（邮编 215104）。友新高架、苏州绕城高速与吴中大道可直达，自驾或打车都很方便。',
      tags: ['吴中大道 1188 号', '友新高架', '绕城高速'],
      note: '地址来自苏州城市学院招生网《联系我们》；周边关系为示意，不标精确方位与比例。' }
  ];

  // ---------- 上方山森林动物世界：动物贴纸册 ----------
  // 贴纸素材来自用户提供的《上方山动物园_贴纸表》，拆成 18 枚透明底 PNG；
  // 其中 火烈鸟 / 长颈鹿 / 大象 3 枚有园内实拍，其余为手绘贴纸收藏。
  var ZOO = {
    photos: [
      { id: 'flamingo', no: '01', name: '火烈鸟', img: 'assets/img/zoo/stickers/flamingo.png', photo: 'assets/img/zoo/photos/flamingo.jpg', photoPos: '50% 45%', tilt: -6, sw: 146, tone: '#F6D3C6',
        blurb: '粉红色的长腿舞者，把水岸站成一行。' },
      { id: 'giraffe', no: '02', name: '长颈鹿', img: 'assets/img/zoo/stickers/giraffe.png', photo: 'assets/img/zoo/photos/giraffe.jpg', photoPos: '50% 22%', tilt: 6, sw: 168, tone: '#F2D291',
        blurb: '树叶是它的零食，长脖子负责看更远的风景。' },
      { id: 'elephant', no: '03', name: '大象', img: 'assets/img/zoo/stickers/elephant.png', photo: 'assets/img/zoo/photos/elephant.jpg', photoPos: '50% 50%', tilt: -5, sw: 222, tone: '#CBDAD3',
        blurb: '慢悠悠的森林大块头，用鼻子打招呼。' }
    ],
    stickers: [
      { id: 'zebra', no: '04', name: '斑马', img: 'assets/img/zoo/stickers/zebra.png', tilt: 5, tone: '#E8E2D5',
        blurb: '黑白条纹是它的天然迷彩，每一匹都不一样。' },
      { id: 'tiger', no: '05', name: '老虎', img: 'assets/img/zoo/stickers/tiger.png', tilt: -5, tone: '#F3C986',
        blurb: '森林之王，披着橘色条纹的斗篷。' },
      { id: 'monkey', no: '06', name: '金丝猴', img: 'assets/img/zoo/stickers/monkey.png', tilt: 5, tone: '#F4D18C',
        blurb: '蓝脸、金毛，是勇敢又温暖的森林邻居。' },
      { id: 'red-panda', no: '07', name: '小熊猫', img: 'assets/img/zoo/stickers/red-panda.png', tilt: -4, tone: '#EAC3A8',
        blurb: '红棕色的蓬松尾巴，自带一条围巾。' },
      { id: 'penguin', no: '08', name: '企鹅', img: 'assets/img/zoo/stickers/penguin.png', tilt: 4, tone: '#C9E3EC',
        blurb: '穿着燕尾服的小绅士，走起路来一摇一摆。' },
      { id: 'tapir', no: '09', name: '马来貘', img: 'assets/img/zoo/stickers/tapir.png', tilt: -4, tone: '#D8D9CD',
        blurb: '黑白两截的“小火车”，是森林里安静的大块头。' },
      { id: 'alpaca', no: '10', name: '羊驼', img: 'assets/img/zoo/stickers/alpaca.png', tilt: 4, tone: '#EEE2C2',
        blurb: '毛茸茸的草原朋友，眼神总是很淡定。' },
      { id: 'peacock', no: '11', name: '孔雀', img: 'assets/img/zoo/stickers/peacock.png', tilt: -4, tone: '#BDDDD0',
        blurb: '开屏时，把一整片星空穿在了身上。' },
      { id: 'raccoon', no: '12', name: '浣熊', img: 'assets/img/zoo/stickers/raccoon.png', tilt: 4, tone: '#D6D1C2',
        blurb: '总像戴着小眼罩，机灵又好奇。' }
    ],
    scenes: [
      { id: 'gate', no: '13', name: '动物园大门', img: 'assets/img/zoo/stickers/gate.png', tilt: -3, tone: '#DDEBCB',
        blurb: '原木牌坊式入口，穿过它，森林里的邻居就在前面。' },
      { id: 'boats', no: '14', name: '游船码头', img: 'assets/img/zoo/stickers/boats.png', tilt: 3, tone: '#C9E4F1',
        blurb: '蓝白小船停靠在湖边木码头，乘船看水岸。' },
      { id: 'pond', no: '15', name: '观景湖', img: 'assets/img/zoo/stickers/pond.png', tilt: -2, tone: '#BFE2EA',
        blurb: '环形木栏杆围着碧蓝湖面，走一圈把风景收进眼里。' },
      { id: 'visitor-center', no: '16', name: '游客中心', img: 'assets/img/zoo/stickers/visitor-center.png', tilt: 2, tone: '#E8DCC4',
        blurb: '木构大屋顶与通透玻璃，是歇脚和集合的起点。' },
      { id: 'boardwalk', no: '17', name: '森林栈道', img: 'assets/img/zoo/stickers/boardwalk.png', tilt: -3, tone: '#D7E6BE',
        blurb: '木栈道穿过树荫，脚步也慢了下来。' },
      { id: 'hill-pagoda', no: '18', name: '山巅塔影', img: 'assets/img/zoo/stickers/hill-pagoda.png', tilt: 3, tone: '#CFE2BA',
        blurb: '葱茏山脊上露出塔尖，是上方山方向的标志性剪影。' }
    ]
  };
  var ZOO_ALL = ZOO.photos.concat(ZOO.stickers, ZOO.scenes);

  // ---------- 石湖景区：湖光山色手账（2 枚手绘双景贴纸 + 4 张实拍） ----------
  // 行春桥、天镜阁的插画素材已抠成透明底 PNG；4 张实拍按场景配套右上角倾斜贴纸。
  var SHIHU = [
    { id: 'golden-bridge', no: '01', name: '金辉桥影', photo: 'assets/img/shihu/photos/golden-bridge.jpg', photoPos: '50% 50%', sticker: 'bridge', tilt: -4, sw: 360, tone: '#F5C58B',
      blurb: '夕阳把湖面染成金色，行春桥与倒影里的桥洞串成一弯月。' },
    { id: 'window-bridge', no: '02', name: '廊窗望桥', photo: 'assets/img/shihu/photos/window-bridge.jpg', photoPos: '50% 45%', sticker: 'bridge', tilt: 3, sw: 340, tone: '#BBD7E7',
      blurb: '从廊窗和树叶的缝隙望出去，行春桥横卧湖面，远处是青翠的上方山。' },
    { id: 'tianjing-pavilion', no: '03', name: '湖上楼阁', photo: 'assets/img/shihu/photos/tianjing-pavilion.jpg', photoPos: '50% 50%', sticker: 'pavilion', tilt: 4, sw: 238, tone: '#AFD3EA',
      blurb: '蓝天下，天镜阁像一座浮在石湖上的方舟，身后是现代城市的轮廓。' },
    { id: 'dusk-pagoda', no: '04', name: '暮色塔影', photo: 'assets/img/shihu/photos/dusk-pagoda.jpg', photoPos: '50% 50%', sticker: null, tilt: 0, sw: 0, tone: '#D9CADA',
      blurb: '晚霞把天空染成粉紫色，上方山的塔影与石湖、城市天际线安静同框。' }
  ];
  var SHIHU_STICKERS = {
    bridge: { name: '行春桥', img: 'assets/img/shihu/stickers/xingchun-bridge.png' },
    pavilion: { name: '天镜阁', img: 'assets/img/shihu/stickers/tianjing-pavilion.png' }
  };

  var PHOTO_ITEMS = CAMPUS.filter(function (p) { return !!p.photo; });
  function byId(arr, id) { for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i]; return null; }

  // ---------- 左侧：地标实拍 × 倾斜素材贴纸 ----------
  var photoTimer = null, boopTimer = null;
  function photoItemById(id) {
    for (var i = 0; i < PHOTO_ITEMS.length; i++) if (PHOTO_ITEMS[i].id === id) return PHOTO_ITEMS[i];
    return null;
  }
  function syncPhoto() {
    var active = null;
    if (state.mode === 'campus' && !state.frameOpen && !state.zooOpen && !state.shihuOpen) {
      if (state.hoverPhoto) active = photoItemById(state.hoverPhoto);
      if (!active && state.selected) active = photoItemById(state.selected);
    }
    if (!active) {
      photoStage.classList.remove('is-on');
      photoStage.setAttribute('aria-hidden', 'true');
      state.photoId = null;
      return;
    }
    if (state.photoId !== active.id) {
      state.photoId = active.id;
      photoReal.src = active.photo;
      photoReal.alt = active.name + ' · 校园实拍';
      var stickerSrc = active.sticker || active.img;
      photoDeck.classList.toggle('no-sticker', !stickerSrc);
      if (stickerSrc) {
        photoSticker.src = stickerSrc;
        photoSticker.alt = active.name + ' · 素材贴纸';
      } else {
        photoSticker.removeAttribute('src');
        photoSticker.alt = '';
      }
      photoStickerWrap.setAttribute('aria-hidden', stickerSrc ? 'false' : 'true');
      photoName.textContent = active.name;
      var photoSub = $('.photo-caption-text small');
      if (photoSub) photoSub.textContent = stickerSrc ? 'REAL PHOTO × STICKER' : 'REAL PHOTO · 校园实拍';
      var idx = PHOTO_ITEMS.indexOf(active) + 1;
      photoNo.textContent = (idx < 10 ? '0' : '') + idx;
      photoDeck.style.setProperty('--tilt', (active.tilt || 6) + 'deg');
      photoDeck.style.setProperty('--ppos', active.photoPos || '50% 50%');
      photoStickerWrap.style.setProperty('--sw', (active.stickerW || 204) + 'px');
      photoDeck.style.setProperty('--mx', '0');
      photoDeck.style.setProperty('--my', '0');
      photoDeck.classList.remove('is-enter', 'is-boop');
      void photoDeck.offsetWidth;
      if (!reduceMotion) photoDeck.classList.add('is-enter');
      clearTimeout(photoTimer);
      photoTimer = setTimeout(function () { photoDeck.classList.remove('is-enter'); }, 760);
    }
    var ph = $('.photo-hint');
    if (ph) {
      var hasSticker = !photoDeck.classList.contains('no-sticker');
      ph.innerHTML = hasSticker
        ? (touchMode ? '点按贴纸试试 <em>·</em> 照片与贴纸会回应你' : '移动或点按：照片与贴纸联动 <em>·</em> 点贴纸试试')
        : '实拍图已收进导览 <em>·</em> 翻开手账继续拼贴它';
    }
    photoStage.classList.add('is-on');
    photoStage.setAttribute('aria-hidden', 'false');
  }
  function initPhotoCard() {
    // 预加载：让第一次悬停时实拍图与贴纸立即出现
    PHOTO_ITEMS.forEach(function (p) {
      var r = new Image(); r.src = p.photo;
      if (p.sticker || p.img) { var s = new Image(); s.src = p.sticker || p.img; }
    });
    mapPois.addEventListener('mouseover', function (e) {
      if (!canHover || state.mode !== 'campus') return;
      var b = e.target.closest ? e.target.closest('.poi, .b-poi') : null;
      if (!b) return;
      var p = photoItemById(b.dataset.poi);
      if (p && state.hoverPhoto !== p.id) { state.hoverPhoto = p.id; syncPhoto(); }
    });
    mapPois.addEventListener('mouseout', function (e) {
      if (!canHover || state.mode !== 'campus') return;
      var b = e.target.closest ? e.target.closest('.poi, .b-poi') : null;
      if (!b) return;
      var to = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest('.poi, .b-poi') : null;
      if (to === b) return;
      var toPhoto = to ? photoItemById(to.dataset.poi) : null;
      var next = toPhoto ? toPhoto.id : null;
      if (state.hoverPhoto !== next) { state.hoverPhoto = next; syncPhoto(); }
    });
    mapPois.addEventListener('mouseleave', function () {
      if (!canHover) return;
      if (state.hoverPhoto !== null) { state.hoverPhoto = null; syncPhoto(); }
    });
    // 鼠标在实拍卡上移动：照片向一侧微移，右上角贴纸向另一侧微移（带透视错层）
    photoDeck.addEventListener('pointermove', function (e) {
      if (reduceMotion) return;
      var r = photoDeck.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var mx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      var my = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
      photoDeck.style.setProperty('--mx', mx.toFixed(3));
      photoDeck.style.setProperty('--my', my.toFixed(3));
    });
    photoDeck.addEventListener('pointerleave', function () {
      photoDeck.style.setProperty('--mx', '0');
      photoDeck.style.setProperty('--my', '0');
    });
    photoDeck.addEventListener('pointercancel', function () {
      photoDeck.style.setProperty('--mx', '0');
      photoDeck.style.setProperty('--my', '0');
    });
    // 触屏也可以：点一下贴纸，它会弹跳、回摆并与照片产生错位感
    photoStickerWrap.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      photoDeck.style.setProperty('--mx', '0');
      photoDeck.style.setProperty('--my', '0');
      photoDeck.classList.remove('is-boop');
      void photoDeck.offsetWidth;
      photoDeck.classList.add('is-boop');
      clearTimeout(boopTimer);
      boopTimer = setTimeout(function () { photoDeck.classList.remove('is-boop'); }, 780);
    });
  }

  // ---------- 上方山森林动物世界：动物贴纸册 × 园内实拍 ----------
  function zooById(id) {
    for (var i = 0; i < ZOO_ALL.length; i++) if (ZOO_ALL[i].id === id) return ZOO_ALL[i];
    return null;
  }
  function zooTileHtml(it) {
    return '<button class="zoo-tile' + (it.photo ? ' has-photo' : '') + '" type="button" data-zoo-id="' + it.id + '" aria-pressed="false" aria-label="' + it.name + (it.photo ? '，有园内实拍与手绘贴纸' : '，手绘贴纸') + '">' +
      (it.photo ? '<span class="zoo-tile-tag">实拍</span>' : '') +
      '<span class="zoo-tile-art"><img src="' + it.img + '" alt="" draggable="false" loading="lazy"></span>' +
      '<span class="zoo-tile-name">' + it.name + '</span></button>';
  }
  function resetZooPointerVars() {
    zooDeck.style.setProperty('--mx', '0');
    zooDeck.style.setProperty('--my', '0');
  }
  function setZooSelection(id) {
    var item = zooById(id); if (!item) return;
    state.zooId = id;
    var hasPhoto = !!item.photo;
    zooDeck.classList.remove('is-enter', 'is-boop');
    zooDeck.classList.toggle('is-spot', !hasPhoto);
    zooDeck.style.setProperty('--tilt', (item.tilt || -4) + 'deg');
    zooDeck.style.setProperty('--zsw', (item.sw || 222) + 'px');
    zooWindow.style.setProperty('--zoo-tone', item.tone || '#DCE9E4');
    resetZooPointerVars();
    zooName.textContent = item.name;
    zooNo.textContent = item.no;
    zooSpot.src = item.img;
    zooSpot.alt = item.name + ' · 手绘贴纸';
    zooNoteText.textContent = item.blurb;
    if (hasPhoto) {
      zooReal.src = item.photo;
      zooReal.alt = item.name + ' · 园内实拍';
      zooReal.style.objectPosition = item.photoPos || '50% 50%';
      zooSticker.src = item.img;
      zooSticker.alt = item.name + ' · 手绘贴纸';
      zooStickerWrap.setAttribute('aria-hidden', 'false');
      zooBadgeText.textContent = '园内实拍';
      zooKind.textContent = 'REAL PHOTO × STICKER';
      zooHint.innerHTML = touchMode ? '左右滑动换一位邻居 <em>·</em> 点贴纸有惊喜' : '移动鼠标：实拍与贴纸错层联动 <em>·</em> 点贴纸试试';
    } else {
      zooStickerWrap.setAttribute('aria-hidden', 'true');
      zooBadgeText.textContent = '手绘贴纸';
      zooKind.textContent = 'STICKER SPOTLIGHT · 贴纸收藏';
      zooHint.innerHTML = touchMode ? '左右滑动继续逛 <em>·</em> 点贴纸打个招呼' : '点一下贴纸，和它打个招呼';
    }
    $$('#zooView .zoo-tile').forEach(function (b) {
      var on = b.dataset.zooId === id;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $$('#zooTabs .zoo-tab').forEach(function (b) {
      var on = b.dataset.zooId === id;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    void zooDeck.offsetWidth;
    if (!reduceMotion) zooDeck.classList.add('is-enter');
    clearTimeout(zooTimer);
    zooTimer = setTimeout(function () { zooDeck.classList.remove('is-enter'); }, 780);
  }
  function renderZooAlbum() {
    zooTabs.innerHTML = ZOO.photos.map(function (it) {
      return '<button class="zoo-tab" type="button" role="tab" data-zoo-id="' + it.id + '" aria-selected="false">' + it.name + '<i>实拍</i></button>';
    }).join('');
    zooAnimals.innerHTML = ZOO.photos.concat(ZOO.stickers).map(zooTileHtml).join('');
    zooScenes.innerHTML = ZOO.scenes.map(zooTileHtml).join('');
  }
  function stepZoo(dir) {
    if (!state.zooOpen) return;
    var i = ZOO_ALL.indexOf(zooById(state.zooId));
    var next = ZOO_ALL[(i + dir + ZOO_ALL.length) % ZOO_ALL.length];
    setZooSelection(next.id);
  }
  function initZoo() {
    renderZooAlbum();
    ZOO_ALL.forEach(function (it) {
      var im = new Image(); im.src = it.img;
      if (it.photo) { var p = new Image(); p.src = it.photo; }
    });
    setZooSelection(state.zooId);
    zooView.addEventListener('click', function (e) {
      var tile = e.target.closest ? e.target.closest('[data-zoo-id]') : null;
      if (tile) { setZooSelection(tile.dataset.zooId); return; }
    });
    zooBack.addEventListener('click', function (e) { e.preventDefault(); closeZoo(); });
    // 鼠标在实拍 / 贴纸卡上移动：实拍与右上角贴纸做错层视差
    zooDeck.addEventListener('pointermove', function (e) {
      if (reduceMotion) return;
      var r = zooDeck.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var mx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      var my = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
      zooDeck.style.setProperty('--mx', mx.toFixed(3));
      zooDeck.style.setProperty('--my', my.toFixed(3));
    });
    zooDeck.addEventListener('pointerleave', resetZooPointerVars);
    zooDeck.addEventListener('pointercancel', resetZooPointerVars);
    // 触屏：在实拍 / 贴纸卡上左右滑动，切换上一位 / 下一位邻居
    zooDeck.addEventListener('pointerdown', function (e) {
      zooSwipe = { id: e.pointerId, x: e.clientX, y: e.clientY };
    });
    zooDeck.addEventListener('pointerup', function (e) {
      if (!zooSwipe || zooSwipe.id !== e.pointerId) return;
      var dz = artDelta(e.clientX - zooSwipe.x, e.clientY - zooSwipe.y), dx = dz.x, dy = dz.y;
      zooSwipe = null;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        zooSwipedAt = Date.now();
        stepZoo(dx < 0 ? 1 : -1);
      }
    });
    zooDeck.addEventListener('pointercancel', function () { zooSwipe = null; });
    // 点按贴纸 / 照片：贴纸弹跳摇摆（触屏与鼠标都可用）
    zooDeck.addEventListener('click', function () {
      if (Date.now() - zooSwipedAt < 420) return;
      resetZooPointerVars();
      zooDeck.classList.remove('is-boop');
      void zooDeck.offsetWidth;
      zooDeck.classList.add('is-boop');
      clearTimeout(zooBoopTimer);
      zooBoopTimer = setTimeout(function () { zooDeck.classList.remove('is-boop'); }, 800);
    });
  }

  // ---------- 石湖景区：湖光山色手账 ----------
  function shihuById(id) {
    for (var i = 0; i < SHIHU.length; i++) if (SHIHU[i].id === id) return SHIHU[i];
    return null;
  }
  function resetShihuPointerVars() {
    shihuDeck.style.setProperty('--mx', '0');
    shihuDeck.style.setProperty('--my', '0');
  }
  function renderShihuTabs() {
    shihuTabs.innerHTML = SHIHU.map(function (it) {
      return '<button class="zoo-tab" type="button" role="tab" data-shihu-id="' + it.id + '" aria-selected="false"><i>' + it.no + '</i>' + it.name + '</button>';
    }).join('');
  }
  function setShihuSelection(id) {
    var item = shihuById(id); if (!item) return;
    state.shihuId = id;
    var sk = item.sticker ? SHIHU_STICKERS[item.sticker] : null;
    shihuDeck.classList.remove('is-enter', 'is-boop', 'is-spot');
    shihuDeck.classList.toggle('is-plain', !sk);
    shihuDeck.style.setProperty('--tilt', (item.tilt || 0) + 'deg');
    shihuDeck.style.setProperty('--zsw', (item.sw || 0) + 'px');
    shihuWindow.style.setProperty('--zoo-tone', item.tone || '#BBD7E7');
    resetShihuPointerVars();
    shihuReal.src = item.photo;
    shihuReal.alt = item.name + ' · 石湖实拍';
    shihuReal.style.objectPosition = item.photoPos || '50% 50%';
    shihuName.textContent = item.name;
    shihuNo.textContent = item.no;
    shihuNoteText.textContent = item.blurb;
    if (sk) {
      shihuSticker.src = sk.img;
      shihuSticker.alt = sk.name + ' · 手绘贴纸';
      shihuStickerWrap.setAttribute('aria-hidden', 'false');
      shihuKind.textContent = 'REAL PHOTO × STICKER';
      shihuBadgeText.textContent = '石湖实拍';
      shihuHint.innerHTML = touchMode ? '左右滑动换一景 <em>·</em> 点贴纸有惊喜' : '移动鼠标：实拍与贴纸错层联动 <em>·</em> 点贴纸试试';
    } else {
      shihuStickerWrap.setAttribute('aria-hidden', 'true');
      shihuKind.textContent = 'REAL PHOTO · 石湖暮色';
      shihuBadgeText.textContent = '暮色实拍';
      shihuHint.innerHTML = touchMode ? '这一张是纯实拍 <em>·</em> 左右滑动换一景' : '这一张是纯实拍 <em>·</em> 晚霞、塔影、湖面同框';
    }
    $$('#shihuTabs .zoo-tab').forEach(function (b) {
      var on = b.dataset.shihuId === id;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $$('#shihuView .shihu-card').forEach(function (b) {
      var on = !!item.sticker && b.dataset.shihuSticker === item.sticker;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    void shihuDeck.offsetWidth;
    if (!reduceMotion) shihuDeck.classList.add('is-enter');
    clearTimeout(shihuTimer);
    shihuTimer = setTimeout(function () { shihuDeck.classList.remove('is-enter'); }, 780);
  }
  function stepShihu(dir) {
    if (!state.shihuOpen) return;
    var i = SHIHU.indexOf(shihuById(state.shihuId));
    var next = SHIHU[(i + dir + SHIHU.length) % SHIHU.length];
    setShihuSelection(next.id);
  }
  function initShihu() {
    renderShihuTabs();
    SHIHU.forEach(function (it) { var im = new Image(); im.src = it.photo; });
    Object.keys(SHIHU_STICKERS).forEach(function (k) { var im = new Image(); im.src = SHIHU_STICKERS[k].img; });
    setShihuSelection(state.shihuId);
    shihuView.addEventListener('click', function (e) {
      var tab = e.target.closest ? e.target.closest('[data-shihu-id]') : null;
      if (tab) { setShihuSelection(tab.dataset.shihuId); return; }
      var card = e.target.closest ? e.target.closest('[data-shihu-photo]') : null;
      if (card) { setShihuSelection(card.dataset.shihuPhoto); }
    });
    shihuBack.addEventListener('click', function (e) { e.preventDefault(); closeShihu(); });
    shihuDeck.addEventListener('pointermove', function (e) {
      if (reduceMotion) return;
      var r = shihuDeck.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var mx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      var my = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
      shihuDeck.style.setProperty('--mx', mx.toFixed(3));
      shihuDeck.style.setProperty('--my', my.toFixed(3));
    });
    shihuDeck.addEventListener('pointerleave', resetShihuPointerVars);
    shihuDeck.addEventListener('pointercancel', resetShihuPointerVars);
    // 触屏：在实拍 / 贴纸卡上左右滑动，切换上一景 / 下一景
    shihuDeck.addEventListener('pointerdown', function (e) {
      shihuSwipe = { id: e.pointerId, x: e.clientX, y: e.clientY };
    });
    shihuDeck.addEventListener('pointerup', function (e) {
      if (!shihuSwipe || shihuSwipe.id !== e.pointerId) return;
      var dz = artDelta(e.clientX - shihuSwipe.x, e.clientY - shihuSwipe.y), dx = dz.x, dy = dz.y;
      shihuSwipe = null;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        shihuSwipedAt = Date.now();
        stepShihu(dx < 0 ? 1 : -1);
      }
    });
    shihuDeck.addEventListener('pointercancel', function () { shihuSwipe = null; });
    shihuDeck.addEventListener('click', function () {
      if (Date.now() - shihuSwipedAt < 420) return;
      if (shihuDeck.classList.contains('is-plain')) return;
      resetShihuPointerVars();
      shihuDeck.classList.remove('is-boop');
      void shihuDeck.offsetWidth;
      shihuDeck.classList.add('is-boop');
      clearTimeout(shihuBoopTimer);
      shihuBoopTimer = setTimeout(function () { shihuDeck.classList.remove('is-boop'); }, 800);
    });
  }

  // ---------- 画板缩放 ----------
  function fitStage() {
    var vw = window.innerWidth, vh = window.innerHeight;
    // v24 手机竖屏：用 CSS 将整块 16:9 地图画板顺时针旋转90°，在竖屏视口里模拟横屏（无需开系统旋转）
    var portraitBoard = vw <= 620 && vh > vw * 1.05;
    var mobileLandscape = vw <= 960 && vw > vh && vh < 620;
    document.body.classList.toggle('is-mobile-landscape', mobileLandscape);
    document.body.classList.toggle('is-portrait-board', portraitBoard);
    document.body.classList.remove('show-gate');
    var vp = document.getElementById('viewport'), stg = document.getElementById('stage'), s, ox, oy, rotated = false;
    if (mobileLandscape) {
      s = vw / BOX_W; ox = 0; oy = 0;
      if (stg) { stg.style.width = '100%'; stg.style.height = Math.ceil(BOX_H * s) + 'px'; stg.style.bottom = 'auto'; }
      if (vp) { vp.classList.add('is-mobile-scroll'); }
    } else {
      if (stg) { stg.style.width = ''; stg.style.height = ''; stg.style.bottom = ''; }
      if (vp) vp.classList.remove('is-mobile-scroll');
      if (portraitBoard) {
        // 旋转后视觉宽高为BOX_H×s与BOX_W×s，取完整放入竖屏的等比缩放，再移回视口中心
        s = Math.min(vw / BOX_H, vh / BOX_W); rotated = true;
        ox = vw / 2 + BOX_H * s / 2; oy = vh / 2 - BOX_W * s / 2;
      } else {
        s = Math.min(vw / BOX_W, vh / BOX_H);
        ox = (vw - BOX_W * s) / 2; oy = (vh - BOX_H * s) / 2;
      }
    }
    fitScale = s;
    artboard.style.transform = 'translate(' + ox.toFixed(2) + 'px,' + oy.toFixed(2) + 'px) ' + (rotated ? 'rotate(90deg) ' : '') + 'scale(' + s.toFixed(4) + ')';
  }
  function artPoint(clientX, clientY) {
    var r = artboard.getBoundingClientRect();
    var s = fitScale || 1;
    if (document.body.classList.contains('is-portrait-board')) return { x: (clientY - r.top) / s, y: (r.right - clientX) / s };
    return { x: (clientX - r.left) / s, y: (clientY - r.top) / s };
  }
  // 屏幕位移 → 画板逻辑位移；CSS rotate(90deg)使两轴互换且一轴取反
  function artDelta(dx, dy) {
    if (document.body.classList.contains('is-portrait-board')) return { x: dy / fitScale, y: -dx / fitScale };
    return { x: dx / fitScale, y: dy / fitScale };
  }

  // ---------- 地图镜头 ----------
  function clampCam() {
    var ww = MAP_W * cam.s, wh = MAP_H * cam.s;
    cam.x = ww <= BOX_W ? (BOX_W - ww) / 2 : Math.min(0, Math.max(BOX_W - ww, cam.x));
    cam.y = wh <= BOX_H ? (BOX_H - wh) / 2 : Math.min(0, Math.max(BOX_H - wh, cam.y));
  }
  function applyCam(anim) {
    mapWorld.classList.toggle('is-anim', !!anim && !reduceMotion);
    mapWorld.style.transform = 'translate(' + cam.x.toFixed(2) + 'px,' + cam.y.toFixed(2) + 'px) scale(' + cam.s.toFixed(4) + ')';
    mapWorld.style.setProperty('--ms', (1 / cam.s).toFixed(4));
  }
  // v21 · 用 requestAnimationFrame 对平移+缩放做同一缓动曲线的镜头飞行；拖拽/滚轮会立即接管
  var camFrame = 0;
  function stopCamAnim() {
    if (camFrame) { cancelAnimationFrame(camFrame); camFrame = 0; }
    mapWorld.classList.remove('is-anim');
  }
  function animateCamTo(target, duration, done) {
    stopCamAnim();
    if (reduceMotion || !duration) {
      cam.s = target.s; cam.x = target.x; cam.y = target.y; clampCam(); applyCam(false);
      if (done) done(); return;
    }
    var from = { x: cam.x, y: cam.y, s: cam.s }, start = performance.now();
    mapWorld.classList.remove('is-anim');
    function frame(now) {
      var t = Math.min(1, (now - start) / duration);
      var e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      cam.s = from.s + (target.s - from.s) * e;
      cam.x = from.x + (target.x - from.x) * e;
      cam.y = from.y + (target.y - from.y) * e;
      applyCam(false);
      if (t < 1) camFrame = requestAnimationFrame(frame);
      else { camFrame = 0; cam.s = target.s; cam.x = target.x; cam.y = target.y; applyCam(false); if (done) done(); }
    }
    camFrame = requestAnimationFrame(frame);
  }
  function settledTarget(target) {
    var old = { x: cam.x, y: cam.y, s: cam.s };
    cam.s = target.s; cam.x = target.x; cam.y = target.y; clampCam();
    var out = { x: cam.x, y: cam.y, s: cam.s };
    cam.x = old.x; cam.y = old.y; cam.s = old.s;
    return out;
  }
  function resetCam(anim) {
    var s = MIN_SCALE, target = { s: s, x: (BOX_W - MAP_W * s) / 2, y: (BOX_H - MAP_H * s) / 2 };
    if (anim && !reduceMotion) animateCamTo(target, 680);
    else { stopCamAnim(); cam.s = target.s; cam.x = target.x; cam.y = target.y; clampCam(); applyCam(false); }
  }
  function zoomAtArt(ns, ax, ay) {
    stopCamAnim();
    ns = Math.max(MIN_SCALE, Math.min(MAX_SCALE, ns));
    var wx = (ax - cam.x) / cam.s, wy = (ay - cam.y) / cam.s;
    cam.s = ns; cam.x = ax - wx * ns; cam.y = ay - wy * ns;
    clampCam(); applyCam(false);
  }
  function focusPoi(p) {
    if (!p) return;
    var wx = p.x / 100 * MAP_W, wy = p.y / 100 * MAP_H;
    // 详情卡占右侧，交互点平滑飞到左侧可视区域中心附近；缩放与平移由同一个缓动曲线驱动
    var tx = (!infoPanel.hidden ? 520 : 720), ty = 420;
    var s = Math.max(cam.s, 1.46);
    s = Math.max(s, (BOX_W - tx) / (MAP_W - wx) + 0.035);
    s = Math.max(s, tx / Math.max(wx, 36), ty / Math.max(wy, 36));
    s = Math.min(MAX_SCALE, s);
    var target = settledTarget({ s: s, x: tx - wx * s, y: ty - wy * s });
    animateCamTo(target, 780);
  }
  var pointers = new Map(), panStart = null, pinchStart = null, mapDragMoved = false;
  function onMapDown(e) {
    if (e.target.closest && e.target.closest('.poi, .b-poi')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (!pointers.size) mapDragMoved = false;
    stopCamAnim();
    try { mapViewport.setPointerCapture(e.pointerId); } catch (err) {}
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    mapWorld.classList.remove('is-anim');
    if (pointers.size === 1) {
      var pp = artPoint(e.clientX, e.clientY);
      panStart = { px: pp.x, py: pp.y, cx: cam.x, cy: cam.y };
      mapViewport.classList.add('is-grabbing');
    } else if (pointers.size === 2) {
      mapDragMoved = true;
      var pts = Array.from(pointers.values());
      var am = artPoint((pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2);
      var ax = am.x, ay = am.y;
      pinchStart = { d: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y), s: cam.s, ax: ax, ay: ay,
        wx: (ax - cam.x) / cam.s, wy: (ay - cam.y) / cam.s };
      panStart = null;
    }
  }
  function onMapMove(e) {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2 && pinchStart) {
      var pts = Array.from(pointers.values());
      var d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (pinchStart.d > 0) {
        var ns = Math.max(MIN_SCALE, Math.min(MAX_SCALE, pinchStart.s * d / pinchStart.d));
        cam.s = ns; cam.x = pinchStart.ax - pinchStart.wx * ns; cam.y = pinchStart.ay - pinchStart.wy * ns;
        clampCam(); applyCam(false);
      }
      return;
    }
    if (panStart) {
      var pnow = artPoint(e.clientX, e.clientY);
      if (Math.hypot(pnow.x - panStart.px, pnow.y - panStart.py) > 5) mapDragMoved = true;
      cam.x = panStart.cx + (pnow.x - panStart.px);
      cam.y = panStart.cy + (pnow.y - panStart.py);
      clampCam(); applyCam(false);
    }
  }
  function onMapUp(e) {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinchStart = null;
    if (pointers.size === 1) {
      var p = Array.from(pointers.values())[0];
      var prep = artPoint(p.x, p.y);
      panStart = { px: prep.x, py: prep.y, cx: cam.x, cy: cam.y };
    } else if (pointers.size === 0) {
      mapViewport.classList.remove('is-grabbing'); panStart = null;
    }
  }
  function initMapInteraction() {
    mapViewport.addEventListener('pointerdown', onMapDown);
    mapViewport.addEventListener('pointermove', onMapMove);
    mapViewport.addEventListener('pointerup', onMapUp);
    mapViewport.addEventListener('pointercancel', onMapUp);
    // v45 · 点击地图空白（且不是拖拽/双指缩放）只把镜头平滑拉回总览；保留当前选中的位置标、
    // 右侧导览详情和左上实拍贴纸卡，不再调用 closePanel() 关闭两侧信息窗口。
    // 要关闭详情仍可点右侧×、按Esc、切换模式/离开地图，这些入口保持原逻辑。
    mapViewport.addEventListener('click', function (e) {
      if (mapDragMoved || (e.target.closest && e.target.closest('.poi, .b-poi'))) return;
      resetCam(true);
    });
    mapViewport.addEventListener('wheel', function (e) {
      e.preventDefault();
      var pt = artPoint(e.clientX, e.clientY);
      var factor = Math.exp(-e.deltaY * (e.ctrlKey ? 0.008 : 0.0012));
      zoomAtArt(cam.s * factor, pt.x, pt.y);
    }, { passive: false });
    mapControls.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var act = b.dataset.act;
      if (act === 'reset') { closePanel(); resetCam(true); return; }
      var ax = infoPanel.hidden ? 720 : 500, ay = 420;
      zoomAtArt(cam.s * (act === 'in' ? 1.25 : 1 / 1.25), ax, ay);
    });
  }

  // ---------- 点位渲染 ----------
  function renderMapPois() {
    mapPois.innerHTML = CAMPUS.map(function (p) {
      var cat = CATS[p.cat] || CATS.landmark;
      if (p.type === 'building') {
        return '<button class="b-poi' + (p.photo ? ' has-photo' : '') + '" type="button" data-poi="' + p.id + '" style="left:' + p.x + '%;top:' + p.y + '%;--cat:' + cat.color + '" aria-label="' + p.name + '，点击查看导览">' +
          '<span class="b-pin">' + p.glyph + '</span>' +
          '<span class="b-label">' + p.short + '</span></button>';
      }
      return '<button class="poi pos-' + (p.pos || 'bottom') + (p.photo ? ' has-photo' : '') + '" type="button" data-poi="' + p.id + '" style="left:' + p.x + '%;top:' + p.y + '%;--cat:' + cat.color + '" aria-label="' + p.name + '，点击查看导览">' +
        '<span class="poi-glyph">' + p.glyph + '</span><span class="poi-label">' + p.name + '</span></button>';
    }).join('');
  }
  function renderAroundNodes() {
    aroundNodes.innerHTML = AROUND.map(function (p) {
      var cat = CATS[p.cat] || CATS.transit;
      return '<button class="around-node pos-' + (p.pos || 'bottom') + (p.special ? ' is-' + p.special : '') + '" type="button" data-around="' + p.id + '" style="left:' + p.x + '%;top:' + p.y + '%;--cat:' + cat.color + '" aria-label="' + p.name + '，点击查看周边导览">' +
        '<span class="an-glyph">' + p.glyph + '</span><span class="an-label">' + p.name + '</span></button>';
    }).join('');
  }

  // ---------- 导览卡 ----------
  function updateActive() {
    $$('.poi, .b-poi').forEach(function (el) { el.classList.toggle('is-active', state.mode === 'campus' && el.dataset.poi === state.selected); });
    $$('.around-node').forEach(function (el) { el.classList.toggle('is-active', state.mode === 'around' && el.dataset.around === state.selected); });
  }
  function closePanel(resetCamera) {
    infoPanel.hidden = true; infoPanel.innerHTML = '';
    state.selected = null; state.hoverPhoto = null; updateActive(); syncPhoto();
    // 关闭详情默认回正；切换模式/进出其他视图时可传 false 由上层自行处理镜头
    if (resetCamera !== false && state.mode === 'campus') resetCam(true);
  }
  function openItem(item, mode, focus) {
    if (!item) return;
    var cat = CATS[item.cat] || { label: '地点', color: '#2064A9' };
    var html = '<div class="panel-head"><span class="panel-cat" style="--cat:' + cat.color + '"><i>' + item.glyph + '</i>' + cat.label + '</span><button class="panel-close" id="panelClose" type="button" aria-label="关闭导览卡">×</button></div>' +
      '<h2>' + item.name + '</h2>' + (item.sub ? '<p class="panel-sub">' + item.sub + '</p>' : '') +
      (item.img ? '<div class="panel-pic is-cutout"><img src="' + item.img + '" alt="' + item.name + ' 贴纸"></div>' : '') +
      (item.introPhotos && item.introPhotos.length ? '<div class="panel-gallery">' + item.introPhotos.map(function (ph) { return '<figure><img src="' + ph.src + '" alt="' + ph.caption + '" loading="lazy"><figcaption>' + ph.caption + '</figcaption></figure>'; }).join('') + '</div>' : '') +
      '<p class="panel-desc">' + item.desc + '</p>' +
      (item.tags && item.tags.length ? '<ul class="panel-tags">' + item.tags.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>' : '') +
      (item.note ? '<p class="panel-note">' + item.note + '</p>' : '');
    infoPanel.innerHTML = html;
    infoPanel.hidden = false;
    infoPanel.scrollTop = 0;
    state.selected = item.id; updateActive();
    if (mode === 'campus' && focus !== false) focusPoi(item);
    syncPhoto();
  }

  // ---------- 模式切换 ----------
  function applyMode(mode) {
    state.mode = mode;
    state.hoverPhoto = null;
    $$('.mode-btn').forEach(function (b) {
      var on = b.dataset.mode === mode;
      b.classList.toggle('is-active', on); b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    mapView.hidden = mode !== 'campus';
    aroundView.hidden = mode !== 'around';
    mapControls.hidden = mode !== 'campus';
    if (mode === 'campus') {
      mapHint.textContent = HINT_CAMPUS;
    } else {
      mapHint.textContent = HINT_AROUND;
    }
    syncPhoto();
  }
  function setMode(mode) {
    if (mode !== 'campus' && mode !== 'around') return;
    if (state.transitioning || state.zooOpen || state.shihuOpen) return;
    if (mode === state.mode) return;
    closePanel();
    if (reduceMotion) { applyMode(mode); return; }
    // v18：校园导览 ↔ 周边环境也使用与地图↔手账/换页相同的五色竖条擦除转场
    state.transitioning = true;
    startMapWipe();
    setTimeout(function () {
      applyMode(mode);
      finishMapWipe();
    }, WIPE_COVER_MS);
  }
  // 周边环境里点击「苏州城市学院 · 校园」图形块：先让卡片轻轻跳一下，
  // 再用五色竖条擦除转场回到校园导览，和进入动物园 / 石湖的转场语言保持一致。
  function returnToCampusFromAround() {
    if (state.mode !== 'around' || state.transitioning || state.zooOpen || state.shihuOpen || state.frameOpen) return;
    closePanel();
    if (reduceMotion) { applyMode('campus'); return; }
    state.transitioning = true;
    aroundCampus.classList.remove('is-returning');
    void aroundCampus.offsetWidth;
    aroundCampus.classList.add('is-returning');
    startMapWipe();
    setTimeout(function () {
      applyMode('campus');
      aroundCampus.classList.remove('is-returning');
      finishMapWipe();
    }, WIPE_COVER_MS);
  }

  // ---------- 文化手账（内嵌 story.html） ----------
  // 地图 ↔ 文化手账的转场沿用 story.html 的“五色竖条擦除”动效：
  // 五条色带依次自上方扫下盖住画面 → 切换界面 → 再依次向下扫出露出新界面。
  function startMapWipe() {
    var wi = document.querySelector('#mapWipe .map-wipe-ip img'); if (wi) { var faces = ['ip-boy-happy.webp','ip-boy-wink.webp','ip-boy-wow.webp','ip-girl-happy.webp','ip-girl-wink.webp','ip-girl-wow.webp']; wi.src = 'assets/img/map-ip/' + faces[Math.floor(Math.random() * faces.length)]; }
    sound('page');
    mapWipe.classList.add('is-snap');
    mapWipe.classList.remove('is-in', 'is-out');
    void mapWipe.offsetWidth;
    mapWipe.classList.remove('is-snap');
    mapWipe.classList.add('is-in');
  }
  function finishMapWipe() {
    if (!state.transitioning) return;
    mapWipe.classList.remove('is-in');
    mapWipe.classList.add('is-out');
    setTimeout(function () {
      mapWipe.classList.add('is-snap');
      mapWipe.classList.remove('is-out');
      mapWipe.classList.remove('is-snap');
      state.transitioning = false;
    }, WIPE_REVEAL_MS);
  }
  function revealStory() {
    storyWrap.hidden = false; state.frameOpen = true;
    document.body.classList.add('frame-open');
    state.hoverPhoto = null;
    syncPhoto();
    fitStage();
    try { storyFrame.focus(); } catch (e) {}
  }
  function hideStory() {
    state.frameOpen = false; storyWrap.hidden = true;
    document.body.classList.remove('frame-open');
    syncPhoto();
    fitStage();
  }
  function openStory(page) {
    page = page || 'scenery';
    if (['cover', 'scenery', 'windows', 'culture', 'postcard'].indexOf(page) < 0) page = 'cover';
    if (state.transitioning || state.frameOpen || state.zooOpen || state.shihuOpen) return;
    if (!state.storyLoaded) {
      state.storyLoaded = true;
      state.storyPage = page;
      state.storyReady = false;
      storyFrame.src = 'story.html?v=47.0#' + page;
    } else if (state.storyPage !== page) {
      // 同一 iframe 文档只改 hash：由 story 内部的 hashchange → jumpToPage 切换章节，
      // 不会触发新的 load 事件，所以保持 storyReady = true，避免多等兜底计时。
      state.storyPage = page;
      storyFrame.src = 'story.html?v=47.0#' + page;
    }
    if (reduceMotion) { revealStory(); return; }
    state.transitioning = true;
    // v22 · 按目的地：去文化手账统一用「纸页翻卷」；仍使用同一 iframe
    var route = window.CUIHUI_ROUTE;
    route.out('book').then(function () {
      revealStory();
      var finish = function () {
        route.reveal('book').then(function () { state.transitioning = false; });
      };
      if (state.storyReady) { finish(); return; }
      storyAfterReady = finish;
      // 极端情况下若 iframe 未触发 load，也让纸页翻开，避免卡在转场中
      setTimeout(function () {
        if (storyAfterReady === finish) { storyAfterReady = null; state.storyReady = true; finish(); }
      }, 1500);
    });
  }
  function closeStory() {
    if (!state.frameOpen || state.transitioning) return;
    if (reduceMotion) { hideStory(); return; }
    state.transitioning = true;
    var route = window.CUIHUI_ROUTE;
    // v22 · 返回目的地是校园地图，用地图罗盘圆窗
    route.out('map').then(function () {
      hideStory();
      route.reveal('map').then(function () { state.transitioning = false; });
    });
  }

  function goHomeFromMap() {
    if (state.transitioning) return;
    state.transitioning = true;
    // v22 · 目的地是首页：归信信封合拢展开；返回后直接显示首页，不重播首次信封开场
    if (window.CUIHUI_ROUTE) window.CUIHUI_ROUTE.navigate('home', 'index.html'); else location.href = 'index.html';
  }

  // ---------- 周边 · 上方山森林动物世界：用同一套五色色带转场进入 / 返回 ----------
  function showZoo() {
    zooView.hidden = false; state.zooOpen = true;
    document.body.classList.add('zoo-open');
    state.hoverPhoto = null;
    syncPhoto();
    fitStage();
    setZooSelection(state.zooId);
  }
  function hideZoo() {
    state.zooOpen = false; zooView.hidden = true;
    document.body.classList.remove('zoo-open');
    fitStage();
  }
  function openZoo() {
    if (state.transitioning || state.zooOpen || state.shihuOpen || state.frameOpen) return;
    closePanel();
    if (reduceMotion) { showZoo(); return; }
    state.transitioning = true;
    startMapWipe();
    setTimeout(function () {
      showZoo();
      finishMapWipe();
    }, WIPE_COVER_MS);
  }
  function closeZoo() {
    if (!state.zooOpen || state.transitioning) return;
    if (reduceMotion) { hideZoo(); return; }
    state.transitioning = true;
    startMapWipe();
    setTimeout(function () {
      hideZoo();
      finishMapWipe();
    }, WIPE_COVER_MS);
  }

  // ---------- 周边 · 石湖景区：湖光山色手账（同款五色色带转场） ----------
  function showShihu() {
    shihuView.hidden = false; state.shihuOpen = true;
    document.body.classList.add('shihu-open');
    state.hoverPhoto = null;
    syncPhoto();
    fitStage();
    setShihuSelection(state.shihuId);
  }
  function hideShihu() {
    state.shihuOpen = false; shihuView.hidden = true;
    document.body.classList.remove('shihu-open');
    fitStage();
  }
  function openShihu() {
    if (state.transitioning || state.shihuOpen || state.zooOpen || state.frameOpen) return;
    closePanel();
    if (reduceMotion) { showShihu(); return; }
    state.transitioning = true;
    startMapWipe();
    setTimeout(function () {
      showShihu();
      finishMapWipe();
    }, WIPE_COVER_MS);
  }
  function closeShihu() {
    if (!state.shihuOpen || state.transitioning) return;
    if (reduceMotion) { hideShihu(); return; }
    state.transitioning = true;
    startMapWipe();
    setTimeout(function () {
      hideShihu();
      finishMapWipe();
    }, WIPE_COVER_MS);
  }

  // ---------- v19 · 地图首次进入的轻量引导 ----------
  var MAP_TOUR_KEY = 'cyyx-map-tour-v19';
  function showMapTourIfNeeded() {
    if (!mapTour || /[?&]tour=off\b/.test(location.search)) return;
    try { if (sessionStorage.getItem(MAP_TOUR_KEY) === '1') return; } catch (e) {}
    mapTour.hidden = false;
    setTimeout(function () { var b = $('#mapTourGo'); if (b) { try { b.focus(); } catch (e) {} } }, 90);
  }
  function closeMapTour(markSeen) {
    if (!mapTour || mapTour.hidden) return;
    mapTour.hidden = true;
    if (markSeen !== false) { try { sessionStorage.setItem(MAP_TOUR_KEY, '1'); } catch (e) {} }
  }

  // ---------- 初始化 ----------
  function init() {
    mapHint.textContent = HINT_CAMPUS;
    if (mapTour) {
      mapTour.addEventListener('click', function (e) {
        if (e.target === mapTour) { closeMapTour(true); return; }
        if (e.target.closest('#mapTourClose')) { closeMapTour(true); return; }
        if (e.target.closest('#mapTourGo')) { closeMapTour(true); }
      });
    }
    renderMapPois();
    renderAroundNodes();
    initPhotoCard();
    initZoo();
    initShihu();
    syncPhoto();
    fitStage();
    window.addEventListener('resize', fitStage);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', fitStage);
      window.visualViewport.addEventListener('scroll', fitStage);
    }
    window.addEventListener('orientationchange', function () { setTimeout(fitStage, 120); });
    var gateBtn = $('#gateContinue');
    if (gateBtn) gateBtn.addEventListener('click', function () {
      state.gateDismissed = true; document.body.classList.remove('show-gate'); fitStage();
      try { if (document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().then(function () { try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(function () {}); } catch (e) {} }).catch(function () {}); } catch (e) {}
    });
    (function () { var ab = document.getElementById('artboard'); if (ab && !ab.querySelector('.v34-bg-conveyor')) { var bgc = document.createElement('div'); bgc.className = 'v34-bg-conveyor'; bgc.setAttribute('aria-hidden', 'true'); ab.insertBefore(bgc, ab.firstChild); } })();
    (function () { if (mapView && !mapView.querySelector('.v37-campus-guide-bg')) { var gb = document.createElement('div'); gb.className = 'v37-campus-guide-bg'; gb.setAttribute('aria-hidden', 'true'); mapView.insertBefore(gb, mapView.firstChild); } })();
    initMapInteraction();
    resetCam(false);
    $$('.mode-btn').forEach(function (b) { b.addEventListener('click', function () { setMode(b.dataset.mode); }); });
    aroundCampus.addEventListener('click', returnToCampusFromAround);
    // 点位与面板按钮（事件委托）
    document.addEventListener('click', function (e) {
      var poi = e.target.closest ? e.target.closest('.poi, .b-poi') : null;
      if (poi) { var p = byId(CAMPUS, poi.dataset.poi); if (p) { openItem(p, 'campus', true); if (window.CUIHUI_IPS && CUIHUI_IPS.infoBubble) CUIHUI_IPS.infoBubble('关于「' + p.name + '」：' + p.desc); } return; }
      var node = e.target.closest ? e.target.closest('.around-node') : null;
      if (node) { var a = byId(AROUND, node.dataset.around); if (a) { if (a.special === 'zoo') openZoo(); else if (a.special === 'shihu') openShihu(); else openItem(a, 'around', false); if (window.CUIHUI_IPS && CUIHUI_IPS.infoBubble) CUIHUI_IPS.infoBubble('关于「' + a.name + '」：' + (a.desc || a.sub || ''), 'blossom'); } return; }
      if (e.target.closest && e.target.closest('#panelClose')) { closePanel(); return; }
    });
    var fab = $('#openStory');
    if (fab) fab.addEventListener('click', function () { openStory('scenery'); });
    var mapHome = $('#mapHomeBtn');
    if (mapHome) mapHome.addEventListener('click', function (e) { e.preventDefault(); goHomeFromMap(); });
    storyFrame.addEventListener('load', function () {
      state.storyReady = true;
      if (storyAfterReady) { var afterReady = storyAfterReady; storyAfterReady = null; afterReady(); }
    });
    window.addEventListener('message', function (e) {
      if (e.source !== storyFrame.contentWindow) return;
      if (e.data && e.data.type === 'cyyx-back-to-map') closeStory();
      if (e.data && e.data.type === 'cyyx-go-home') goHomeFromMap();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (mapTour && !mapTour.hidden) { closeMapTour(true); return; }
      if (state.shihuOpen) { closeShihu(); return; }
      if (state.zooOpen) { closeZoo(); return; }
      if (!infoPanel.hidden) closePanel();
    });
    // 图片加载后保持镜头
    fitStage();
    setTimeout(showMapTourIfNeeded, 380);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
