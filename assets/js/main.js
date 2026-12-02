// Pura Mahadev Mandir - site scripts

(function() {
  'use strict';

  var body = document.body;
  var header = document.querySelector('.site-header');
  var toTop = document.querySelector('.to-top');

  // sticky header + back to top
  function handleScroll() {
    var y = window.scrollY || 0;

    if (header) {
      header.classList.toggle('scrolled', y > 40);
    }
    if (toTop) {
      toTop.classList.toggle('show', y > 700);
    }
  }

  window.addEventListener('scroll', handleScroll, {
    passive: true
  });
  handleScroll();

  if (toTop) {
    toTop.addEventListener('click', function() {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  // mobile menu
  var menuBtn = document.querySelector('.menu-toggle');
  var drawer = document.querySelector('.drawer');
  var closeBtn = document.querySelector('.drawer-close');

  function openMenu() {
    body.classList.add('menu-open');
    body.style.overflow = 'hidden';
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'true');
    if (closeBtn) closeBtn.focus();
  }

  function closeMenu() {
    if (!body.classList.contains('menu-open')) return;

    body.classList.remove('menu-open');
    body.style.overflow = '';
    if (menuBtn) {
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.focus();
    }
  }

  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', function () {
      if (body.classList.contains('menu-open')) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    if (closeBtn) closeBtn.addEventListener('click', closeMenu);

    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 1240) closeMenu();
    });
  }

  // seva & booking dropdown (hover on desktop, tap for touch screens)
  document.querySelectorAll('.nav-drop').forEach(function (drop) {
    var btn = drop.querySelector('.nav-drop-btn');

    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var isOpen = drop.classList.toggle('open');
      btn.setAttribute('aria-expanded', isOpen);
    });

    document.addEventListener('click', function (e) {
      if (!drop.contains(e.target)) {
        drop.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        drop.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  });

  // language switcher (english / hindi)
  // hindi uses the original booklet text where we have it (.only-hi),
  // everything else is translated by google translate
  var LANG_KEY = 'pm-lang';
  var langToggle = document.querySelector('.lang-toggle');
  var langPanel = document.querySelector('.lang-panel');
  var langOverlay = document.querySelector('.lang-overlay');
  var langClose = document.querySelector('.lang-close');
  var langOptions = document.querySelectorAll('.lang-opt');
  var html = document.documentElement;

  function savedLang() {
    try {
      return localStorage.getItem(LANG_KEY) || 'en';
    } catch (e) {
      return 'en';
    }
  }

  function setGoogleCookie(value) {
    var host = location.hostname;
    var expires = value ? '' : ';expires=Thu, 01 Jan 1970 00:00:00 GMT';
    var val = value || '';

    document.cookie = 'googtrans=' + val + ';path=/' + expires;
    if (host && host.indexOf('.') > -1) {
      document.cookie = 'googtrans=' + val + ';path=/;domain=' + host + expires;
      document.cookie = 'googtrans=' + val + ';path=/;domain=.' + host.replace(/^www\./, '') + expires;
    }
  }

  // google builds a hidden <select>, we just drive it.
  // the first change event often only loads google's engine, so we keep
  // nudging it until the page reports the new language
  function runGoogle(lang, tries) {
    var combo = document.querySelector('.goog-te-combo');

    if (combo && html.classList.contains('translated-ltr') && html.lang === lang) return;

    if (combo) {
      combo.value = lang;
      combo.dispatchEvent(new Event('change'));
    }
    if (tries < 40) {
      setTimeout(function () {
        runGoogle(lang, tries + 1);
      }, combo ? 600 : 250);
    }
  }

  function markActive(lang) {
    langOptions.forEach(function (opt) {
      opt.classList.toggle('active', opt.getAttribute('data-lang') === lang);
    });
    var label = document.querySelector('.lang-current');
    if (label) label.textContent = lang === 'hi' ? 'हि' : 'EN';
  }

  function openLang() {
    body.classList.add('lang-open');
    if (langPanel) langPanel.setAttribute('aria-hidden', 'false');
    if (langToggle) langToggle.setAttribute('aria-expanded', 'true');
  }

  function closeLang() {
    body.classList.remove('lang-open');
    if (langPanel) langPanel.setAttribute('aria-hidden', 'true');
    if (langToggle) langToggle.setAttribute('aria-expanded', 'false');
  }

  function chooseLang(lang) {
    var current = savedLang();
    closeLang();
    if (lang === current) return;

    try {
      if (lang === 'en') {
        localStorage.removeItem(LANG_KEY);
      } else {
        localStorage.setItem(LANG_KEY, lang);
      }
    } catch (e) {}

    if (lang === 'en') {
      // back to the original english page
      setGoogleCookie('');
      location.reload();
      return;
    }

    html.classList.add('lang-hi');
    setGoogleCookie('/en/' + lang);
    markActive(lang);
    runGoogle(lang, 0);
  }

  if (langToggle && langPanel) {
    langToggle.addEventListener('click', openLang);
    if (langClose) langClose.addEventListener('click', closeLang);
    if (langOverlay) langOverlay.addEventListener('click', closeLang);

    langOptions.forEach(function (opt) {
      opt.addEventListener('click', function () {
        chooseLang(opt.getAttribute('data-lang'));
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeLang();
    });

    var startLang = savedLang();
    markActive(startLang);

    if (startLang !== 'en') {
      html.classList.add('lang-hi');
      setGoogleCookie('/en/' + startLang);
      runGoogle(startLang, 0);
    } else {
      setGoogleCookie('');
    }
  }

  // home page slider
  var slides = document.querySelectorAll('.hero-slides .slide');
  var dots = document.querySelectorAll('.hero-dots button');
  var current = 0;
  var sliderTimer;

  function showSlide(index) {
    slides[current].classList.remove('active');
    if (dots[current]) dots[current].classList.remove('active');

    current = (index + slides.length) % slides.length;

    slides[current].classList.add('active');
    if (dots[current]) dots[current].classList.add('active');
  }

  function startSlider() {
    clearInterval(sliderTimer);
    sliderTimer = setInterval(function() {
      showSlide(current + 1);
    }, 6500);
  }

  if (slides.length > 1) {
    dots.forEach(function(dot, i) {
      dot.addEventListener('click', function() {
        showSlide(i);
        startSlider();
      });
    });
    startSlider();
  }

  // fade-in on scroll
  var revealItems = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    revealItems.forEach(function(el) {
      observer.observe(el);
    });
  } else {
    revealItems.forEach(function(el) {
      el.classList.add('in');
    });
  }

  // gallery filter
  var filterBtns = document.querySelectorAll('.filters button');

  filterBtns.forEach(function(btn) {
    btn.addEventListener('click', function() {
      var cat = btn.getAttribute('data-filter');

      filterBtns.forEach(function(b) {
        b.classList.remove('active');
      });
      btn.classList.add('active');

      document.querySelectorAll('.masonry a').forEach(function(item) {
        var hide = cat !== 'all' && item.getAttribute('data-cat') !== cat;
        item.classList.toggle('hide', hide);
      });
    });
  });

  // lightbox
  var lightbox = document.querySelector('.lightbox');

  if (lightbox) {
    var lbImg = lightbox.querySelector('img');
    var items = [];
    var pos = 0;

    function visibleItems() {
      return Array.prototype.filter.call(document.querySelectorAll('[data-lightbox]'), function(a) {
        return !a.classList.contains('hide');
      });
    }

    function openImage(i) {
      items = visibleItems();
      pos = (i + items.length) % items.length;

      var thumb = items[pos].querySelector('img');
      lbImg.src = items[pos].getAttribute('href');
      lbImg.alt = thumb ? thumb.alt : '';
    }

    function closeLightbox() {
      lightbox.classList.remove('open');
      body.style.overflow = '';
    }

    document.addEventListener('click', function(e) {
      var link = e.target.closest('[data-lightbox]');
      if (!link) return;

      e.preventDefault();
      openImage(visibleItems().indexOf(link));
      lightbox.classList.add('open');
      body.style.overflow = 'hidden';
    });

    lightbox.querySelector('.lb-close').addEventListener('click', closeLightbox);
    lightbox.querySelector('.lb-prev').addEventListener('click', function() {
      openImage(pos - 1);
    });
    lightbox.querySelector('.lb-next').addEventListener('click', function() {
      openImage(pos + 1);
    });

    lightbox.addEventListener('click', function(e) {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', function(e) {
      if (!lightbox.classList.contains('open')) return;

      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') openImage(pos - 1);
      if (e.key === 'ArrowRight') openImage(pos + 1);
    });
  }

  // enquiry form: opens whatsapp with the details filled in
  var form = document.querySelector('form.enquiry');

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = form.querySelector('[name="name"]');
      var phone = form.querySelector('[name="phone"]');

      if (!name.value.trim()) {
        name.focus();
        return;
      }
      if (!phone.value.trim()) {
        phone.focus();
        return;
      }

      var msg = 'Har Har Mahadev. Enquiry from the Pura Mahadev Mandir website.\n' +
        'Name: ' + name.value.trim() + '\n' +
        'Phone: ' + phone.value.trim() + '\n';

      var email = form.querySelector('[name="email"]').value.trim();
      if (email) msg += 'Email: ' + email + '\n';

      msg += 'Enquiry about: ' + form.querySelector('[name="topic"]').value + '\n';

      var text = form.querySelector('[name="message"]').value.trim();
      if (text) msg += 'Message: ' + text;

      window.open('https://wa.me/919760386028?text=' + encodeURIComponent(msg), '_blank', 'noopener');
      form.querySelector('.form-success').style.display = 'block';
    });
  }

  // footer year
  document.querySelectorAll('[data-year]').forEach(function(el) {
    el.textContent = new Date().getFullYear();
  });
})();