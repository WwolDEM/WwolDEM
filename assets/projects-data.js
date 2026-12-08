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
  { id:'bnd', title:'B&D знакомства', cat:['Продукт', 'Веб-сервис'], year:2026, status:'live',
    page:'bnd.html', site:'https://bnd-znakomstva.ru/', blurb:'Сайт знакомств для студентов колледжа: от идеи до живого сервиса' }
  // Новые записи дописывай сюда — плитка в библиотеке появится автоматически.
];

// акцентный цвет каждого проекта — из него собирается шторка перехода «главная → библиотека»
window.PROJECT_COLORS = {
  mindstack: '#F2F2F2', marathon: '#FF6B00', paulrand: '#E8321A', museum: '#C9A84C',
  trifonai: '#39FF14', blaze: '#D8452B', neondarkfantasy: '#E0A35A', bnd: '#F9D3DF'
};

// шторка: одна колонка = один проект библиотеки, подпись снизу вверх
window.buildCurtain = function (box) {
  window.PROJECTS.forEach(function (p, i) {
    var col = document.createElement('i');
    col.style.background = window.PROJECT_COLORS[p.id] || '#2ec796';
    col.style.setProperty('--i', i);
    var t = document.createElement('span');
    t.textContent = String(i + 1).padStart(2, '0') + ' · ' + p.title;
    col.appendChild(t);
    box.appendChild(col);
  });
  return box;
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
