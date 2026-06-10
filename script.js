(function () {
  'use strict';

  const header = document.getElementById('header');
  const menuToggle = document.getElementById('menuToggle');
  const nav = document.getElementById('nav');
  const navLinks = document.querySelectorAll('.nav__link');
  const contactForm = document.getElementById('contactForm');
  const testimonialTrack = document.getElementById('testimonialTrack');
  const prevBtn = document.getElementById('prevTestimonial');
  const nextBtn = document.getElementById('nextTestimonial');
  const dotsContainer = document.getElementById('testimonialDots');

  /* ---- Sticky header ---- */
  function handleScroll() {
    header.classList.toggle('header--scrolled', window.scrollY > 20);
    updateActiveNavLink();
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  /* ---- Mobile menu ---- */
  function toggleMenu() {
    const isOpen = nav.classList.toggle('nav--open');
    menuToggle.classList.toggle('menu-toggle--open', isOpen);
    menuToggle.setAttribute('aria-expanded', isOpen);
    menuToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  menuToggle.addEventListener('click', toggleMenu);

  navLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      if (nav.classList.contains('nav--open')) {
        toggleMenu();
      }
    });
  });

  /* ---- Active nav link on scroll ---- */
  const sections = document.querySelectorAll('section[id]');

  function updateActiveNavLink() {
    const scrollPos = window.scrollY + 100;

    sections.forEach(function (section) {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach(function (link) {
          link.classList.toggle('nav__link--active', link.getAttribute('href') === '#' + id);
        });
      }
    });
  }

  /* ---- Scroll reveal ---- */
  const revealElements = document.querySelectorAll('.reveal');

  function showRevealElement(el) {
    el.classList.add('reveal--visible');
    if (revealObserver) {
      revealObserver.unobserve(el);
    }
  }

  function revealInViewport() {
    revealElements.forEach(function (el) {
      if (el.classList.contains('reveal--visible')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.9 && rect.bottom > 0) {
        showRevealElement(el);
      }
    });
  }

  const revealObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          showRevealElement(entry.target);
        }
      });
    },
    { threshold: 0.05, rootMargin: '0px 0px 50px 0px' }
  );

  revealElements.forEach(function (el) {
    revealObserver.observe(el);
  });

  revealInViewport();
  window.addEventListener('load', revealInViewport);

  navLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      setTimeout(revealInViewport, 500);
    });
  });

  /* ---- Testimonials carousel ---- */
  let currentSlide = 0;
  let slidesPerView = 3;
  let totalSlides = 0;
  let maxSlide = 0;

  function getSlidesPerView() {
    if (window.innerWidth <= 768) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
  }

  function initCarousel() {
    const cards = testimonialTrack.querySelectorAll('.testimonial-card');
    totalSlides = cards.length;
    slidesPerView = getSlidesPerView();
    maxSlide = Math.max(0, totalSlides - slidesPerView);

    if (currentSlide > maxSlide) {
      currentSlide = maxSlide;
    }

    buildDots();
    updateCarousel();
  }

  function buildDots() {
    dotsContainer.innerHTML = '';
    const dotCount = maxSlide + 1;

    for (let i = 0; i < dotCount; i++) {
      const dot = document.createElement('button');
      dot.className = 'testimonials__dot' + (i === currentSlide ? ' testimonials__dot--active' : '');
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', 'Go to testimonial ' + (i + 1));
      dot.addEventListener('click', function () {
        currentSlide = i;
        updateCarousel();
      });
      dotsContainer.appendChild(dot);
    }
  }

  function updateCarousel() {
    const cards = testimonialTrack.querySelectorAll('.testimonial-card');
    if (!cards.length) return;

    const gap = 24;
    const cardWidth = cards[0].offsetWidth;
    const offset = currentSlide * (cardWidth + gap);

    testimonialTrack.style.transform = 'translateX(-' + offset + 'px)';

    const dots = dotsContainer.querySelectorAll('.testimonials__dot');
    dots.forEach(function (dot, i) {
      dot.classList.toggle('testimonials__dot--active', i === currentSlide);
    });

    prevBtn.disabled = currentSlide === 0;
    nextBtn.disabled = currentSlide >= maxSlide;
    prevBtn.style.opacity = currentSlide === 0 ? '0.4' : '1';
    nextBtn.style.opacity = currentSlide >= maxSlide ? '0.4' : '1';
  }

  prevBtn.addEventListener('click', function () {
    if (currentSlide > 0) {
      currentSlide--;
      updateCarousel();
    }
  });

  nextBtn.addEventListener('click', function () {
    if (currentSlide < maxSlide) {
      currentSlide++;
      updateCarousel();
    }
  });

  let resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(initCarousel, 150);
  });

  initCarousel();

  /* ---- Contact form validation ---- */
  const validators = {
    name: function (value) {
      if (!value.trim()) return 'Please enter your name';
      if (value.trim().length < 2) return 'Name must be at least 2 characters';
      return '';
    },
    email: function (value) {
      if (!value.trim()) return 'Please enter your email';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Please enter a valid email';
      return '';
    },
    phone: function (value) {
      if (!value.trim()) return 'Please enter your phone number';
      if (!/^[\d\s+()-]{10,}$/.test(value.replace(/\s/g, ''))) return 'Please enter a valid phone number';
      return '';
    },
    service: function (value) {
      if (!value) return 'Please select a service';
      return '';
    },
    message: function (value) {
      if (!value.trim()) return 'Please enter a message';
      if (value.trim().length < 10) return 'Message must be at least 10 characters';
      return '';
    }
  };

  function validateField(field) {
    const errorEl = document.getElementById(field.id + 'Error');
    const error = validators[field.name](field.value);

    field.classList.toggle('error', !!error);
    errorEl.textContent = error;
    return !error;
  }

  contactForm.querySelectorAll('input, select, textarea').forEach(function (field) {
    field.addEventListener('blur', function () {
      validateField(field);
    });

    field.addEventListener('input', function () {
      if (field.classList.contains('error')) {
        validateField(field);
      }
    });
  });

  contactForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const fields = contactForm.querySelectorAll('input, select, textarea');
    let isValid = true;

    fields.forEach(function (field) {
      if (!validateField(field)) {
        isValid = false;
      }
    });

    if (isValid) {
      const successEl = document.getElementById('formSuccess');
      successEl.hidden = false;
      contactForm.reset();

      setTimeout(function () {
        successEl.hidden = true;
      }, 5000);
    }
  });
})();
