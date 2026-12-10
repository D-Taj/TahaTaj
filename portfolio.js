// ۱. غیرفعال کردن کلیک راست
document.addEventListener('contextmenu', e => e.preventDefault());


// ۲. متن‌های دو زبانه / Translations
const I18N = {
  fa: {
    pageTitle: 'نمونه کارهای طاها تاج',
    heading: 'نمونه‌کارهای <span>طاها تاج</span>',
    back: 'بازگشت به صفحه اصلی ↵',
    langBtn: 'English',
    filters: {
      all: 'همه نمونه‌کارها',
      robotics: 'رباتیک',
      programming: 'برنامه‌نویسی',
      web: 'طراحی سایت',
      '3d': 'طراحی سه بعدی',
      other: 'نمونه کارهای دیگر' ,
      android: 'اندروید' 
    },
    badges: {
      robotics: 'رباتیک',
      programming: 'برنامه‌نویسی',
      web: 'طراحی سایت',
      '3d': 'طراحی سه بعدی',
      other: 'سایر' ,
      android: 'اندروید'
    },
    showVideo: '🎥 مشاهده ویدیو پروژه',
    showImage: '🖼️ مشاهده عکس پروژه',
    projectLink: 'مشاهده لینک پروژه ↗',
    youtubeLink: '▶ مشاهده مستقیم در یوتیوب (اگر ویدیو پخش نشد)'
  },
  en: {
    pageTitle: "Taha Taj's Portfolio",
    heading: "<span>Taha Taj</span>'s Portfolio",
    back: '← Back to Home',
    langBtn: 'فارسی',
    filters: {
      all: 'All Projects',
      robotics: 'Robotics',
      programming: 'Programming',
      web: 'Web Design',
      '3d': '3D Design',
      other: 'Other Projects' ,
      android: 'android'
    },
    badges: {
      robotics: 'Robotics',
      programming: 'Programming',
      web: 'Web Design',
      '3d': '3D Design',
      other: 'Other' ,
      android: 'android'
    },
    showVideo: '🎥 Watch Project Video',
    showImage: '🖼️ View Project Image',
    projectLink: 'View Project Link ↗',
    youtubeLink: "▶ Watch directly on YouTube (if the video doesn't play)"
  }
};

let lang = 'fa';
try {
  const saved = localStorage.getItem('portfolio-lang');
  if (saved === 'fa' || saved === 'en') lang = saved;
} catch (e) {}

// ۳. استخراج آی‌دی یوتیوب از لینک یا آی‌دی خالی
function getYouTubeId(input) {
  if (!input) return '';
  input = input.trim();
  if (/^[\w-]{6,}$/.test(input)) return input; // خود آی‌دی
  try {
    const url = new URL(input);
    if (url.hostname.includes('youtu.be')) return url.pathname.slice(1);
    if (url.searchParams.get('v')) return url.searchParams.get('v');
    const m = url.pathname.match(/\/(embed|shorts|live)\/([\w-]+)/);
    if (m) return m[2];
  } catch (e) {}
  return '';
}

// ۴. عناصر صفحه
const filterBtns = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');
const modal = document.getElementById('projectModal');
const closeModal = document.querySelector('.close-modal');
const modalTitle = document.getElementById('modalTitle');
const modalDesc = document.getElementById('modalDesc');
const modalLink = document.getElementById('modalLink');
const youtubeFallback = document.getElementById('youtubeFallback');
const modalMediaContainer = document.getElementById('modalMediaContainer');
const toggleMediaBtn = document.getElementById('toggleMediaBtn');
const langBtn = document.getElementById('langBtn');

let currentCard = null;
let currentImage = '';
let currentVideoId = '';
let isShowingVideo = false;

// ۵. اعمال زبان روی کل صفحه
function applyLanguage() {
  const t = I18N[lang];

  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
  document.body.dir = document.documentElement.dir;
  document.title = t.pageTitle;

  document.getElementById('pageHeading').innerHTML = t.heading;
  document.getElementById('backHome').textContent = t.back;
  langBtn.textContent = t.langBtn;

  filterBtns.forEach(btn => {
    btn.textContent = t.filters[btn.dataset.filter];
  });

  projectCards.forEach(card => {
    const title = card.dataset['title' + cap(lang)];
    card.querySelector('h3').textContent = title;
    card.querySelector('p').textContent = card.dataset['sub' + cap(lang)];
    card.querySelector('.category-badge').textContent = t.badges[card.dataset.category];
    card.querySelector('img').alt = title;
  });

  modalLink.textContent = t.projectLink;
  youtubeFallback.textContent = t.youtubeLink;

  // اگر پاپ‌آپ باز است، متن‌هایش هم عوض شود
  if (currentCard) {
    modalTitle.textContent = currentCard.dataset['title' + cap(lang)];
    modalDesc.textContent = currentCard.dataset['desc' + cap(lang)];
    updateToggleText();
    if (!isShowingVideo) renderMedia();
  }
}

function cap(l) {
  return l === 'fa' ? 'Fa' : 'En';
}

langBtn.addEventListener('click', () => {
  lang = lang === 'fa' ? 'en' : 'fa';
  try { localStorage.setItem('portfolio-lang', lang); } catch (e) {}
  applyLanguage();
});

// ۶. فیلتر دسته‌بندی
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.dataset.filter;
    projectCards.forEach(card => {
      card.style.display =
        (filter === 'all' || card.dataset.category === filter) ? 'block' : 'none';
    });
  });
});

// ۷. پاپ‌آپ
function updateToggleText() {
  const t = I18N[lang];
  toggleMediaBtn.textContent = isShowingVideo ? t.showImage : t.showVideo;
}

function renderMedia() {
  if (isShowingVideo && currentVideoId) {
    // نمایش ویدیو از یوتیوب (بدون آپلود فایل)
    modalMediaContainer.innerHTML =
      `<iframe src="https://www.youtube.com/embed/${currentVideoId}?autoplay=1&rel=0&playsinline=1&origin=${encodeURIComponent(location.origin)}"
        title="YouTube video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  } else {
    const img = document.createElement('img');
    img.src = currentImage;
    img.alt = modalTitle.textContent;
    modalMediaContainer.innerHTML = '';
    modalMediaContainer.appendChild(img);
  }
}

function closeProjectModal() {
  modal.classList.remove('active');
  modalMediaContainer.innerHTML = ''; // توقف ویدیو
  currentCard = null;
}

projectCards.forEach(card => {
  card.addEventListener('click', () => {
    currentCard = card;
    currentImage = card.dataset.imageSrc;
    currentVideoId = getYouTubeId(card.dataset.youtube);

    modalTitle.textContent = card.dataset['title' + cap(lang)];
    modalDesc.textContent = card.dataset['desc' + cap(lang)];
    modalLink.href = card.dataset.link;

    isShowingVideo = false;
    renderMedia();
    updateToggleText();

    if (currentVideoId) {
      toggleMediaBtn.classList.remove('hidden');
      youtubeFallback.href = 'https://www.youtube.com/watch?v=' + currentVideoId;
      youtubeFallback.classList.remove('hidden');
    } else {
      toggleMediaBtn.classList.add('hidden');
      youtubeFallback.classList.add('hidden');
    }

    modal.classList.add('active');
  });
});

toggleMediaBtn.addEventListener('click', () => {
  isShowingVideo = !isShowingVideo;
  renderMedia();
  updateToggleText();
});

closeModal.addEventListener('click', closeProjectModal);

window.addEventListener('click', e => {
  if (e.target === modal) closeProjectModal();
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeProjectModal();
});

// شروع
applyLanguage();

