/* v42 · 文化建设刮刮乐：素材替换为用户原创的五张《CUIHUI CULTURE POSTER》海报。
   编号与用户原稿一致：01非遗联合体 → 02昆曲基地 → 03读懂苏州 → 04文正书院 → 05评弹学校。
   保留原 CULTURE_POSTERS 数据结构及 svg 字段（值改为 img 标签），刮刮乐与卡片均自动使用新图。 */
(function () {
  'use strict';
  var base = 'assets/img/culture/posters/';
  function art(id, alt) { return '<img class="culture-poster-img" src="' + base + id + '.webp" alt="' + alt + '" width="1080" height="1440" draggable="false" decoding="async" loading="lazy">'; }
  var P = {
    heritage: {
      no: '01', name: '非遗联合体', en: 'INTANGIBLE HERITAGE ALLIANCE',
      foil: ['#D9C596', '#E9B65A', '#B7654D', '#8EA68D'],
      svg: art('heritage', '非遗联合体文化海报：木版年画、苏绣、制扇、缂丝、剧装，把老手艺刻进新日常')
    },
    kunqu: {
      no: '02', name: '昆曲基地', en: 'KUNQU OPERA BASE',
      foil: ['#D9B777', '#EBCB77', '#83A79B', '#BBA8BA'],
      svg: art('kunqu', '昆曲基地文化海报：水袖轻扬，水磨江南，四时入窗，一声水磨')
    },
    cityclass: {
      no: '03', name: '读懂苏州', en: 'READING SUZHOU · THE CITY AS CLASSROOM',
      foil: ['#D7C17C', '#EAB069', '#D98350', '#91A38B'],
      svg: art('cityclass', '读懂苏州文化海报：把整座城市变成一所大学，一座城就是一所大学')
    },
    academy: {
      no: '04', name: '文正书院', en: 'WENZHENG ACADEMY',
      foil: ['#CDBE8B', '#E8C66F', '#80A99A', '#C8C69B'],
      svg: art('academy', '文正书院文化海报：以文正脉，养城院学风；先忧后乐，文脉长明')
    },
    pingtan: {
      no: '05', name: '评弹学校', en: 'PINGTAN SCHOOL · THREE STRINGS IN RHYTHM',
      foil: ['#C7A66F', '#D49863', '#927B99', '#5F9E9F'],
      svg: art('pingtan', '评弹学校文化海报：一开口便是江南，三弦琵琶一开口，江南就在耳边')
    }
  };
  window.CULTURE_POSTERS = P;
})();
