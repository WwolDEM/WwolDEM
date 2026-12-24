// Единый источник данных о проектах: библиотека рисуется отсюда, счётчики на главной считаются отсюда.
// Поля: id, title, cat (строка или массив категорий), year (число или null), status ('done' | 'live' | 'wip'), blurb,
// и ровно одно из: page (страница кейса), url (внешняя ссылка) — или ничего (строка «скоро»).
window.PROJECTS = [
  { id:'mindstack', title:'Mind Stack', cat:'Брендинг', year:2026, status:'done',
    page:'mindstack.html', blurb:'Бренд ИИ-ассистента для разработчиков' },
  { id:'marathon', title:'Marathon', cat:'Плакаты', year:null, status:'done',
    page:'marathon.html', blurb:'Серия плакатов для игры в жанре sci-fi action' },
  { id:'paulrand', title:'Пол Рэнд', cat:'Исследование', year:null, status:'done',
    page:'paulrand.html', blurb:'Исследование творчества и наследия классика графдизайна' },
  { id:'museum', title:'ГМИ СПб', cat:'Брендинг', year:null, status:'done',
    page:'museum.html', blurb:'Логотип и брендбук для Музея истории Санкт-Петербурга' },
  { id:'trifonai', title:'TrifonAI', cat:'Платформа', year:2026, status:'done',
    page:'trifonai.html', blurb:'Персональная локальная ИИ-платформа' },
  { id:'blaze', title:'blaze', cat:'Брендинг', year:2026, status:'done',
    page:'blaze.html', blurb:'Бренд одежды и снаряжения для туризма' },
  { id:'neondarkfantasy', title:'Neon Dark Fantasy', cat:'Моддинг', year:2026, status:'wip',
    page:'neondarkfantasy.html', blurb:'Визуальный мод для Ale & Tale Tavern в стиле Dark Fantasy' },
  { id:'bnd', title:'Enter знакомства', cat:['Продукт', 'Веб-сервис'], year:2026, status:'live',
    page:'bnd.html', site:'https://bnd-znakomstva.ru/', blurb:'Сайт знакомств для студентов колледжа: от идеи до живого сервиса' }
  // Новые записи дописывай сюда — плитка в библиотеке появится автоматически.
];

// колода для перехода «главная → библиотека»: одна раскладка на обеих страницах, чтобы кадры совпали
window.DECK = {
  tilt: [-4, 3, -7, 5, -2, 6, -5, 2],
  size: function () {
    var w = Math.round(Math.min(340, window.innerWidth * 0.7));
    return { w: w, h: Math.round(w * 0.62) };
  },
  // место в колоде: 0 — верхняя карта
  slot: function (i) {
    var s = this.size(), k = Math.min(i, 7);
    return { left: (window.innerWidth - s.w) / 2 + (k - 3.5) * 2.2, top: (window.innerHeight - s.h) / 2 - 30 + (k - 3.5) * 1.6,
      w: s.w, h: s.h, r: this.tilt[k] };
  },
  label: function () { return 'вся библиотека · ' + String(window.PROJECTS.length).padStart(2, '0'); },
  // копия превью карточки в отдельной «карте»
  card: function (preview, z) {
    var wrap = document.createElement('div');
    wrap.className = 'deck-card';
    wrap.style.zIndex = z;
    var cl = preview.cloneNode(true);
    cl.removeAttribute('id');
    cl.querySelectorAll('img').forEach(function (im) { im.loading = 'eager'; });
    wrap.appendChild(cl);
    document.body.appendChild(wrap);
    return wrap;
  }
};

// категории записи всегда массивом: cat может быть строкой или списком
window.projectCats = function (p) {
  return Array.isArray(p.cat) ? p.cat : [p.cat];
};

// «проектов» = всё, что не в работе
window.projectsDoneCount = function () {
  return window.PROJECTS.filter(function (p) { return p.status !== 'wip'; }).length;
};

// склонение: 1 проект, 3 проекта, 13 проектов
window.projectsWord = function (n) {
  var a = n % 100, b = n % 10;
  if (a >= 11 && a <= 14) return 'проектов';
  if (b === 1) return 'проект';
  if (b >= 2 && b <= 4) return 'проекта';
  return 'проектов';
};
