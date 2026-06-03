
/* ================================================================
   PORTFOLIO — script.js
   Sections:
     1. Active Nav Link on Scroll
     2. Carousel buat section experiences
     3. Like Button Toggle
================================================================ */

const sections = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav-links a');

const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(l => l.classList.remove('active'));
      const match = document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
      if (match) match.classList.add('active');
    }
  });
}, { threshold: 0.35 });

sections.forEach(s => sectionObserver.observe(s));


/* ----------------------------------------------------------------
 3D Coverflow Carousel ini biar pas di klik yg di kiri ke tengah jadi besar karuntya
---------------------------------------------------------------- */
(function initCarousel() {
  const cards     = Array.from(document.querySelectorAll('.exp-card'));
  const dotsWrap  = document.getElementById('carouselDots');
  const prevBtn   = document.getElementById('carouselPrev');
  const nextBtn   = document.getElementById('carouselNext');

  if (!cards.length) return;

  let active = Math.floor(cards.length / 2); 

  const posClass = {
    '-2': 'pos-left2',
    '-1': 'pos-left1',
     '0': 'pos-center',
     '1': 'pos-right1',
     '2': 'pos-right2',
  };

  cards.forEach((_, i) => {
    const dot = document.createElement('div');
    dot.className = 'carousel-dot';
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  function render() {
    const dots = dotsWrap.querySelectorAll('.carousel-dot');

    cards.forEach((card, i) => {
      card.className = card.className.replace(/\bpos-\S+/g, '').trim();

      const offset = i - active;

      if (posClass[offset] !== undefined) {
        card.classList.add(posClass[offset]);
      } else {
        card.classList.add('pos-hidden');
      }
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === active);
    });
  }

  function goTo(index) {
    active = Math.max(0, Math.min(cards.length - 1, index));
    render();
  }

  cards.forEach((card, i) => {
    card.addEventListener('click', function (e) {
      if (e.target.closest('.photo-slot')) return;
      goTo(i);
    });
  });

  prevBtn && prevBtn.addEventListener('click', () => goTo(active - 1));
  nextBtn && nextBtn.addEventListener('click', () => goTo(active + 1));

  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  goTo(active - 1);
    if (e.key === 'ArrowRight') goTo(active + 1);
  });

  let touchStartX = 0;
  const carousel = document.getElementById('carousel');
  if (carousel) {
    carousel.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
    carousel.addEventListener('touchend',   e => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) goTo(active + (diff > 0 ? 1 : -1));
    });
  }

  render();
})();



function toggleLike(btn) {
  btn.classList.toggle('liked');
}

function sendMsg() {
  const name  = document.getElementById('c-name').value.trim();
  const email = document.getElementById('c-email').value.trim();
  const msg   = document.getElementById('c-msg').value.trim();

  if (!name || !email || !msg) {
    alert('Please fill in all fields.');
    return;
  }

  const toast = document.getElementById('toast');
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);

  document.getElementById('c-name').value  = '';
  document.getElementById('c-email').value = '';
  document.getElementById('c-msg').value   = '';
}

function sparkleStar() {
  const countEl = document.getElementById('sparkleCount');
  const sparkleWindow = document.querySelector('.sparkle-window');
  if (!countEl || !sparkleWindow) return;

  const count = Number(countEl.textContent) || 0;
  countEl.textContent = count + 1;

  const burst = document.createElement('span');
  burst.className = 'sparkle-burst';
  burst.style.left = `${20 + Math.random() * 60}%`;
  burst.style.top = `${20 + Math.random() * 55}%`;
  sparkleWindow.appendChild(burst);
  setTimeout(() => burst.remove(), 700);
}


(function initProjectGalleries() {
  const cards = document.querySelectorAll('.project-card[data-images]');
  if (!cards.length) return;

  cards.forEach(card => {
    const raw = card.getAttribute('data-images') || '';
    const urls = raw.split(',').map(s => s.trim()).filter(Boolean);
    const imageContainer = card.querySelector('.project-card__image');
    if (!imageContainer || !urls.length) return;

    imageContainer.innerHTML = '';

    const track = document.createElement('div'); track.className = 'gallery-track';
    urls.forEach((u, i) => {
      const img = document.createElement('img');
      img.className = 'gallery-img';
      img.src = u;
      img.alt = (card.querySelector('.project-card__header')?.textContent || 'Project') + ' screenshot ' + (i+1);
      track.appendChild(img);
    });
    imageContainer.appendChild(track);

    // Controls
    const controls = document.createElement('div'); controls.className = 'gallery-controls';
    const prev = document.createElement('button'); prev.className = 'gallery-prev'; prev.setAttribute('aria-label','Previous'); prev.innerHTML = '<i class="fa-solid fa-chevron-left"></i>';
    const next = document.createElement('button'); next.className = 'gallery-next'; next.setAttribute('aria-label','Next'); next.innerHTML = '<i class="fa-solid fa-chevron-right"></i>';
    controls.appendChild(prev); controls.appendChild(next);
    imageContainer.appendChild(controls);

    // Dots + counter
    const dotsWrap = document.createElement('div'); dotsWrap.className = 'gallery-dots';
    urls.forEach((_, i) => {
      const b = document.createElement('button'); b.className = 'gallery-dot'; b.type = 'button';
      b.addEventListener('click', () => show(i));
      dotsWrap.appendChild(b);
    });
    imageContainer.appendChild(dotsWrap);

    const counter = document.createElement('div'); counter.className = 'gallery-counter'; imageContainer.appendChild(counter);

    let index = 0;
    function show(i) {
      index = (i + urls.length) % urls.length;
      track.style.transform = `translateX(${ -index * 100 }%)`;
      const dotButtons = dotsWrap.querySelectorAll('.gallery-dot');
      dotButtons.forEach((d, j) => d.classList.toggle('active', j === index));
      counter.textContent = `${index+1}/${urls.length}`;
    }

    prev.addEventListener('click', () => show(index - 1));
    next.addEventListener('click', () => show(index + 1));

    let startX = 0;
    track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', e => {
      const diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) show(index + (diff > 0 ? 1 : -1));
    });

    show(0);
  });

})();