
    (function () {
      'use strict';

      const figure = document.getElementById('blogZoomableFigure');
      const lightbox = document.getElementById('blogLightbox');
      const lightboxImg = document.getElementById('blogLightboxImg');
      const imgWrapper = document.getElementById('blogLightboxImgWrapper');
      const zoomInBtn = document.getElementById('blogLightboxZoomIn');
      const zoomOutBtn = document.getElementById('blogLightboxZoomOut');
      const resetBtn = document.getElementById('blogLightboxReset');
      const closeBtn = document.getElementById('blogLightboxClose');
      const footer = document.getElementById('blogLightboxFooter');

      if (!figure || !lightbox || !lightboxImg || !imgWrapper) return;

      let scale = 1;
      const MIN_SCALE = 1;
      const MAX_SCALE = 4;
      const STEP = 0.4;

      function applyZoom() {
        lightboxImg.style.transform = 'scale(' + scale + ')';
        lightboxImg.style.transformOrigin = '0 0';
        imgWrapper.scrollLeft = (imgWrapper.scrollWidth - imgWrapper.clientWidth) / 2;
        imgWrapper.scrollTop = (imgWrapper.scrollHeight - imgWrapper.clientHeight) / 2;
        footer.textContent = 'Zoom: ' + Math.round(scale * 100) + '% · Scroll or drag to pan';
      }

      function openLightbox() {
        scale = 1;
        applyZoom();
        lightbox.hidden = false;
        requestAnimationFrame(function () {
          lightbox.classList.add('open');
        });
        document.body.style.overflow = 'hidden';
        closeBtn.focus();
      }

      function closeLightbox() {
        lightbox.classList.remove('open');
        document.body.style.overflow = '';
        setTimeout(function () {
          lightbox.hidden = true;
        }, 300);
      }

      figure.addEventListener('click', function (e) {
        if (e.target.closest('a, button')) return;
        openLightbox();
      });

      lightbox.addEventListener('click', function (e) {
        if (e.target === lightbox || e.target === lightboxImg) {
          closeLightbox();
        }
      });

      closeBtn.addEventListener('click', closeLightbox);

      document.addEventListener('keydown', function (e) {
        if (lightbox.hidden) return;
        if (e.key === 'Escape') {
          closeLightbox();
        } else if (e.key === '+' || e.key === '=') {
          zoomInBtn.click();
        } else if (e.key === '-') {
          zoomOutBtn.click();
        } else if (e.key === '0') {
          resetBtn.click();
        }
      });

      zoomInBtn.addEventListener('click', function () {
        scale = Math.min(scale + STEP, MAX_SCALE);
        applyZoom();
      });

      zoomOutBtn.addEventListener('click', function () {
        scale = Math.max(scale - STEP, MIN_SCALE);
        applyZoom();
      });

      resetBtn.addEventListener('click', function () {
        scale = 1;
        applyZoom();
      });

      imgWrapper.addEventListener('wheel', function (e) {
        e.preventDefault();
        if (e.deltaY < 0) {
          scale = Math.min(scale + STEP * 0.5, MAX_SCALE);
        } else {
          scale = Math.max(scale - STEP * 0.5, MIN_SCALE);
        }
        applyZoom();
      }, { passive: false });

      let isDragging = false;
      let startX = 0;
      let startY = 0;
      let scrollLeft = 0;
      let scrollTop = 0;

      imgWrapper.addEventListener('mousedown', function (e) {
        isDragging = true;
        startX = e.pageX - imgWrapper.offsetLeft;
        startY = e.pageY - imgWrapper.offsetTop;
        scrollLeft = imgWrapper.scrollLeft;
        scrollTop = imgWrapper.scrollTop;
        imgWrapper.style.cursor = 'grabbing';
      });

      document.addEventListener('mousemove', function (e) {
        if (!isDragging) return;
        e.preventDefault();
        const x = e.pageX - imgWrapper.offsetLeft;
        const y = e.pageY - imgWrapper.offsetTop;
        const walkX = (x - startX);
        const walkY = (y - startY);
        imgWrapper.scrollLeft = scrollLeft - walkX;
        imgWrapper.scrollTop = scrollTop - walkY;
      });

      document.addEventListener('mouseup', function () {
        isDragging = false;
        imgWrapper.style.cursor = 'default';
      });
    })();
  
