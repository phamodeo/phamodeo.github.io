(function () {
  var body = document.body;
  var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Mobile drawer: real buttons, Escape to close, focus and inert handled.
  var openBtn = document.querySelector('.nav-hamburger');
  var closeBtn = document.querySelector('.nav-drawer-close');
  var drawer = document.getElementById('nav-drawer');
  var overlay = document.querySelector('.nav-overlay');
  var inertTargets = document.querySelectorAll('.site-header, main, footer, .mobile-bar');

  if (openBtn && closeBtn && drawer && overlay) {
    function setOpen(open) {
      body.classList.toggle('nav-open', open);
      inertTargets.forEach(function (el) { el.toggleAttribute('inert', open); });
      openBtn.setAttribute('aria-expanded', String(open));
      if (open) setTimeout(function () { var first = drawer.querySelector('a'); if (first) first.focus(); }, 60);
      else openBtn.focus();
    }

    openBtn.addEventListener('click', function () { setOpen(true); });
    closeBtn.addEventListener('click', function () { setOpen(false); });
    overlay.addEventListener('click', function () { setOpen(false); });
    drawer.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        body.classList.remove('nav-open');
        inertTargets.forEach(function (el) { el.removeAttribute('inert'); });
        openBtn.setAttribute('aria-expanded', 'false');
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && body.classList.contains('nav-open')) setOpen(false);
    });
  }

  // 2. Editorial reading progress hairline + top/bottom nav state guard.
  var progressBar = document.querySelector('.read-progress');
  var navLinks = document.querySelectorAll('.site-nav a, .nav-drawer-links a, .mobile-bar a[href^="#"]');
  var isHome = !body.classList.contains('case-page');

  function setActiveNav(href) {
    navLinks.forEach(function (link) {
      if (href && link.getAttribute('href') === href) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  var scrollTicking = false;
  function handleScroll() {
    var scrollY = window.scrollY || window.pageYOffset;
    var scrollable = document.documentElement.scrollHeight - window.innerHeight;

    if (progressBar && !prefersReducedMotion) {
      var ratio = scrollable > 0 ? Math.min(1, Math.max(0, scrollY / scrollable)) : 0;
      progressBar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    }

    if (isHome && navLinks.length) {
      if (scrollY < 160) {
        setActiveNav(null);
      } else if (scrollable > 0 && scrollY >= scrollable - 48) {
        setActiveNav('#contact');
      }
    }
    scrollTicking = false;
  }

  window.addEventListener('scroll', function () {
    if (!scrollTicking) {
      window.requestAnimationFrame(handleScroll);
      scrollTicking = true;
    }
  }, { passive: true });
  handleScroll();

  // 3. Expandable earlier experience rows (Voxus Mídia, Pluxee) + mobile-collapsible VTEX with inert sync.
  document.querySelectorAll('.employer-expand').forEach(function (item) {
    var btn = item.querySelector('.employer-toggle');
    var panel = item.querySelector('.employer-panel');
    if (!btn || !panel) return;
    panel.toggleAttribute('inert', !item.classList.contains('is-open'));
    btn.addEventListener('click', function () {
      var open = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
      panel.setAttribute('aria-hidden', String(!open));
      panel.toggleAttribute('inert', !open);
    });
  });

  var mobileMq = window.matchMedia ? window.matchMedia('(max-width: 860px)') : null;
  document.querySelectorAll('.employer--mobile-collapsible').forEach(function (item) {
    var btn = item.querySelector('.employer-mobile-toggle');
    var panel = item.querySelector('.employer-mobile-panel');
    if (!btn || !panel) return;

    function syncMobileCollapsible() {
      var isMobile = mobileMq ? mobileMq.matches : window.innerWidth <= 860;
      if (isMobile) {
        var open = item.classList.contains('is-open');
        btn.setAttribute('aria-expanded', String(open));
        panel.setAttribute('aria-hidden', String(!open));
        panel.toggleAttribute('inert', !open);
      } else {
        panel.removeAttribute('aria-hidden');
        panel.removeAttribute('inert');
      }
    }

    btn.addEventListener('click', function () {
      item.classList.toggle('is-open');
      syncMobileCollapsible();
    });

    if (mobileMq && mobileMq.addEventListener) {
      mobileMq.addEventListener('change', syncMobileCollapsible);
    } else if (mobileMq && mobileMq.addListener) {
      mobileMq.addListener(syncMobileCollapsible);
    }
    syncMobileCollapsible();
  });

  // 3b. Mobile bottom sheet for Case Study Chapters.
  var chapterTrigger = document.querySelector('[data-chapter-sheet-toggle]');
  var chapterSheet = document.getElementById('chapter-sheet');
  var chapterOverlay = document.querySelector('.chapter-sheet-overlay');
  var chapterClose = document.querySelector('.chapter-sheet-close');
  var chapterActiveLabel = document.querySelector('[data-chapter-active-label]');

  if (chapterTrigger && chapterSheet && chapterOverlay) {
    function setChapterSheetOpen(open) {
      body.classList.toggle('chapter-sheet-open', open);
      chapterTrigger.setAttribute('aria-expanded', String(open));
      chapterSheet.setAttribute('aria-hidden', String(!open));
      chapterSheet.toggleAttribute('inert', !open);
      if (open) {
        setTimeout(function () {
          var current = chapterSheet.querySelector('a[aria-current="true"]') || chapterSheet.querySelector('a');
          if (current) current.focus();
        }, 60);
      } else {
        chapterTrigger.focus();
      }
    }

    chapterSheet.toggleAttribute('inert', true);
    chapterTrigger.addEventListener('click', function () {
      setChapterSheetOpen(!body.classList.contains('chapter-sheet-open'));
    });
    if (chapterClose) {
      chapterClose.addEventListener('click', function () { setChapterSheetOpen(false); });
    }
    chapterOverlay.addEventListener('click', function () { setChapterSheetOpen(false); });
    chapterSheet.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        body.classList.remove('chapter-sheet-open');
        chapterTrigger.setAttribute('aria-expanded', 'false');
        chapterSheet.setAttribute('aria-hidden', 'true');
        chapterSheet.toggleAttribute('inert', true);
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && body.classList.contains('chapter-sheet-open')) setChapterSheetOpen(false);
    });
  }

  // 3c. Easter egg: flip Hero portrait to reveal LinkedIn Business Card QR code.
  var qrFlipBtn = document.querySelector('[data-qr-flip]');
  if (qrFlipBtn) {
    var qrBack = qrFlipBtn.querySelector('.hero-card-back');
    var qrModal = document.getElementById('qr-modal');
    var qrModalOverlay = document.querySelector('.qr-modal-overlay');
    var qrModalClose = document.querySelector('.qr-modal-close');
    var qrMobileMq = window.matchMedia ? window.matchMedia('(max-width: 768px)') : null;

    function isCompactPortrait() {
      return qrMobileMq ? qrMobileMq.matches : window.innerWidth <= 768;
    }

    function setQrModalOpen(open) {
      if (!qrModal || !qrModalOverlay) return;
      body.classList.toggle('qr-modal-open', open);
      qrModal.setAttribute('aria-hidden', String(!open));
      qrModal.toggleAttribute('inert', !open);
      qrFlipBtn.setAttribute('aria-pressed', String(open));
      if (open) {
        setTimeout(function () { if (qrModalClose) qrModalClose.focus(); }, 60);
      } else {
        qrFlipBtn.focus();
      }
    }

    qrFlipBtn.addEventListener('click', function () {
      if (isCompactPortrait() && qrModal) {
        setQrModalOpen(!body.classList.contains('qr-modal-open'));
      } else {
        var flipped = qrFlipBtn.classList.toggle('is-flipped');
        qrFlipBtn.setAttribute('aria-pressed', String(flipped));
        if (qrBack) qrBack.setAttribute('aria-hidden', String(!flipped));
      }
    });

    if (qrModalClose) qrModalClose.addEventListener('click', function () { setQrModalOpen(false); });
    if (qrModalOverlay) qrModalOverlay.addEventListener('click', function () { setQrModalOpen(false); });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (body.classList.contains('qr-modal-open')) {
        setQrModalOpen(false);
      } else if (qrFlipBtn.classList.contains('is-flipped')) {
        qrFlipBtn.classList.remove('is-flipped');
        qrFlipBtn.setAttribute('aria-pressed', 'false');
        if (qrBack) qrBack.setAttribute('aria-hidden', 'true');
      }
    });
  }

  // 4. Quick copy-email feedback (home and case pages).
  if (navigator.clipboard) {
    document.querySelectorAll('.copy-email-btn').forEach(function (copyBtn) {
      var copyTimer = null;
      var defaultLabel = copyBtn.textContent;
      copyBtn.addEventListener('click', function () {
        var email = copyBtn.getAttribute('data-email');
        if (!email) return;
        navigator.clipboard.writeText(email).then(function () {
          copyBtn.textContent = 'Copied';
          copyBtn.classList.add('is-copied');
          clearTimeout(copyTimer);
          copyTimer = setTimeout(function () {
            copyBtn.textContent = defaultLabel;
            copyBtn.classList.remove('is-copied');
          }, 2000);
        });
      });
    });
  }

  // 5. Highlight active section in desktop nav (home only).
  if ('IntersectionObserver' in window && isHome && navLinks.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        if (entry.target.id === 'top') {
          setActiveNav(null);
        } else {
          setActiveNav('#' + entry.target.id);
        }
      });
    }, { rootMargin: '-38% 0px -52% 0px' });
    var topSec = document.getElementById('top');
    if (topSec) navObserver.observe(topSec);
    document.querySelectorAll('main [data-nav-section]').forEach(function (sec) { navObserver.observe(sec); });
  }

  // 6. Case study sticky header title + sticky chapter rail tracking.
  var headerCaseTitle = document.querySelector('.header-case-title');
  var csTitle = document.querySelector('.cs-title');
  if ('IntersectionObserver' in window && headerCaseTitle && csTitle) {
    var titleObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        headerCaseTitle.classList.toggle('is-visible', !entry.isIntersecting);
      });
    }, { rootMargin: '-64px 0px 0px 0px', threshold: 0 });
    titleObserver.observe(csTitle);
  }

  var railLinks = document.querySelectorAll('.cs-rail a, .chapter-sheet-links a');
  if ('IntersectionObserver' in window && railLinks.length) {
    var railObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var activeTitle = '';
        railLinks.forEach(function (link) {
          if (link.getAttribute('href') === '#' + entry.target.id) {
            link.setAttribute('aria-current', 'true');
            if (!activeTitle) activeTitle = link.textContent.trim();
          } else {
            link.removeAttribute('aria-current');
          }
        });
        if (chapterActiveLabel && activeTitle) {
          chapterActiveLabel.textContent = activeTitle;
        }
      });
    }, { rootMargin: '-25% 0px -60% 0px' });
    document.querySelectorAll('[data-chapter]').forEach(function (sec) { railObserver.observe(sec); });
  }

  // 7. Interactive case study artifacts (Agent Lab, Ticket Funnel, Launch Timeline).
  var agentLab = document.querySelector('[data-agent-lab]');
  if (agentLab) {
    var stepBtns = agentLab.querySelectorAll('.agent-step-btn');
    var codeBlocks = agentLab.querySelectorAll('.code-block');
    var detailLabel = agentLab.querySelector('[data-agent-detail-label]');
    var detailText = agentLab.querySelector('[data-agent-detail-text]');
    function selectAgentStep(btn) {
      var target = btn.getAttribute('data-code-target');
      stepBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      codeBlocks.forEach(function (cb) {
        var match = target && cb.getAttribute('data-code-block') === target;
        cb.classList.toggle('is-active', Boolean(match));
        cb.classList.toggle('is-dim', Boolean(target) && !match);
      });
      if (detailLabel) detailLabel.textContent = btn.getAttribute('data-detail-label') || '';
      if (detailText) detailText.textContent = btn.getAttribute('data-detail-text') || '';
    }
    stepBtns.forEach(function (btn) {
      btn.addEventListener('click', function () { selectAgentStep(btn); });
    });
  }

  var funnelLab = document.querySelector('[data-funnel-lab]');
  if (funnelLab) {
    var funnelBtns = funnelLab.querySelectorAll('.funnel-btn');
    var fTitle = funnelLab.querySelector('[data-funnel-title]');
    var fDesc = funnelLab.querySelector('[data-funnel-desc]');
    var fVis = funnelLab.querySelectorAll('[data-stage-vis]');
    function selectFunnelStage(btn) {
      var stage = btn.getAttribute('data-stage');
      funnelBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      if (fTitle) fTitle.textContent = btn.getAttribute('data-title') || '';
      if (fDesc) fDesc.textContent = btn.getAttribute('data-desc') || '';
      fVis.forEach(function (g) {
        g.style.opacity = g.getAttribute('data-stage-vis') === stage ? '1' : '0.2';
      });
    }
    funnelBtns.forEach(function (btn) {
      btn.addEventListener('click', function () { selectFunnelStage(btn); });
    });
  }

  var launchLab = document.querySelector('[data-launch-lab]');
  if (launchLab) {
    var lTabs = launchLab.querySelectorAll('.launch-tab');
    var lMeta = launchLab.querySelector('[data-launch-meta]');
    var lHeading = launchLab.querySelector('[data-launch-heading]');
    var lBody = launchLab.querySelector('[data-launch-body]');
    function selectLaunchPhase(btn) {
      lTabs.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      if (lMeta) lMeta.textContent = btn.getAttribute('data-meta') || '';
      if (lHeading) lHeading.textContent = btn.getAttribute('data-heading') || '';
      if (lBody) lBody.textContent = btn.getAttribute('data-body') || '';
    }
    lTabs.forEach(function (btn) {
      btn.addEventListener('click', function () { selectLaunchPhase(btn); });
    });
  }

  // 8. Progressive one-shot reveal for below-the-fold spreads only.
  // Content stays visible by default if JS does not run or reduced motion is enabled.
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    var revealTargets = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
    var vh = window.innerHeight || 800;
    var pending = [];
    revealTargets.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top > vh * 0.96) {
        el.classList.add('js-reveal');
        pending.push(el);
      }
    });
    if (pending.length) {
      var revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var target = entry.target;
          target.classList.add('js-reveal-ready');
          target.classList.remove('js-reveal');
          revealObserver.unobserve(target);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.04 });
      pending.forEach(function (el) { revealObserver.observe(el); });
    }
  }
})();
