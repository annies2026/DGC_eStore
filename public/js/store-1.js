
// Local catalog fallback: used only when saved data is absent or invalid.
// Edit these defaults for fresh browsers. Existing localStorage data is never overwritten.
const dgcFallbackData = {"dgc_games":[{"slug":"mlbb","title":"Mobile Legends: Bang Bang","image":"assets/8e199f131fa0ea55352cec6c.webp","stock":"in","hasModal":true,"priority":1},{"slug":"load","title":"Mobile Load Service","image":"assets/e8ca67ceb9a0e972b8133c45.webp","stock":"in","hasModal":false,"process":"Order","priority":2,"link":"cxloadingservice.html"}],"dgc_modal_games":[{"parent":"mlbb","title":"MLBB Skin Gifting","image":"assets/8e199f131fa0ea55352cec6c.webp","stock":"in","process":"Order","priority":1,"link":"cxmlbbgifting.html"},{"parent":"mlbb","title":"Verified Squad Rental","image":"assets/6866f0fc0c462b34f5eaed57.webp","stock":"in","process":"Order","priority":2,"link":"dgc-category:squad"},{"parent":"mlbb","title":"Tournament Lobby","image":"assets/15defaa5f0a57afcbddc323e.webp","stock":"in","process":"Order","priority":3,"link":"cxtlobby.html"}],"dgc_sliders":[{"game":"home","image":"assets/db66d56a08e112a46138664f.webp","title":"Welcome","subtitle":"","link":"https://m.me/dgcestore","priority":1},{"game":"home","image":"assets/7cc67a521778c42144cfdba8.webp","title":"December Starlight · ₱179","subtitle":"Suyou — Frostblade Duelist","link":"dgc-category:starlight","priority":2,"poster":false,"start":"2026-12-01T00:00:00+08:00","end":"2026-12-31T23:59:59+08:00"},{"game":"home","image":"assets/6866f0fc0c462b34f5eaed57.webp","title":"Verified Squad Rental","subtitle":"Explore squad rental services.","link":"dgc-category:squad","priority":3},{"game":"home","image":"assets/15defaa5f0a57afcbddc323e.webp","title":"Tournament Lobby","subtitle":"Explore tournament lobby services.","link":"cxtlobby.html","priority":4}]};
function readDgcCatalog(key) {
  try {
    const stored = localStorage.getItem(key);
    if (stored !== null) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.warn('Local catalog unavailable:', key);
  }
  return dgcFallbackData[key] || [];
}

// ==================== PARTICLE SYSTEM ====================

function createParticles() {
  const container = document.getElementById('particles');
  if(!container || container.childElementCount || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const particleCount = window.matchMedia("(max-width: 650px)").matches ? 5 : 9;
  
  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.style.left = Math.random() * 100 + '%';
    particle.style.animationDelay = Math.random() * 15 + 's';
    particle.style.animationDuration = (15 + Math.random() * 10) + 's';
    container.appendChild(particle);
  }
}

// ==================== PAYMENT METHODS CHECK ====================

function checkPaymentMethods() {
  let paymentEnabled = null;
  try { paymentEnabled = localStorage.getItem('dgc_payment_methods_enabled'); } catch (err) {}
  const paymentSection = document.getElementById('paymentMethodsSection');
  
  if (paymentEnabled === 'true') {
    paymentSection.style.display = 'block';
  }
}

// ==================== HAMBURGER MENU & SIDE PANEL ====================

const hamburgerBtn = document.getElementById('hamburgerBtn');
const panel = document.getElementById('panel');
const overlay = document.getElementById('overlay');
const closePanel = document.getElementById('closePanel');

hamburgerBtn.onclick = () => {
  panel.classList.add('active');
  overlay.classList.add('active');
};

closePanel.onclick = () => {
  panel.classList.remove('active');
  overlay.classList.remove('active');
};

overlay.onclick = () => {
  panel.classList.remove('active');
  overlay.classList.remove('active');
};

// ==================== GUEST TOOLS DROPDOWN ====================

const toolsBtn = document.getElementById('toolsBtn');
const toolsMenu = document.getElementById('toolsMenu');
const guestTools = document.getElementById('guestTools');

toolsBtn.onclick = (e) => {
  e.stopPropagation();
  openWish();
};

document.addEventListener('click', (e) => {
  if (!guestTools.contains(e.target)) {
    toolsMenu.classList.remove('active');
  }
});

// ==================== MUSIC TOGGLE ====================

const musicToggle = document.getElementById('musicToggle');
const bgMusic = document.getElementById('bgMusic');
let isMusicPlaying = false;
let musicEffectsEnabled=false;
let musicRequest=0;
musicToggle.onclick = async () => {
  musicEffectsEnabled=!musicEffectsEnabled;
  const request=++musicRequest;
  motion=musicEffectsEnabled; write('motion',motion); updateMotion();
  musicToggle.setAttribute('aria-pressed',String(musicEffectsEnabled));
  musicToggle.style.background=musicEffectsEnabled?'linear-gradient(135deg,var(--gold-light),var(--gold-base))':'';
  musicToggle.style.color=musicEffectsEnabled?'var(--teal-deep)':'';
  if(!musicEffectsEnabled){bgMusic.pause();isMusicPlaying=false;return;}
  try{bgMusic.volume=.6;await bgMusic.play();if(request!==musicRequest){if(!musicEffectsEnabled)bgMusic.pause();return;}isMusicPlaying=true;}
  catch{if(request===musicRequest){isMusicPlaying=false;toast('Effects enabled. Place chill.mp3 beside the HTML to enable music.');}}
};
musicToggle.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();musicToggle.click();}});

// ==================== SCROLL TO TOP ====================

const scrollToTopBtn = document.getElementById('scrollToTop');

window.onscroll = () => {
  if (document.body.scrollTop > 300 || document.documentElement.scrollTop > 300) {
    scrollToTopBtn.classList.add('visible');
  } else {
    scrollToTopBtn.classList.remove('visible');
  }
};

function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
}

// ==================== SEARCH MODAL ====================

const searchBtn = document.getElementById('searchBtn');
const searchModal = document.getElementById('searchModal');
const searchModalInput = document.getElementById('searchModalInput');
const searchResultsGrid = document.getElementById('searchResultsGrid');
let allGamesData = [];

function toggleSearchModal() {
  const isActive = searchModal.classList.contains('active');
  if (isActive) {
    searchModal.classList.remove('active');
    document.body.style.overflow = '';
  } else {
    searchModal.classList.add('active');
    document.body.style.overflow = 'hidden';
    searchModalInput.focus();
    loadAllGamesForSearch();
  }
}

searchBtn.onclick = (e) => {
  e.stopPropagation();
  toggleSearchModal();
};

searchModal.onclick = (e) => {
  if (e.target === searchModal) {
    toggleSearchModal();
  }
};

let dgcSearchTimer;searchModalInput.addEventListener('input', (e) => {clearTimeout(dgcSearchTimer);const query=e.target.value.toLowerCase();dgcSearchTimer=setTimeout(()=>filterSearchResults(query),100);});

function loadAllGamesForSearch(){if(!allGamesData.length)allGamesData=products.map(p=>({title:p.name,imgKey:p.img,stock:'in',process:'Packages',type:'product',productId:p.id,category:p.cat,searchText:[p.name,...p.packages.map(k=>k.name)].join(' ').toLowerCase()}));filterSearchResults(searchModalInput.value.toLowerCase());}

function renderSearchResults(games, offset=0) {
  if(offset===0)searchResultsGrid.innerHTML = '';else searchResultsGrid.querySelector('.dgc-search-more')?.remove();const fragment=document.createDocumentFragment();
  
  if (games.length === 0) {
    searchResultsGrid.innerHTML = '<div class="search-no-results">No games found</div>';
    return;
  }
  
  games.slice(offset,offset+36).forEach(g => {
    const c = document.createElement("div");
    c.className = "game-card";
    if (g.stock !== "in") c.classList.add("disabled");
    
    c.innerHTML = `
      
      ${photo(g.imgKey||get(g.productId)?.img||'diamond',g.title)}
      <div>
        <h4>${esc(g.title)}</h4>
        <span>${g.type === 'modal' ? 'Sub-service' : 'Main Game'} <i class='fas fa-chevron-right' style='font-size:10px;'></i></span>
      </div>`;
    
    c.onclick = () => {
      if (g.stock !== "in") return;
      toggleSearchModal();
      if(g.productId){openSpecificProduct(g.productId);} else if (g.link) {
        navigateDgc(g.link);
      } else if (g.parent) {
        const parentGame = allGamesData.find(game => game.slug === g.parent);
        if (parentGame) {
          openModal(parentGame, allGamesData.filter(game => game.type === 'modal' && game.parent === g.parent));
        }
      }
    };
    
    fragment.appendChild(c);
  });
  if(offset+36<games.length){const more=document.createElement('button');more.type='button';more.className='secondary dgc-search-more';more.textContent='Show more ('+(games.length-offset-36)+')';more.onclick=()=>renderSearchResults(games,offset+36);fragment.appendChild(more);}searchResultsGrid.appendChild(fragment);
}

function filterSearchResults(query) {
  const filtered = allGamesData.filter(g => 
    (g.searchText||g.title.toLowerCase()).includes(query) || 
    (g.parent && g.parent.toLowerCase().includes(query))
  );
  renderSearchResults(filtered);
}

// Window load event
window.addEventListener("load", () => {
  const loader = document.getElementById("pageLoader");
  if (loader) {
    loader.style.opacity = "0";
    setTimeout(() => loader.remove(), 500);
  }
  
  createParticles();
  checkPaymentMethods();
});

/* ================= SLIDER ENGINE ================= */
const now = new Date();
const currentGame = document.body.dataset.game;
const raw = readDgcCatalog("dgc_sliders").map((s,i)=>i===0&&s.title==='DGC eStore'?{...s,title:'Welcome',subtitle:''}:s);if(!raw.some(s=>s.link==='dgc-category:starlight'))raw.splice(1,0,dgcFallbackData.dgc_sliders.find(s=>s.link==='dgc-category:starlight'));

const sliderData = raw
  .filter(s => {
    if (s.game && s.game !== currentGame) return false;
    const st = s.start ? new Date(s.start.replace(" ", "T")) : null;
    const en = s.end ? new Date(s.end.replace(" ", "T")) : null;
    if (st && now < st) return false;
    if (en && now > en) return false;
    return true;
  })
  .sort((a, b) => {
    if (a.featured && !b.featured) return -1;
    if (!a.featured && b.featured) return 1;
    return (a.priority || 99) - (b.priority || 99);
  });

const slides = document.getElementById("slides");
const dots = document.getElementById("dots");
let idx = 0;
let dgcSliderVisible=true;
if(window.IntersectionObserver){const el=document.getElementById("mainSlider");if(el)new IntersectionObserver(([e])=>{dgcSliderVisible=e.isIntersecting;}).observe(el);}

function initSlider() {
  if (sliderData.length === 0) return;
  
  sliderData.forEach((s, i) => {
    const d = document.createElement("div");
    d.className = "slide"+(s.poster?" dgc-poster-slide":"");
    d.dataset.bg=s.image;if(i===0)d.style.backgroundImage=`url('${s.image}')`;
    d.onclick = () => navigateDgc(s.link);
    d.innerHTML = `
      <div class="slide-content">
        <h1>${s.title}</h1>
        <p>${s.subtitle}</p>
        ${s.end ? `<div class="countdown" data-end="${s.end}"><i class="fas fa-clock"></i> <span></span></div>` : ""}
      </div>`;
    slides.appendChild(d);

    const dot = document.createElement("div");
    dot.className = "dot" + (i === 0 ? " active" : "");
    dot.onclick = () => goSlide(i);
    dots.appendChild(dot);
  });
  
  setInterval(() => {
    if (sliderData.length < 2 || document.hidden || document.body.dataset.motion==='off' || document.querySelector('dialog[open]') || !dgcSliderVisible) return;
    idx = (idx + 1) % sliderData.length;
    goSlide(idx);
  }, 4000);
}

function goSlide(i) {
  idx = i; const slide=slides.children[i];if(slide&&!slide.style.backgroundImage&&slide.dataset.bg)slide.style.backgroundImage=`url('${slide.dataset.bg}')`;
  slides.style.transform = `translateX(-${i * 100}%)`;
  document.querySelectorAll(".dot").forEach((d, n) => {
    d.classList.toggle("active", n === i);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSlider);
} else {
  initSlider();
}

/* COUNTDOWN */
setInterval(() => {
  if(document.hidden || !dgcSliderVisible) return;
  document.querySelectorAll(".countdown").forEach(c => {
    const end = new Date(c.dataset.end.replace(" ", "T"));
    const diff = end - new Date();
    const span = c.querySelector('span') || c;
    if (diff <= 0) { span.textContent = "Promo ended"; return; }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor(diff / 3600000) % 24;
    const m = Math.floor(diff / 60000) % 60;
    const s = Math.floor(diff / 1000) % 60;
    span.textContent = `${d}d ${h}h ${m}m ${s}s`;
  });
}, 1000);

/* ================= GAMES ================= */
function loadGames(){if(typeof renderCategoryCards==='function')renderCategoryCards();}

function openModal(game, modalGames) {
  const modalTitle = document.getElementById("modalTitle");
  const modalGrid = document.getElementById("modalGrid");
  const dynamicModal = document.getElementById("dynamicModal");
  
  if (!modalTitle || !modalGrid || !dynamicModal) return;
  
  modalTitle.textContent = game.title;
  modalGrid.innerHTML = "";
  modalGames
    .filter(m => m.parent === game.slug && m.stock === "in")
    .sort((a, b) => a.priority - b.priority)
    .forEach(m => {
      const c = document.createElement("div");
      c.className = "game-card";
      c.innerHTML = `
        <span class="badge">${m.process}</span>
        <img src="${m.image}">
        <div>
          <h4>${m.title}</h4>
          <span>${game.title} <i class='fas fa-chevron-right' style='font-size:10px;'></i></span>
        </div>`;
      c.onclick = () => navigateDgc(m.link);
      modalGrid.appendChild(c);
    });
  dynamicModal.style.display = "flex";
}

function closeModal() {
  const dynamicModal = document.getElementById("dynamicModal");
  if (dynamicModal) {
    dynamicModal.style.display = 'none';
  }
}

function filterGames(q) {
  q = q.toLowerCase();
  document.querySelectorAll(".game").forEach(c => {
    c.style.display = c.dataset.name.includes(q) ? "" : "none";
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', loadGames);
} else {
  loadGames();
}

/* ================= FOOTER QR ================= */
function showQR(src) {
  const qrImage = document.getElementById('qrImage');
  const qrModal = document.getElementById('qrModal');
  if (qrImage && qrModal) {
    qrImage.src = src;
    qrModal.style.display = 'flex';
  }
}

function navigateDgc(link){if(typeof link==='string'&&link.startsWith('dgc-category:')){setCat(link.split(':')[1],true);return;}const map={'cxloadingservice.html':'load','cxmlbbgifting.html':'skins','cxrentingvsquad.html':'squad','cxtlobby.html':'lobby'};if(map[link]){closeModal();setCat(map[link],true);}else if(link){location.href=link}}
