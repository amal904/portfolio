/* =========================================================
   Freelance Digital Marketer – Portfolio
   Main script – each section is wrapped in its own IIFE
   ========================================================= */

'use strict';

/* ----- HEADER ----- */
    (function() {
      const siteHeader = document.getElementById('siteHeader');
      const headerProgress = document.getElementById('headerProgress');
      const menuToggle = document.getElementById('menuToggle');
      const closeBtn = document.getElementById('closeBtn');
      const offcanvas = document.getElementById('offcanvas');
      const overlay = document.getElementById('overlay');
      const navLinks = document.querySelectorAll('.nav-menu .nav-link, .offcanvas-nav a[data-section]');
      const trackedSections = ['home', 'about', 'services', 'portfolio', 'contact']
        .map(id => document.getElementById(id))
        .filter(Boolean);

      // open offcanvas
      function openOffcanvas() {
        offcanvas.classList.add('open');
        overlay.classList.add('active');
        menuToggle.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden'; // prevent scrolling
      }

      // close offcanvas
      function closeOffcanvas() {
        offcanvas.classList.remove('open');
        overlay.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = ''; // restore scrolling
      }

      // event listeners
      menuToggle.addEventListener('click', openOffcanvas);
      closeBtn.addEventListener('click', closeOffcanvas);
      overlay.addEventListener('click', closeOffcanvas);

      // close the menu when a link inside it is tapped (so the page can scroll to the section)
      offcanvas.querySelectorAll('a').forEach(function(link) {
        link.addEventListener('click', closeOffcanvas);
      });

      // close on Escape key
      document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && offcanvas.classList.contains('open')) {
          closeOffcanvas();
        }
      });

      // close offcanvas if window resized to desktop
      window.addEventListener('resize', function() {
        if (window.innerWidth > 860 && offcanvas.classList.contains('open')) {
          closeOffcanvas();
        }
      });

      // Scroll-aware elevation, progress hairline, and active nav indicator
      let ticking = false;

      function updateHeaderOnScroll() {
        const scrollTop = window.scrollY || window.pageYOffset || 0;

        if (siteHeader) {
          siteHeader.classList.toggle('is-scrolled', scrollTop > 24);
        }

        if (headerProgress) {
          const scrollable = document.documentElement.scrollHeight - window.innerHeight;
          const progress = scrollable > 0 ? Math.min(100, Math.max(0, (scrollTop / scrollable) * 100)) : 0;
          headerProgress.style.width = progress.toFixed(2) + '%';
        }

        if (trackedSections.length) {
          const anchorOffset = scrollTop + 140;
          let activeId = trackedSections[0].id;

          for (let i = 0; i < trackedSections.length; i++) {
            if (trackedSections[i].offsetTop <= anchorOffset) {
              activeId = trackedSections[i].id;
            }
          }

          navLinks.forEach(function(link) {
            const isMatch = link.getAttribute('data-section') === activeId;
            link.classList.toggle('active', isMatch);
            if (isMatch) {
              link.setAttribute('aria-current', 'page');
            } else {
              link.removeAttribute('aria-current');
            }
          });
        }

        ticking = false;
      }

      window.addEventListener('scroll', function() {
        if (!ticking) {
          window.requestAnimationFrame(updateHeaderOnScroll);
          ticking = true;
        }
      }, { passive: true });

      updateHeaderOnScroll();
    })();
  

/* ----- PORTFOLIO ----- */
    (function() {
      const tabButtons = document.querySelectorAll('.tab-btn');
      const panels = document.querySelectorAll('.tab-panel');

      tabButtons.forEach(button => {
        button.addEventListener('click', () => {
          const targetTab = button.getAttribute('data-tab');

          // Remove active from all buttons
          tabButtons.forEach(btn => {
            btn.classList.remove('active');
            btn.setAttribute('aria-selected', 'false');
          });

          // Hide all panels
          panels.forEach(panel => {
            panel.classList.remove('active');
          });

          // Activate clicked button + corresponding panel
          button.classList.add('active');
          button.setAttribute('aria-selected', 'true');

          const targetPanel = document.getElementById('panel-' + targetTab);
          if (targetPanel) {
            targetPanel.classList.add('active');
          }
        });
      });
    })();
  

/* ----- TOOLS ----- */
    (function() {
      const track = document.getElementById('toolsTrack');
      const originalCards = Array.from(track.children);
      const originalCount = originalCards.length;

      /* ============================================================
         CLONE THE ORIGINAL SET to create an infinite loop.
         We duplicate enough cards so that when we slide forward,
         there are always cards visible to the right.
         Cloning 2x the original set is plenty for any viewport.
      ============================================================ */
      const CLONE_MULTIPLIER = 2; // append 2 extra copies of the 8 cards

      for (let c = 0; c < CLONE_MULTIPLIER; c++) {
        originalCards.forEach(card => {
          const clone = card.cloneNode(true);
          // Mark clones for easy identification (optional)
          clone.setAttribute('data-clone', 'true');
          track.appendChild(clone);
        });
      }

      /* Now the track has originalCount * (1 + CLONE_MULTIPLIER) cards.
         e.g. 8 * 3 = 24 cards. */
      const allCards = Array.from(track.children);
      const totalCards = allCards.length;

      const AUTO_PLAY_DELAY = 2800; // ms
      const SLIDE_STEP = 1;         // slide one card at a time

      let currentIndex = 0;         // index of the "virtual" first visible card
      let cardWidth = 0;
      let gap = 0;
      let autoPlayInterval = null;
      let resizeTimer = null;

      /* ---------- Measure ---------- */
      function measure() {
        if (!allCards[0]) return;
        const style = getComputedStyle(track);
        gap = parseFloat(style.columnGap) || parseFloat(style.gap) || 0;
        cardWidth = allCards[0].getBoundingClientRect().width;
        if (!cardWidth || isNaN(cardWidth)) {
          cardWidth = allCards[0].offsetWidth;
        }
      }

      /* ---------- Transform ---------- */
      function updateTransform(animate) {
        if (!cardWidth || isNaN(cardWidth)) measure();
        const offset = -(currentIndex * (cardWidth + gap));
        if (animate === false) {
          track.style.transition = 'none';
        } else {
          track.style.transition = 'transform 0.55s cubic-bezier(0.22, 0.61, 0.36, 1)';
        }
        track.style.transform = `translateX(${offset}px)`;
      }

      /* ---------- The infinite loop trick ----------
         1. We always animate forward one card at a time.
         2. When currentIndex reaches originalCount (i.e. we've
            slid past the original 8 cards and are now showing
            the first cloned card at the left edge), we need to
            "jump back" instantly to index 0 WITHOUT animation.
         3. Because the cloned cards are identical to the originals,
            the user never sees the jump.
      ------------------------------------------------ */
      function advance() {
        currentIndex += SLIDE_STEP;

        // If we've reached the start of the cloned set
        // (i.e. we've shown all original cards), reset to 0 instantly.
        if (currentIndex >= originalCount) {
          // First, animate to the cloned position (showing first clone)
          updateTransform(true);

          // After the transition completes, jump instantly to the original start
          const onTransitionEnd = () => {
            track.removeEventListener('transitionend', onTransitionEnd);
            currentIndex = 0;
            updateTransform(false); // instant, no animation
            // Force reflow so the next transition works
            void track.offsetWidth;
          };
          track.addEventListener('transitionend', onTransitionEnd, { once: true });
        } else {
          updateTransform(true);
        }
      }

      /* ---------- Auto-play ---------- */
      function startAutoPlay() {
        stopAutoPlay();
        autoPlayInterval = setInterval(advance, AUTO_PLAY_DELAY);
      }

      function stopAutoPlay() {
        if (autoPlayInterval) {
          clearInterval(autoPlayInterval);
          autoPlayInterval = null;
        }
      }

      function resetAutoPlay() {
        stopAutoPlay();
        startAutoPlay();
      }

      // Pause on hover
      const carousel = document.querySelector('.tools-carousel');
      if (carousel) {
        carousel.addEventListener('mouseenter', stopAutoPlay);
        carousel.addEventListener('mouseleave', startAutoPlay);
      }

      // Pause when tab hidden
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          stopAutoPlay();
        } else {
          startAutoPlay();
        }
      });

      /* ---------- Resize ---------- */
      window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          measure();
          // If we're in the cloned region, instantly reset to 0
          if (currentIndex >= originalCount) {
            currentIndex = 0;
            updateTransform(false);
            void track.offsetWidth;
          } else {
            updateTransform(false);
          }
          resetAutoPlay();
        }, 150);
      });

      /* ---------- Init ---------- */
      function init() {
        measure();
        updateTransform(false);
        startAutoPlay();
      }

      if (document.readyState === 'complete') {
        init();
      } else {
        window.addEventListener('load', init);
      }

      // Re-measure after images load
      setTimeout(() => {
        measure();
        updateTransform(false);
      }, 700);

      // Orientation change
      window.addEventListener('orientationchange', () => {
        setTimeout(() => {
          measure();
          updateTransform(false);
        }, 300);
      });
    })();
  

/* ----- TESTIMONIALS ----- */
    (function() {
      const track = document.getElementById('carouselTrack');
      const dotsContainer = document.getElementById('carouselDots');
      const cards = Array.from(track.children);
      const totalCards = cards.length;
      const AUTO_PLAY_DELAY = 3800; // ms

      let currentIndex = 0;
      let cardWidth = 0;
      let gap = 0;
      let autoPlayInterval = null;
      let resizeTimer = null;

      /* ---------- Measure actual rendered card width + gap ---------- */
      function measure() {
        if (!cards[0]) return;
        const style = getComputedStyle(track);
        gap = parseFloat(style.columnGap) || parseFloat(style.gap) || 0;
        // Use getBoundingClientRect for fractional precision
        cardWidth = cards[0].getBoundingClientRect().width;
        // Safety fallback
        if (!cardWidth || isNaN(cardWidth)) {
          cardWidth = cards[0].offsetWidth;
        }
      }

      /* ---------- Dots ---------- */
      function buildDots() {
        dotsContainer.innerHTML = '';
        cards.forEach((_, i) => {
          const dot = document.createElement('button');
          dot.className = 'dot' + (i === 0 ? ' active' : '');
          dot.setAttribute('role', 'tab');
          dot.setAttribute('aria-label', `Go to review ${i + 1}`);
          dot.addEventListener('click', () => {
            goToIndex(i);
            resetAutoPlay();
          });
          dotsContainer.appendChild(dot);
        });
      }

      function updateDots() {
        const dots = dotsContainer.querySelectorAll('.dot');
        dots.forEach((dot, i) => {
          dot.classList.toggle('active', i === currentIndex);
        });
      }

      /* ---------- Slide logic ---------- */
      function goToIndex(index) {
        // clamp / wrap
        if (index < 0) index = totalCards - 1;
        if (index >= totalCards) index = 0;
        currentIndex = index;
        updateTransform();
        updateDots();
      }

      function updateTransform() {
        if (!cardWidth || isNaN(cardWidth)) measure();
        const offset = -(currentIndex * (cardWidth + gap));
        track.style.transition = 'transform 0.55s cubic-bezier(0.22, 0.61, 0.36, 1)';
        track.style.transform = `translateX(${offset}px)`;
      }

      /* ---------- Auto-play ---------- */
      function startAutoPlay() {
        stopAutoPlay();
        autoPlayInterval = setInterval(() => {
          goToIndex(currentIndex + 1);
        }, AUTO_PLAY_DELAY);
      }

      function stopAutoPlay() {
        if (autoPlayInterval) {
          clearInterval(autoPlayInterval);
          autoPlayInterval = null;
        }
      }

      function resetAutoPlay() {
        stopAutoPlay();
        startAutoPlay();
      }

      // Pause on hover (desktop UX)
      const viewport = document.querySelector('.carousel-viewport');
      if (viewport) {
        viewport.addEventListener('mouseenter', stopAutoPlay);
        viewport.addEventListener('mouseleave', startAutoPlay);
      }

      // Pause when tab is hidden
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          stopAutoPlay();
        } else {
          startAutoPlay();
        }
      });

      /* ---------- Resize handling ---------- */
      window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          // Re-measure after CSS media queries take effect
          measure();
          // Clamp index so we don't show empty space
          if (currentIndex >= totalCards) currentIndex = totalCards - 1;
          updateTransform();
          updateDots();
          resetAutoPlay();
        }, 150);
      });

      /* ---------- Init ---------- */
      function init() {
        measure();
        buildDots();
        updateTransform();
        startAutoPlay();
      }

      if (document.readyState === 'complete') {
        init();
      } else {
        window.addEventListener('load', init);
      }

      // Re-measure after images load (can shift layout)
      setTimeout(() => {
        measure();
        updateTransform();
      }, 600);

      // Also re-measure on orientation change
      window.addEventListener('orientationchange', () => {
        setTimeout(() => {
          measure();
          updateTransform();
        }, 300);
      });
    })();
  

/* ----- FAQ ----- */
    (function() {
      const faqItems = document.querySelectorAll('.faq-item');

      faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');

        question.addEventListener('click', () => {
          const isOpen = item.classList.contains('open');

          // Close all other open items (accordion behavior)
          faqItems.forEach(other => {
            if (other !== item && other.classList.contains('open')) {
              other.classList.remove('open');
              other.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
              other.querySelector('.faq-answer').style.maxHeight = null;
            }
          });

          // Toggle current item
          if (isOpen) {
            item.classList.remove('open');
            question.setAttribute('aria-expanded', 'false');
            answer.style.maxHeight = null;
          } else {
            item.classList.add('open');
            question.setAttribute('aria-expanded', 'true');
            // Set max-height to scrollHeight for smooth animation
            answer.style.maxHeight = answer.scrollHeight + 'px';
          }
        });
      });

      // Recalculate open answer height on window resize
      window.addEventListener('resize', () => {
        const openItem = document.querySelector('.faq-item.open');
        if (openItem) {
          const answer = openItem.querySelector('.faq-answer');
          // Temporarily remove transition to avoid jank, then restore
          answer.style.transition = 'none';
          answer.style.maxHeight = answer.scrollHeight + 'px';
          // Force reflow
          void answer.offsetHeight;
          answer.style.transition = '';
        }
      });
    })();
  

/* ----- CONTACT ----- */
    (function() {
      /* ============================================================
         ⚠️  SET YOUR WHATSAPP NUMBER HERE (international format,
         no "+", no spaces, no dashes). Example for India: 911234567890
      ============================================================ */
      const WHATSAPP_NUMBER = '916282340109'; // <-- CHANGE THIS

      const form = document.getElementById('whatsappForm');

      form.addEventListener('submit', function(e) {
        e.preventDefault();

        const name  = document.getElementById('name').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const email = document.getElementById('email').value.trim();

        // Simple validation
        if (!name || !phone || !email) {
          alert('Please fill in all fields before submitting.');
          return;
        }

        // Basic email format check
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(email)) {
          alert('Please enter a valid email address.');
          return;
        }

        // Build the WhatsApp message
        const message =
          '*New Contact Request*%0A' +
          '%0A' +
          '*Name:* ' + encodeURIComponent(name) + '%0A' +
          '*Phone:* ' + encodeURIComponent(phone) + '%0A' +
          '*Email:* ' + encodeURIComponent(email);

        // WhatsApp URL
        const waURL = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + message;

        // Open WhatsApp in a new tab
        window.open(waURL, '_blank');

        // Optional: reset the form after sending
        form.reset();
      });
    })();
  
