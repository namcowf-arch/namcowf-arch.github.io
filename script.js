/* ============ 配色切换 ============ */
const THEME_KEY = 'portfolio-theme';
const themeToggle = document.getElementById('themeToggle');
const themePanel = document.getElementById('themePanel');
const themeOptions = Array.from(document.querySelectorAll('.theme-option'));

function applyTheme(theme) {
  if (theme === 'warm') {
    document.documentElement.removeAttribute('data-theme');
  } else {
    document.documentElement.setAttribute('data-theme', theme);
  }
  themeOptions.forEach(opt => opt.classList.toggle('active', opt.dataset.theme === theme));
  try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
}

// 读取已保存的主题
let savedTheme = 'warm';
try { savedTheme = localStorage.getItem(THEME_KEY) || 'warm'; } catch (e) {}
applyTheme(savedTheme);

// 展开/收起面板
themeToggle.addEventListener('click', (e) => {
  e.stopPropagation();
  const open = themePanel.classList.toggle('open');
  themeToggle.setAttribute('aria-expanded', open);
});

// 选择主题
themeOptions.forEach(opt => {
  opt.addEventListener('click', () => {
    applyTheme(opt.dataset.theme);
    themePanel.classList.remove('open');
    themeToggle.setAttribute('aria-expanded', 'false');
  });
});

// 点击外部关闭面板
document.addEventListener('click', (e) => {
  if (!document.getElementById('themeSwitcher').contains(e.target)) {
    themePanel.classList.remove('open');
    themeToggle.setAttribute('aria-expanded', 'false');
  }
});

/* ============ 导航状态 ============ */
const header = document.getElementById('header');
const menuToggle = document.getElementById('menuToggle');
const nav = document.getElementById('nav');

window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 30);
}, { passive: true });

menuToggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuToggle.classList.toggle('open', open);
  menuToggle.setAttribute('aria-expanded', open);
});

nav.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuToggle.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  });
});

/* 回到顶部：强制滚动，避免 hash 已是 #top 时点击无效 */
function scrollToTop(e) {
  if (e) e.preventDefault();
  history.replaceState(null, '', location.pathname + location.search);
  var se = document.scrollingElement || document.documentElement;
  try { window.scrollTo({ top: 0, behavior: 'smooth' }); }
  catch (err) { window.scrollTo(0, 0); }
  // 兜底：部分内嵌预览环境对平滑滚动支持不佳，延迟强制归零
  setTimeout(function () {
    if (se && se.scrollTop > 2) window.scrollTo(0, 0);
  }, 450);
}
document.querySelectorAll('.back-top').forEach(el => {
  el.addEventListener('click', scrollToTop);
});
document.querySelectorAll('a.logo').forEach(el => {
  el.addEventListener('click', (e) => {
    if (e.target.closest('.avatar-trigger')) return;
    scrollToTop(e);
  });
});

/* ============ 渲染作品单元 ============ */
const unitsContainer = document.getElementById('units');
const unitNav = document.getElementById('unitNav');

let unitNavHTML = '';
let unitsHTML = '';

WORK_UNITS.forEach((unit, ui) => {
  // 导航项
  unitNavHTML += `<a href="#unit-${unit.id}" class="unit-nav-item${ui === 0 ? ' active' : ''}"><span class="un-num">${unit.no}</span><span class="un-name">${unit.title}</span></a>`;

  // 作品卡片
  let cardsHTML = '';
  unit.works.forEach((work, wi) => {
    const hasImg = work.img && work.img.trim() !== '';
    const thumb = hasImg
      ? `<div class="work-thumb"><img src="assets/img/${work.img}" alt="${work.title}" loading="lazy" /></div>`
      : `<div class="work-thumb placeholder"><div class="ph-icon">✳</div><div class="ph-text">作品图片待替换</div><div class="ph-index">${String(wi + 1).padStart(2, '0')}</div></div>`;
    cardsHTML += `
      <figure class="work-card${hasImg ? '' : ' is-placeholder'}"
        data-title="${work.title}" data-year="${work.year}" data-tag="${work.tag}" data-img="${work.img || ''}">
        ${thumb}
        <figcaption>
          <span class="w-title">${work.title}</span>
          <span class="w-meta">${work.tag} · ${work.year}</span>
        </figcaption>
      </figure>`;
  });

  unitsHTML += `
    <article class="unit" id="unit-${unit.id}">
      <div class="unit-head">
        <div class="unit-head-main">
          <span class="unit-no">${unit.no}</span>
          <div class="unit-heading">
            <h3 class="unit-title">${unit.title}</h3>
            <span class="unit-en">${unit.en}</span>
          </div>
        </div>
        <p class="unit-desc">${unit.desc}</p>
      </div>
      <div class="work-grid">${cardsHTML}</div>
    </article>`;
});

unitNav.innerHTML = unitNavHTML;
unitsContainer.innerHTML = unitsHTML;

/* 单元导航高亮 + 滚动平滑定位 */
const unitNavItems = Array.from(unitNav.querySelectorAll('.unit-nav-item'));
const units = Array.from(unitsContainer.querySelectorAll('.unit'));

unitNavItems.forEach(item => {
  item.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.querySelector(item.getAttribute('href'));
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

const unitObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const id = 'unit-' + entry.target.id.replace('unit-', '');
    unitNavItems.forEach(item => item.classList.toggle('active', item.getAttribute('href') === '#' + id));
  });
}, { rootMargin: '-30% 0px -60% 0px' });
units.forEach(unit => unitObserver.observe(unit));

/* ============ 滚动进场 ============ */
const revealTargets = [
  ...document.querySelectorAll('.section-head, .unit-head, .work-card, .about-left, .about-right, .service-item, .contact-inner')
];
revealTargets.forEach(el => el.classList.add('reveal'));

const io = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), (i % 6) * 60);
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
revealTargets.forEach(el => io.observe(el));

/* ============ 数字滚动 ============ */
const statObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = +el.dataset.count;
    const suffix = el.dataset.suffix || '';
    let start = 0;
    const duration = 1100;
    const step = (ts) => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(eased * target) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    statObserver.unobserve(el);
  });
}, { threshold: 0.5 });
document.querySelectorAll('.stat-num').forEach(el => statObserver.observe(el));

/* ============ 灯箱 ============ */
const lightbox = document.getElementById('lightbox');
const lbImage = document.getElementById('lbImage');
const lbTitle = document.getElementById('lbTitle');
const lbMeta = document.getElementById('lbMeta');
const lbClose = document.getElementById('lbClose');
const lbPrev = document.getElementById('lbPrev');
const lbNext = document.getElementById('lbNext');
const lbFigure = lightbox.querySelector('.lb-figure');

let currentIndex = 0;
let allCards = [];

function openLightbox(card) {
  allCards = Array.from(document.querySelectorAll('.work-card:not(.is-placeholder)'));
  currentIndex = allCards.indexOf(card);
  lbPrev.hidden = false;
  lbNext.hidden = false;
  renderLightbox();
  lightbox.hidden = false;
  requestAnimationFrame(() => lightbox.classList.add('open'));
  document.body.style.overflow = 'hidden';
}

function openPortraitLightbox() {
  allCards = [];
  currentIndex = -1;
  lbImage.src = 'assets/img/portrait.jpg';
  lbImage.alt = '季祥';
  lbTitle.textContent = '季祥';
  lbMeta.textContent = '个人照片';
  lbFigure.classList.remove('is-placeholder');
  lbPrev.hidden = true;
  lbNext.hidden = true;
  lightbox.hidden = false;
  requestAnimationFrame(() => lightbox.classList.add('open'));
  document.body.style.overflow = 'hidden';
}

function renderLightbox() {
  const card = allCards[currentIndex];
  if (!card) return;
  const img = card.querySelector('img');
  lbImage.src = img.src;
  lbImage.alt = img.alt;
  lbTitle.textContent = card.dataset.title;
  lbMeta.textContent = card.dataset.tag + ' · ' + card.dataset.year;
  lbFigure.classList.remove('is-placeholder');
}

function closeLightbox() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
  setTimeout(() => { lightbox.hidden = true; }, 300);
}

function navigate(dir) {
  currentIndex = (currentIndex + dir + allCards.length) % allCards.length;
  renderLightbox();
}

document.querySelectorAll('.work-card:not(.is-placeholder)').forEach(card => {
  card.addEventListener('click', () => openLightbox(card));
});

document.querySelectorAll('.avatar-trigger').forEach(el => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    openPortraitLightbox();
  });
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openPortraitLightbox();
    }
  });
});

lbClose.addEventListener('click', closeLightbox);
lbPrev.addEventListener('click', () => navigate(-1));
lbNext.addEventListener('click', () => navigate(1));
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});
document.addEventListener('keydown', (e) => {
  if (lightbox.hidden) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') navigate(-1);
  if (e.key === 'ArrowRight') navigate(1);
});
