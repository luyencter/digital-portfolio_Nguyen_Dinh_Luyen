/**
 * DIGITAL PORTFOLIO — SCRIPT (HOMEPAGE)
 * Chức năng:
 *  1. Đóng/mở menu điều hướng trên thiết bị di động.
 *  2. Trạng thái Header khi cuộn trang.
 *  3. Hiệu ứng xuất hiện tinh tế (IntersectionObserver), tôn trọng prefers-reduced-motion.
 */

document.addEventListener('DOMContentLoaded', () => {
  /* --------------------------------------------------------------------------
     0. MÀN RÈM MỞ MÀN ROSSONERI TÁCH ĐÔI + VÒNG HUD CÔNG NGHỆ SỐ
     -------------------------------------------------------------------------- */
  const introCurtain = document.getElementById('introCurtain');
  if (introCurtain) {
    sessionStorage.setItem('dp_intro_seen', '1');
    let introDone = false;

    const openCurtain = () => {
      if (introDone) return;
      introDone = true;
      introCurtain.classList.add('is-opening');
      window.setTimeout(() => {
        introCurtain.remove();
      }, 960);
    };

    const autoTimer = window.setTimeout(openCurtain, 1050);

    // Bấm chuột để bỏ qua ngay lập tức
    introCurtain.addEventListener('click', () => {
      window.clearTimeout(autoTimer);
      openCurtain();
    });
  }

  const header = document.querySelector('.site-header');
  const menuToggle = document.getElementById('menuToggle');
  const primaryNav = document.getElementById('primaryNav');
  const navLinks = document.querySelectorAll('.nav-link');

  /* --------------------------------------------------------------------------
     1. MENU ĐIỀU HƯỚNG TRÊN ĐIỆN THOẠI
     -------------------------------------------------------------------------- */
  const closeMenu = () => {
    if (!menuToggle || !primaryNav) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Mở menu điều hướng');
    primaryNav.classList.remove('is-open');
  };

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener('click', () => {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      const nextState = !isExpanded;
      menuToggle.setAttribute('aria-expanded', String(nextState));
      menuToggle.setAttribute(
        'aria-label',
        nextState ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'
      );
      primaryNav.classList.toggle('is-open', nextState);
    });

    // Đóng menu khi chọn một liên kết
    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        closeMenu();
      });
    });

    // Đóng menu khi nhấn phím Escape
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeMenu();
      }
    });

    // Đóng menu khi nhấn ra ngoài vùng header
    document.addEventListener('click', (event) => {
      if (header && !header.contains(event.target)) {
        closeMenu();
      }
    });
  }

  /* --------------------------------------------------------------------------
     2. TRẠNG THÁI STICKY HEADER KHI CUỘN TRANG
     -------------------------------------------------------------------------- */
  const handleScroll = () => {
    if (!header) return;
    if (window.scrollY > 12) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  };

  handleScroll();
  window.addEventListener('scroll', handleScroll, { passive: true });

  // Nút Lên đầu trang luôn cuộn mượt về tọa độ 0 (tránh bị header sticky đánh lừa vị trí)
  document.querySelectorAll('.footer-back-top').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  /* --------------------------------------------------------------------------
     3. HIỆU ỨNG XUẤT HIỆN TINH TẾ (TÔN TRỌNG PREFERS-REDUCED-MOTION)
     -------------------------------------------------------------------------- */
  const revealElements = document.querySelectorAll('.reveal');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -32px 0px',
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* --------------------------------------------------------------------------
     4. TRANG DỰ ÁN: ACCORDION 6 BÀI TẬP, MỞ RỘNG TẤT CẢ & HỖ TRỢ IN PDF
     -------------------------------------------------------------------------- */
  const projectItems = document.querySelectorAll('.project-item');
  const toggleAllBtn = document.getElementById('toggleAllProjects');
  const quickJumpLinks = document.querySelectorAll('[data-project-jump]');
  const stickyBar = document.getElementById('projectsStickyBar');
  const floatingDock = document.getElementById('projectFloatingDock');
  const dockPrevBtn = document.getElementById('dockPrevBtn');
  const dockNextBtn = document.getElementById('dockNextBtn');
  const dockCollapseBtn = document.getElementById('dockCollapseBtn');
  const dockStatusText = document.getElementById('dockStatusText');

  if (projectItems.length > 0) {
    const itemsArray = Array.from(projectItems);
    let activeProjectIndex = -1;

    const setProjectState = (item, shouldOpen) => {
      const trigger = item.querySelector('.project-trigger');
      const panel = item.querySelector('.project-panel');
      const actionText = item.querySelector('.project-action-text');
      if (!trigger || !panel) return;

      item.classList.toggle('is-open', shouldOpen);
      trigger.setAttribute('aria-expanded', String(shouldOpen));
      panel.inert = !shouldOpen;

      if (actionText) {
        actionText.textContent = shouldOpen ? 'Thu gọn' : 'Xem chi tiết';
      }
    };

    const syncQuickPills = () => {
      quickJumpLinks.forEach((link) => {
        const targetId = link.getAttribute('data-project-jump');
        const targetItem = targetId ? document.getElementById(targetId) : null;
        link.classList.toggle('is-active', Boolean(targetItem && targetItem.classList.contains('is-open')));
      });
    };

    const syncFloatingDock = () => {
      if (!floatingDock) return;
      const openIndices = itemsArray
        .map((item, idx) => (item.classList.contains('is-open') ? idx : -1))
        .filter((idx) => idx !== -1);

      if (openIndices.length === 0) {
        floatingDock.classList.remove('is-visible');
        floatingDock.setAttribute('aria-hidden', 'true');
        floatingDock.inert = true;
        activeProjectIndex = -1;
        return;
      }

      if (!openIndices.includes(activeProjectIndex)) {
        activeProjectIndex = openIndices[0];
      }

      floatingDock.classList.add('is-visible');
      floatingDock.setAttribute('aria-hidden', 'false');
      floatingDock.inert = false;
      const total = itemsArray.length;
      if (dockStatusText) {
        const nextText =
          openIndices.length === total
            ? `Mở tất cả (${total})`
            : `Bài ${String(activeProjectIndex + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
        if (dockStatusText.textContent !== nextText) {
          dockStatusText.classList.add('is-updating');
          setTimeout(() => {
            dockStatusText.textContent = nextText;
            dockStatusText.classList.remove('is-updating');
          }, 120);
        }
      }

      if (dockPrevBtn) dockPrevBtn.disabled = activeProjectIndex <= 0;
      if (dockNextBtn) dockNextBtn.disabled = activeProjectIndex >= total - 1;
    };

    const syncToggleAllButton = () => {
      syncQuickPills();
      syncFloatingDock();
      if (!toggleAllBtn) return;
      const allOpen = itemsArray.every((item) => item.classList.contains('is-open'));
      toggleAllBtn.dataset.expanded = String(allOpen);
      const label = toggleAllBtn.querySelector('.toggle-all-label');
      if (label) {
        label.textContent = allOpen ? 'Thu gọn tất cả' : 'Mở rộng tất cả';
      }
    };

    const scrollToProject = (item) => {
      const headerHeight = header ? header.offsetHeight : 76;
      const barHeight = stickyBar ? stickyBar.offsetHeight : 0;
      const top = item.getBoundingClientRect().top + window.scrollY - headerHeight - barHeight - 16;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    };

    const preloadProjectImages = (item) => {
      if (!item || item.dataset.imagesPreloaded === 'true') return;
      item.dataset.imagesPreloaded = 'true';
      const imgs = item.querySelectorAll('.project-panel img');
      imgs.forEach((img) => {
        if (img.loading === 'lazy') {
          img.loading = 'eager';
        }
        if (typeof img.decode === 'function') {
          img.decode().catch(() => {});
        }
      });
    };

    const openSingleProject = (targetItem, shouldScroll = true) => {
      const otherOpenItems = itemsArray.filter(
        (item) => item !== targetItem && item.classList.contains('is-open')
      );
      activeProjectIndex = itemsArray.indexOf(targetItem);
      preloadProjectImages(targetItem);

      // Đóng gọn các bài khác trước khi tính tọa độ để trang không bị nhảy 2 nhịp
      if (otherOpenItems.length > 0) {
        otherOpenItems.forEach((item) => {
          item.classList.add('is-closing-fast');
          setProjectState(item, false);
        });
        // Ép trình duyệt cập nhật chiều cao sau khi thu bài cũ rồi gỡ cờ
        void targetItem.offsetHeight;
        otherOpenItems.forEach((item) => item.classList.remove('is-closing-fast'));
      }

      setProjectState(targetItem, true);
      syncToggleAllButton();

      if (shouldScroll) {
        requestAnimationFrame(() => {
          const headerHeight = header ? header.offsetHeight : 64;
          const barHeight = stickyBar ? stickyBar.offsetHeight : 0;
          const rect = targetItem.getBoundingClientRect();
          const safeTop = headerHeight + barHeight + 8;
          if (rect.top < safeTop || rect.top > window.innerHeight * 0.6) {
            scrollToProject(targetItem);
          }
        });
      }
    };

    itemsArray.forEach((item) => {
      const trigger = item.querySelector('.project-trigger');
      if (!trigger) return;
      const warmUp = () => preloadProjectImages(item);
      trigger.addEventListener('pointerenter', warmUp, { passive: true, once: true });
      trigger.addEventListener('focus', warmUp, { passive: true, once: true });
      trigger.addEventListener('touchstart', warmUp, { passive: true, once: true });
    });

    // Các nút trên thanh nổi góc dưới (Bài trước / Thu gọn / Bài tiếp)
    if (dockPrevBtn) {
      dockPrevBtn.addEventListener('click', () => {
        if (activeProjectIndex > 0) {
          openSingleProject(itemsArray[activeProjectIndex - 1], true);
        }
      });
    }

    if (dockNextBtn) {
      dockNextBtn.addEventListener('click', () => {
        if (activeProjectIndex >= 0 && activeProjectIndex < itemsArray.length - 1) {
          openSingleProject(itemsArray[activeProjectIndex + 1], true);
        }
      });
    }

    if (dockCollapseBtn) {
      dockCollapseBtn.addEventListener('click', () => {
        const lastItem = activeProjectIndex >= 0 ? itemsArray[activeProjectIndex] : itemsArray[0];
        projectItems.forEach((item) => setProjectState(item, false));
        syncToggleAllButton();
        if (lastItem) {
          setTimeout(() => scrollToProject(lastItem), 220);
        }
      });
    }

    // Hiệu ứng đổ bóng nhẹ cho thanh sticky khi cuộn
    if (stickyBar) {
      const updateStickyShadow = () => {
        const headerHeight = header ? header.offsetHeight : 76;
        stickyBar.classList.toggle('is-stuck', stickyBar.getBoundingClientRect().top <= headerHeight + 2);
      };
      updateStickyShadow();
      window.addEventListener('scroll', updateStickyShadow, { passive: true });
    }

    // Bấm vào từng bài: nếu đang mở thì đóng; nếu đang đóng thì mở bài đó & tự thu gọn bài khác
    projectItems.forEach((item) => {
      const trigger = item.querySelector('.project-trigger');
      if (!trigger) return;

      trigger.addEventListener('click', () => {
        const isOpen = item.classList.contains('is-open');
        if (isOpen) {
          setProjectState(item, false);
          syncToggleAllButton();
        } else {
          openSingleProject(item, true);
        }
      });
    });

    // Nút Mở rộng tất cả / Thu gọn tất cả
    if (toggleAllBtn) {
      toggleAllBtn.addEventListener('click', () => {
        const isAllOpen = toggleAllBtn.dataset.expanded === 'true';
        const nextState = !isAllOpen;
        projectItems.forEach((item) => setProjectState(item, nextState));
        syncToggleAllButton();
      });
    }

    // Nhấn thanh điều hướng nhanh cố định: chuyển thẳng sang bài được chọn, đóng bài cũ & cuộn chuẩn đầu bài
    quickJumpLinks.forEach((link) => {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        const targetId = link.getAttribute('data-project-jump');
        const targetItem = targetId ? document.getElementById(targetId) : null;
        if (targetItem) {
          openSingleProject(targetItem, true);
          history.replaceState(null, '', `#${targetId}`);
        }
      });
    });

    // Chặn click nhầm vào các nút PDF khi chưa có file thật (chờ cập nhật)
    document.querySelectorAll('.pdf-actions .is-placeholder').forEach((link) => {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        alert('Tài liệu PDF của bài tập này đang được cập nhật.');
      });
    });

    // Mở sẵn bài tương ứng nếu đường dẫn có hash (VD: projects.html#project-03)
    if (window.location.hash) {
      const hashedItem = document.querySelector(window.location.hash);
      if (hashedItem && hashedItem.classList.contains('project-item')) {
        openSingleProject(hashedItem, false);
      }
    }

    // Tự động mở toàn bộ 6 bài khi người dùng bấm In / Xuất PDF (Ctrl + P)
    window.addEventListener('beforeprint', () => {
      projectItems.forEach((item) => setProjectState(item, true));
      syncToggleAllButton();
    });
  }

  /* --------------------------------------------------------------------------
     5. CAROUSEL KÉO NGANG CÁC BƯỚC THỰC HÀNH & LIGHTBOX PHÓNG TO ẢNH
     -------------------------------------------------------------------------- */
  const carouselBlocks = document.querySelectorAll('.detail-block-gallery');
  carouselBlocks.forEach((block) => {
    const track = block.querySelector('[data-carousel-track]');
    const prevBtn = block.querySelector('[data-carousel-prev]');
    const nextBtn = block.querySelector('[data-carousel-next]');
    const counter = block.querySelector('[data-carousel-counter]');
    const slides = track ? track.querySelectorAll('.step-slide-card') : [];
    if (!track || slides.length === 0) return;

    const total = slides.length;
    let cachedStepWidth = 0;

    const computeStepWidth = () => {
      const first = slides[0];
      if (!first) return 368;
      const gap = parseFloat(getComputedStyle(track).gap) || 18;
      const w = first.offsetWidth;
      cachedStepWidth = w > 0 ? w + gap : 368;
      return cachedStepWidth;
    };

    const getStepWidth = () => (cachedStepWidth > 0 ? cachedStepWidth : computeStepWidth());
    window.addEventListener('resize', () => {
      cachedStepWidth = 0;
    });

    let counterRaf = null;
    const updateCounter = () => {
      if (!counter || counterRaf) return;
      counterRaf = requestAnimationFrame(() => {
        counterRaf = null;
        const stepW = getStepWidth();
        if (stepW <= 0) return;
        const idx = Math.min(total, Math.max(1, Math.round(track.scrollLeft / stepW) + 1));
        counter.textContent = `${String(idx).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
      });
    };

    // Nội suy quán tính bằng requestAnimationFrame giúp lăn con lăn chuột mượt tuyệt đối (không khựng nấc)
    let wheelTarget = 0;
    let wheelRaf = null;

    const stopWheelAnimation = () => {
      if (wheelRaf) {
        cancelAnimationFrame(wheelRaf);
        wheelRaf = null;
      }
      track.classList.remove('is-wheeling');
    };

    const animateWheelScroll = () => {
      const current = track.scrollLeft;
      const diff = wheelTarget - current;

      if (Math.abs(diff) < 0.6) {
        track.scrollLeft = wheelTarget;
        stopWheelAnimation();
        updateCounter();
        return;
      }

      track.scrollLeft = current + diff * 0.16;
      updateCounter();
      wheelRaf = requestAnimationFrame(animateWheelScroll);
    };

    const scrollSmoothTo = (targetX) => {
      const maxScrollLeft = Math.max(0, track.scrollWidth - track.clientWidth);
      wheelTarget = Math.max(0, Math.min(maxScrollLeft, targetX));
      track.classList.add('is-wheeling');
      if (!wheelRaf) {
        wheelRaf = requestAnimationFrame(animateWheelScroll);
      }
    };

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        const base = wheelRaf ? wheelTarget : track.scrollLeft;
        scrollSmoothTo(base - getStepWidth());
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        const base = wheelRaf ? wheelTarget : track.scrollLeft;
        scrollSmoothTo(base + getStepWidth());
      });
    }

    track.addEventListener('scroll', updateCounter, { passive: true });

    // Lăn con lăn chuột trên dải bước để kéo sang ngang mượt (chạm đầu/cuối tự nhả về cuộn dọc trang)
    track.addEventListener(
      'wheel',
      (event) => {
        if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;

        const maxScrollLeft = track.scrollWidth - track.clientWidth;
        if (maxScrollLeft <= 1) return;

        const basePos = wheelRaf ? wheelTarget : track.scrollLeft;
        const goingRight = event.deltaY > 0;
        const atStart = basePos <= 1 && track.scrollLeft <= 1;
        const atEnd = basePos >= maxScrollLeft - 1 && track.scrollLeft >= maxScrollLeft - 1;

        if ((goingRight && atEnd) || (!goingRight && atStart)) {
          stopWheelAnimation();
          return;
        }

        event.preventDefault();
        // Chuẩn hóa tốc độ cho cả chuột nấc rời (Windows) và touchpad
        const delta =
          event.deltaMode === 1 ? event.deltaY * 36 : event.deltaMode === 2 ? event.deltaY * 320 : event.deltaY;
        scrollSmoothTo(basePos + delta * 1.45);
      },
      { passive: false }
    );

    // Hỗ trợ kéo chuột ngang trên máy tính (drag-to-scroll)
    let isDown = false;
    let startX = 0;
    let startScrollLeft = 0;
    let dragged = false;

    track.addEventListener('mousedown', (event) => {
      if (event.button !== 0) return;
      stopWheelAnimation();
      isDown = true;
      dragged = false;
      startX = event.pageX;
      startScrollLeft = track.scrollLeft;
      track.classList.add('is-dragging');
    });

    window.addEventListener('mousemove', (event) => {
      if (!isDown) return;
      const delta = event.pageX - startX;
      if (Math.abs(delta) > 6) dragged = true;
      track.scrollLeft = startScrollLeft - delta;
    });

    window.addEventListener('mouseup', () => {
      if (!isDown) return;
      isDown = false;
      track.classList.remove('is-dragging');
    });

    // Tránh kích hoạt phóng to ảnh ngay sau khi kéo ngang bằng chuột
    track.addEventListener(
      'click',
      (event) => {
        if (dragged) {
          event.preventDefault();
          event.stopPropagation();
          dragged = false;
        }
      },
      true
    );
  });

  // Lightbox xem ảnh phóng to (hỗ trợ chuyển ảnh trước / tiếp theo trong cùng bài)
  const lightbox = document.getElementById('imageLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxPrevBtn = document.getElementById('lightboxPrevBtn');
  const lightboxNextBtn = document.getElementById('lightboxNextBtn');

  if (lightbox && lightboxImg) {
    let activeGroup = [];
    let activeIdx = 0;

    const preloadLightboxNeighbors = (idx) => {
      [idx - 1, idx + 1].forEach((neighborIdx) => {
        const neighborBtn = activeGroup[neighborIdx];
        if (!neighborBtn) return;
        const neighborSrc = neighborBtn.getAttribute('data-lightbox-src');
        if (!neighborSrc) return;
        const img = new Image();
        img.decoding = 'async';
        img.src = neighborSrc;
        if (typeof img.decode === 'function') {
          img.decode().catch(() => {});
        }
      });
    };

    const renderLightboxItem = () => {
      const btn = activeGroup[activeIdx];
      if (!btn) return;
      const src = btn.getAttribute('data-lightbox-src') || '';
      const title = btn.getAttribute('data-lightbox-title') || 'Ảnh minh họa';
      const caption = btn.getAttribute('data-lightbox-caption') || '';

      lightboxImg.decoding = 'async';
      lightboxImg.src = src;
      lightboxImg.alt = title;
      if (lightboxTitle) lightboxTitle.textContent = title;
      if (lightboxCaption) lightboxCaption.textContent = caption;
      preloadLightboxNeighbors(activeIdx);

      const hasMulti = activeGroup.length > 1;
      if (lightboxCounter) {
        lightboxCounter.hidden = !hasMulti;
        if (hasMulti) {
          lightboxCounter.textContent = `${String(activeIdx + 1).padStart(2, '0')} / ${String(activeGroup.length).padStart(2, '0')}`;
        }
      }
      if (lightboxPrevBtn) {
        lightboxPrevBtn.hidden = !hasMulti;
        lightboxPrevBtn.disabled = activeIdx <= 0;
      }
      if (lightboxNextBtn) {
        lightboxNextBtn.hidden = !hasMulti;
        lightboxNextBtn.disabled = activeIdx >= activeGroup.length - 1;
      }
    };

    const closeLightbox = () => {
      lightbox.hidden = true;
      document.body.style.overflow = '';
    };

    document.querySelectorAll('[data-lightbox-src]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const scope = btn.closest('.detail-block-gallery') || btn.closest('.project-item') || document;
        activeGroup = Array.from(scope.querySelectorAll('[data-lightbox-src]'));
        activeIdx = Math.max(0, activeGroup.indexOf(btn));
        renderLightboxItem();
        lightbox.hidden = false;
        document.body.style.overflow = 'hidden';
      });
    });

    if (lightboxPrevBtn) {
      lightboxPrevBtn.addEventListener('click', () => {
        if (activeIdx > 0) {
          activeIdx -= 1;
          renderLightboxItem();
        }
      });
    }

    if (lightboxNextBtn) {
      lightboxNextBtn.addEventListener('click', () => {
        if (activeIdx < activeGroup.length - 1) {
          activeIdx += 1;
          renderLightboxItem();
        }
      });
    }

    lightbox.querySelectorAll('[data-lightbox-close]').forEach((el) => {
      el.addEventListener('click', closeLightbox);
    });

    document.addEventListener('keydown', (event) => {
      if (lightbox.hidden) return;
      if (event.key === 'Escape') {
        closeLightbox();
      } else if (event.key === 'ArrowLeft' && activeIdx > 0) {
        activeIdx -= 1;
        renderLightboxItem();
      } else if (event.key === 'ArrowRight' && activeIdx < activeGroup.length - 1) {
        activeIdx += 1;
        renderLightboxItem();
      }
    });
  }

  /* --------------------------------------------------------------------------
     6. MODAL GHI CHÚ SỬ DỤNG AI (TRANG TỔNG KẾT)
     -------------------------------------------------------------------------- */
  const aiNoteTrigger = document.getElementById('aiNoteTrigger');
  const aiNoteModal = document.getElementById('aiNoteModal');

  if (aiNoteTrigger && aiNoteModal) {
    const aiNoteCloseBtn = aiNoteModal.querySelector('.ai-note-close-btn');

    const openAiNote = () => {
      aiNoteModal.hidden = false;
      document.body.style.overflow = 'hidden';
      if (aiNoteCloseBtn) aiNoteCloseBtn.focus();
    };

    const closeAiNote = () => {
      aiNoteModal.hidden = true;
      document.body.style.overflow = '';
      aiNoteTrigger.focus();
    };

    aiNoteTrigger.addEventListener('click', openAiNote);

    aiNoteModal.querySelectorAll('[data-ai-note-close]').forEach((el) => {
      el.addEventListener('click', closeAiNote);
    });

    document.addEventListener('keydown', (event) => {
      if (!aiNoteModal.hidden && event.key === 'Escape') {
        closeAiNote();
      }
    });
  }

  /* --------------------------------------------------------------------------
     7. HIỆU ỨNG 2 CÁNH ẢNH HUYỀN THOẠI AC MILAN (EMBERS + PARALLAX 3D + SPOTLIGHT)
     -------------------------------------------------------------------------- */
  const wingsRoot = document.createElement('div');
  wingsRoot.className = 'milan-wings';
  wingsRoot.setAttribute('aria-hidden', 'true');

  const createEmbersMarkup = (side) => {
    const count = 18;
    const parts = [];
    for (let i = 0; i < count; i += 1) {
      const isGold = i % 3 === 0;
      const isFar = i % 4 === 0;
      const size = isFar ? (2.2 + (i % 3) * 0.6).toFixed(1) : (3.2 + (i % 4) * 1.1).toFixed(1);
      // Tập trung hạt ở vùng rõ ảnh của mỗi cánh (trái: 6%–72%, phải: 28%–94%)
      const xBase = side === 'left' ? 6 + ((i * 37) % 66) : 28 + ((i * 37) % 66);
      const dur = (5.8 + (i % 6) * 1.15).toFixed(2);
      const delay = (-((i * 1.37) % 9.5)).toFixed(2);
      const sway = ((i % 2 === 0 ? 1 : -1) * (12 + (i % 5) * 6)).toFixed(0);
      const maxOp = isFar ? '0.52' : '0.88';
      const blur = isFar ? '1.2px' : '0px';
      const color = isGold ? '#FFD166' : '#FF2A4B';
      const glow = isGold ? 'rgba(212, 175, 55, 0.9)' : 'rgba(229, 25, 55, 0.9)';

      parts.push(
        `<span class="milan-ember" style="--x:${xBase}%;--size:${size}px;--dur:${dur}s;--delay:${delay}s;--sway:${sway}px;--max-op:${maxOp};--blur:${blur};--ember-color:${color};--ember-glow:${glow}"></span>`
      );
    }
    return parts.join('');
  };

  wingsRoot.innerHTML = `
    <div class="milan-wing milan-wing--left">
      <div class="milan-wing-img" id="milanWingLeftImg"></div>
      <div class="milan-wing-spotlight" id="milanWingLeftSpot"></div>
      <div class="milan-embers">${createEmbersMarkup('left')}</div>
    </div>
    <div class="milan-wing milan-wing--right">
      <div class="milan-wing-img" id="milanWingRightImg"></div>
      <div class="milan-wing-spotlight" id="milanWingRightSpot"></div>
      <div class="milan-embers">${createEmbersMarkup('right')}</div>
    </div>
  `;

  document.body.prepend(wingsRoot);
  document.body.classList.add('has-milan-wings');

  if (!prefersReducedMotion) {
    const leftImg = document.getElementById('milanWingLeftImg');
    const rightImg = document.getElementById('milanWingRightImg');
    const leftSpot = document.getElementById('milanWingLeftSpot');
    const rightSpot = document.getElementById('milanWingRightSpot');

    let targetMouseX = 0.5;
    let targetMouseY = 0.35;
    let currentMouseX = 0.5;
    let currentMouseY = 0.35;
    let targetScrollRatio = 0;
    let currentScrollRatio = 0;
    let rafWingsId = null;

    const updateScrollTarget = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      targetScrollRatio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      if (!rafWingsId) rafWingsId = requestAnimationFrame(renderWings);
    };

    const renderWings = () => {
      rafWingsId = null;
      currentMouseX += (targetMouseX - currentMouseX) * 0.08;
      currentMouseY += (targetMouseY - currentMouseY) * 0.08;
      currentScrollRatio += (targetScrollRatio - currentScrollRatio) * 0.08;

      const tiltLeft = 1.8 + (currentMouseX - 0.5) * 5;
      const tiltRight = -1.8 + (currentMouseX - 0.5) * 5;

      // Đèn sân khấu: chuột nghiêng về bên nào thì cánh bên đó bừng sáng hơn
      const leftFocus = Math.max(0, Math.min(1, 1 - currentMouseX * 1.25));
      const rightFocus = Math.max(0, Math.min(1, currentMouseX * 1.25 - 0.25));
      const spotYPercent = (18 + currentMouseY * 52 + currentScrollRatio * 14).toFixed(1);

      if (leftImg && rightImg) {
        leftImg.style.setProperty('--tilt', `${tiltLeft.toFixed(2)}deg`);
        leftImg.style.setProperty('--wing-opacity', (0.74 + leftFocus * 0.26).toFixed(2));

        rightImg.style.setProperty('--tilt', `${tiltRight.toFixed(2)}deg`);
        rightImg.style.setProperty('--wing-opacity', (0.74 + rightFocus * 0.26).toFixed(2));
      }

      if (leftSpot && rightSpot) {
        leftSpot.style.setProperty('--spot-x', '32%');
        leftSpot.style.setProperty('--spot-y', `${spotYPercent}%`);
        leftSpot.style.setProperty('--spot-opacity', (0.32 + leftFocus * 0.62).toFixed(2));

        rightSpot.style.setProperty('--spot-x', '68%');
        rightSpot.style.setProperty('--spot-y', `${spotYPercent}%`);
        rightSpot.style.setProperty('--spot-opacity', (0.32 + rightFocus * 0.62).toFixed(2));
      }

      const settled =
        Math.abs(targetMouseX - currentMouseX) < 0.001 &&
        Math.abs(targetMouseY - currentMouseY) < 0.001 &&
        Math.abs(targetScrollRatio - currentScrollRatio) < 0.001;

      if (!settled) {
        rafWingsId = requestAnimationFrame(renderWings);
      }
    };

    window.addEventListener('scroll', updateScrollTarget, { passive: true });
    window.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType === 'touch') return;
        targetMouseX = event.clientX / Math.max(1, window.innerWidth);
        targetMouseY = event.clientY / Math.max(1, window.innerHeight);
        if (!rafWingsId) rafWingsId = requestAnimationFrame(renderWings);
      },
      { passive: true }
    );

    updateScrollTarget();
  }

  /* --------------------------------------------------------------------------
     8. COMBO UI/UX PRO MAX: SPOTLIGHT BENTO + MAGNETIC CTA + PROGRESS + PAGE TRANSITION
     -------------------------------------------------------------------------- */
  // 8a. Thanh tiến độ đọc phát sáng trên đầu trang (thuần GPU scaleX)
  const progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress-bar';
  progressBar.setAttribute('aria-hidden', 'true');
  progressBar.innerHTML = '<span class="scroll-progress-fill" id="scrollProgressFill"></span>';
  document.body.prepend(progressBar);

  const progressFill = document.getElementById('scrollProgressFill');
  if (progressFill) {
    let progressRaf = null;
    const syncScrollProgress = () => {
      progressRaf = null;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      progressFill.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    const scheduleProgress = () => {
      if (!progressRaf) progressRaf = requestAnimationFrame(syncScrollProgress);
    };

    syncScrollProgress();
    window.addEventListener('scroll', scheduleProgress, { passive: true });
    window.addEventListener('resize', scheduleProgress, { passive: true });
  }

  // 8b. Chuyển trang mượt giữa index.html / projects.html / reflection.html
  window.addEventListener('pageshow', () => {
    document.body.classList.remove('is-page-leaving');
  });

  if (!prefersReducedMotion) {
    document.querySelectorAll('a[href]').forEach((link) => {
      const href = link.getAttribute('href') || '';
      if (
        !href ||
        href.startsWith('#') ||
        href.startsWith('http') ||
        href.startsWith('mailto:') ||
        href.endsWith('.pdf') ||
        link.target === '_blank' ||
        link.hasAttribute('download')
      ) {
        return;
      }

      link.addEventListener('click', (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
        event.preventDefault();
        document.body.classList.add('is-page-leaving');
        window.setTimeout(() => {
          window.location.href = href;
        }, 180);
      });
    });

    // 8c. Nút Nam Châm (Magnetic CTA) trên các nút chính .btn-primary
    document.querySelectorAll('.btn-primary').forEach((btn) => {
      btn.addEventListener(
        'pointermove',
        (event) => {
          if (event.pointerType === 'touch') return;
          const rect = btn.getBoundingClientRect();
          const dx = ((event.clientX - rect.left) / rect.width - 0.5) * 10;
          const dy = ((event.clientY - rect.top) / rect.height - 0.5) * 7;
          btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${(dy - 2).toFixed(1)}px, 0)`;
        },
        { passive: true }
      );

      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });

    /* ------------------------------------------------------------------------
       9. HIỆU ỨNG GIẢI MÃ KỸ THUẬT SỐ (CYBER DECODE) CHO TÊN CHÍNH Ở HERO
       ------------------------------------------------------------------------ */
    const heroHeading = document.getElementById('hero-heading');
    if (heroHeading) {
      const originalText = heroHeading.textContent.trim();
      const chars = '0123456789ABCDEF#@%*';
      let decoding = false;

      const runDecode = () => {
        if (decoding) return;
        decoding = true;
        heroHeading.classList.add('is-decoding');
        let frame = 0;
        const totalFrames = originalText.length * 2 + 6;

        const step = () => {
          const lockedCount = Math.floor(frame / 2);
          let out = '';
          for (let i = 0; i < originalText.length; i += 1) {
            const ch = originalText[i];
            if (ch === ' ' || i < lockedCount) {
              out += ch;
            } else {
              out += chars[(frame + i * 7) % chars.length];
            }
          }
          heroHeading.textContent = out;
          frame += 1;

          if (frame <= totalFrames) {
            requestAnimationFrame(step);
          } else {
            heroHeading.textContent = originalText;
            heroHeading.classList.remove('is-decoding');
            decoding = false;
          }
        };

        requestAnimationFrame(step);
      };

      // Chạy giải mã ngay sau khi màn rèm mở (hoặc ngay lập tức nếu không có màn rèm)
      const startDelay = document.getElementById('introCurtain') ? 1320 : 180;
      window.setTimeout(runDecode, startDelay);

      // Rê chuột vào tên để kích hoạt giải mã lại
      heroHeading.addEventListener('mouseenter', runDecode);
    }
  }
});

