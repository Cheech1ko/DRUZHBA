(function initPreloader() {
    const preloader = document.getElementById('preloader');
    if (!preloader) return;

    // Блокируем скролл пока висит прелоадер
    document.body.classList.add('no-scroll');

    // Способ 1: DOM готов — скрываем
    function hidePreloader() {
        if (preloader.classList.contains('preloader--hidden')) return; // уже скрыт
        preloader.classList.add('preloader--hidden');
        document.body.classList.remove('no-scroll');
        // Удаляем из DOM после анимации
        setTimeout(() => {
            if (preloader.parentNode) preloader.remove();
        }, 500);
    }

    // Если DOM уже загружен (на случай, если скрипт в конце body)
    if (document.readyState === 'interactive' || document.readyState === 'complete') {
        // Даём небольшую задержку чтобы прелоадер хоть мелькнул (для эстетики)
        setTimeout(hidePreloader, 400);
    } else {
        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(hidePreloader, 400);
        });
    }

    // Способ 2: страховочный таймаут — максимум 3 секунды
    setTimeout(hidePreloader, 3000);
})();


// ========== HEADER SCROLL ==========
const header = document.querySelector('.header');
window.addEventListener('scroll', () => {
    header.classList.toggle('header--scrolled', window.scrollY > 60);
}, { passive: true });


// ========== ПАРАЛЛАКС HERO ==========
const heroParallax = document.querySelector('.hero__parallax');
if (heroParallax) {
    window.addEventListener('scroll', () => {
        heroParallax.style.transform = `translateY(${window.pageYOffset * 0.35}px)`;
    }, { passive: true });
}


// ========== ПАРАЛЛАКС БАННЕРА ==========
const bannerParallax = document.querySelector('.parallax-banner__image');
if (bannerParallax) {
    window.addEventListener('scroll', () => {
        const banner = bannerParallax.closest('.parallax-banner');
        if (!banner) return;
        const rect = banner.getBoundingClientRect();
        // Эффект только когда баннер в зоне видимости
        if (rect.bottom > 0 && rect.top < window.innerHeight) {
            bannerParallax.style.transform = `translateY(${rect.top * -0.2}px)`;
        }
    }, { passive: true });
}


// ========== REVEAL-АНИМАЦИЯ ПРИ СКРОЛЛЕ ==========
const revealItems = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('reveal--visible');
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

revealItems.forEach(item => revealObserver.observe(item));


// ========== ТАЙМЕР ОБРАТНОГО ОТСЧЁТА ==========
(function countdownTimer() {
    const daysEl = document.getElementById('days');
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    if (!daysEl || !hoursEl || !minutesEl) return;

    const targetDate = new Date('2026-05-10T23:59:59').getTime();

    function updateTimer() {
        const now = Date.now();
        const distance = targetDate - now;

        if (distance < 0) {
            daysEl.textContent = '00';
            hoursEl.textContent = '00';
            minutesEl.textContent = '00';
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));

        daysEl.textContent = String(days).padStart(2, '0');
        hoursEl.textContent = String(hours).padStart(2, '0');
        minutesEl.textContent = String(minutes).padStart(2, '0');
    }

    updateTimer();
    setInterval(updateTimer, 60000); // обновляем раз в минуту, не грузит процессор
})();


// ========== КАРУСЕЛЬ ОТЗЫВОВ ==========
(function reviewsSlider() {
    const track = document.querySelector('.reviews__track');
    const dotsContainer = document.getElementById('reviewsDots');
    const prevBtn = document.querySelector('.reviews__btn--prev');
    const nextBtn = document.querySelector('.reviews__btn--next');
    const cards = document.querySelectorAll('.review-card');

    if (!track || !dotsContainer || !prevBtn || !nextBtn || cards.length === 0) return;

    let currentIndex = 0;
    let dots = [];

    // Создаём точки
    cards.forEach((_, i) => {
        const dot = document.createElement('span');
        dot.classList.add('reviews__dot');
        if (i === 0) dot.classList.add('reviews__dot--active');
        dot.addEventListener('click', () => goToSlide(i));
        dotsContainer.appendChild(dot);
    });
    dots = document.querySelectorAll('.reviews__dot');

    function goToSlide(index) {
        currentIndex = index;
        track.style.transform = `translateX(-${currentIndex * 100}%)`;
        dots.forEach((d, i) => d.classList.toggle('reviews__dot--active', i === currentIndex));
    }

    prevBtn.addEventListener('click', () => {
        currentIndex = (currentIndex - 1 + cards.length) % cards.length;
        goToSlide(currentIndex);
    });

    nextBtn.addEventListener('click', () => {
        currentIndex = (currentIndex + 1) % cards.length;
        goToSlide(currentIndex);
    });

    // Свайп для мобильных
    let startX = 0;
    track.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
        const diff = startX - e.changedTouches[0].clientX;
        if (diff > 50) nextBtn.click();
        if (diff < -50) prevBtn.click();
    });
})();


// ========== ФОРМА CTA ==========
const ctaForm = document.getElementById('ctaForm');
if (ctaForm) {
    ctaForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const nameInput = this.querySelector('input[type="text"]');
        const phoneInputForm = this.querySelector('input[type="tel"]');
        const name = nameInput.value.trim();
        const phone = phoneInputForm.value.trim();

        if (name && phone) {
            alert(`Спасибо, ${name}! В течение минуты вам придёт сообщение в WhatsApp.`);
            this.reset();
        } else {
            alert('Пожалуйста, заполните все поля.');
        }
    });
}


// ========== МАСКА ТЕЛЕФОНА ==========
const phoneInput = document.getElementById('phone');
if (phoneInput) {
    phoneInput.addEventListener('input', function() {
        let value = this.value.replace(/[^\d+]/g, '');
        if (!value.startsWith('+7') && !value.startsWith('8')) value = '+7' + value;
        if (value.startsWith('8')) value = '+7' + value.slice(1);

        let formatted = '+7 (';
        const rest = value.slice(2);
        if (rest.length > 0) formatted += rest.slice(0, 3);
        if (rest.length > 3) formatted += ') ' + rest.slice(3, 6);
        if (rest.length > 6) formatted += '-' + rest.slice(6, 8);
        if (rest.length > 8) formatted += '-' + rest.slice(8, 10);
        this.value = formatted;
    });
}


// ========== ПЛАВНЫЙ СКРОЛЛ ==========
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const offset = 80;
            const position = target.getBoundingClientRect().top + window.pageYOffset - offset;
            window.scrollTo({ top: position, behavior: 'smooth' });
        }
    });
});