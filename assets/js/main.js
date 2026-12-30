(() => {
  'use strict';

  const STORAGE_KEY = 'navara-theme';
  const html = document.documentElement;
  const isFa = html.lang === 'fa';

  /* ---------- 1. Theme Toggle (Default: Dark) ---------- */
  const themeMeta = document.querySelector('meta[name="color-scheme"]');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  const themeBtn = document.getElementById('theme-toggle');

  function applyTheme(theme, persist = false) {
    const resolved = theme === 'light' ? 'light' : 'dark';
    html.dataset.theme = resolved;
    if (themeMeta) themeMeta.setAttribute('content', resolved);
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', resolved === 'light' ? '#F5F7F8' : '#0B0D11');
    }
    if (themeBtn) {
      const label = resolved === 'dark'
        ? (isFa ? 'تغییر به حالت روشن' : 'Switch to light mode')
        : (isFa ? 'تغییر به حالت تیره' : 'Switch to dark mode');
      themeBtn.setAttribute('aria-label', label);
      const labelSpan = themeBtn.querySelector('[data-theme-label]');
      if (labelSpan) {
        labelSpan.textContent = resolved === 'dark'
          ? (isFa ? 'حالت روشن' : 'Light')
          : (isFa ? 'حالت تیره' : 'Dark');
      }
    }
    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, resolved);
      } catch (_) {
        /* ignore storage blocked */
      }
    }
    window.dispatchEvent(new CustomEvent('navara:themechange', { detail: { theme: resolved } }));
  }

  applyTheme(html.dataset.theme || 'dark', false);

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = html.dataset.theme === 'light' ? 'dark' : 'light';
      applyTheme(next, true);
    });
  }

  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) {
      applyTheme(event.newValue === 'light' ? 'light' : 'dark', false);
    }
  });

  /* ---------- 2. Mobile Menu Drawer ---------- */
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  function setMenuOpen(open) {
    if (!menuBtn || !mobileMenu) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    mobileMenu.hidden = !open;
  }

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
      const isOpen = menuBtn.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen);
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuBtn.focus();
      }
    });
  }

  /* ---------- 3. Interactive Player, EQ & Live FFT Visualizer ---------- */
  const playerCard = document.getElementById('hero-player');
  const canvas = document.getElementById('fft-canvas');
  const playBtn = document.getElementById('player-play-btn');
  const prevBtn = document.getElementById('prev-track-btn');
  const nextBtn = document.getElementById('next-track-btn');
  const scrubber = document.getElementById('player-scrubber');
  const currentTimeEl = document.getElementById('player-current-time');
  const durationEl = document.getElementById('player-duration');
  const trackTitleEl = document.getElementById('player-track-title');
  const trackArtistEl = document.getElementById('player-track-artist');
  const trackCodecEl = document.getElementById('player-codec-badge');
  const lyricPrevEl = document.getElementById('lyric-prev');
  const lyricActiveEl = document.getElementById('lyric-active');
  const lyricNextEl = document.getElementById('lyric-next');
  const eqBarsContainer = document.getElementById('eq-bars-preview');
  const presetBtns = document.querySelectorAll('[data-eq-preset]');
  const vizModeBtns = document.querySelectorAll('[data-viz-mode]');

  const EQ_PRESETS = {
    emerald: [3.5, 4.5, 2.5, 0.5, -1.0, 1.5, 3.0, 4.0, 3.5, 2.5],
    flat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    bass: [6.0, 5.5, 4.0, 1.5, 0, -0.5, 0.5, 1.5, 2.0, 1.5],
    vocal: [-2.0, -1.0, 0.5, 2.5, 4.5, 5.0, 3.5, 2.0, 1.0, 0.5]
  };

  const TRACKS = isFa
    ? [
        {
          title: 'افق زمردین',
          artist: 'نوارا آکوستیک · مستر ۲۴ بیت',
          codec: 'FLAC 96kHz · 32-bit DSP',
          duration: 248,
          lyrics: [
            'در سکوتِ شب، موجِ صدا جان می‌گیرد',
            'هر نت با دقتِ خالصِ استودیو می‌تپد',
            'نه ردپایی، نه ردیابی؛ فقط موسیقی ناب',
            'با نوارا، جزئیات پنهان دوباره زنده می‌شوند'
          ]
        },
        {
          title: 'بارانِ پاییزی',
          artist: 'گروه نوا · اجرای زنده آکوستیک',
          codec: 'WAV 48kHz · AutoEQ فعال',
          duration: 214,
          lyrics: [
            'قطره‌های باران روی شیشه می‌لغزند',
            'طیفِ زنده با هر ضرباهنگ اوج می‌گیرد',
            'متن هماهنگ، هم‌قدم با نفسِ ترانه',
            'صدای شفاف و گرم در آرامشِ کامل'
          ]
        },
        {
          title: 'سپیده‌دم کویر',
          artist: 'کیهان کلهر و همنوازان (نمونه نمایشی)',
          codec: 'ALAC · ReplayGain 2.0',
          duration: 282,
          lyrics: [
            'از دلِ سکوت تا اوجِ کمانچه و تار',
            'پخشِ بدون وقفه میانِ قطعاتِ آلبوم',
            'تنظیمِ خودکارِ هدفون با پروفایل AutoEQ',
            'تجربه‌ای خالص و آفلاین روی اندروید'
          ]
        }
      ]
    : [
        {
          title: 'Emerald Horizon',
          artist: 'Navara Acoustic · 24-bit Master',
          codec: 'FLAC 96kHz · 32-bit DSP',
          duration: 248,
          lyrics: [
            'In quiet darkness, pure harmonics wake',
            'Every note sculpted by 32-bit float DSP',
            'Zero telemetry, zero noise — only music',
            'Hear hidden micro-detail breathe again'
          ]
        },
        {
          title: 'Autumn Resonance',
          artist: 'Nava Ensemble · Live Unplugged',
          codec: 'WAV 48kHz · AutoEQ On',
          duration: 214,
          lyrics: [
            'Raindrops shimmer across frosted glass',
            'Real-time FFT bars dance on every transient',
            'Synced LRCLIB lyrics lock to the groove',
            'Studio clarity tailored to your headphones'
          ]
        },
        {
          title: 'Desert Dawn',
          artist: 'Silk Strings · Gapless Session',
          codec: 'FLAC · ReplayGain 2.0',
          duration: 282,
          lyrics: [
            'From hushed bows to resonant strings',
            'Seamless gapless flow across every track',
            'AutoEQ calibration curves tuned in real time',
            'Offline-first audiophile craft on Android'
          ]
        }
      ];

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let isPlaying = !reducedMotion;
  let currentTrackIndex = 0;
  let activePreset = 'emerald';
  let vizMode = 'bars';
  let progressSeconds = 68;
  let phase = 0;
  let lastTick = performance.now();

  const BAND_COUNT = 28;
  const bandHeights = new Float32Array(BAND_COUNT).fill(0.28);
  const peakCaps = new Float32Array(BAND_COUNT).fill(0.32);

  function formatTime(sec) {
    const clamped = Math.max(0, Math.floor(sec));
    const m = Math.floor(clamped / 60);
    const s = clamped % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function updateTrackUI() {
    const track = TRACKS[currentTrackIndex];
    if (trackTitleEl) trackTitleEl.textContent = track.title;
    if (trackArtistEl) trackArtistEl.textContent = track.artist;
    if (trackCodecEl) trackCodecEl.textContent = track.codec;
    if (durationEl) durationEl.textContent = formatTime(track.duration);
    if (scrubber) {
      scrubber.max = String(track.duration);
      scrubber.value = String(Math.floor(progressSeconds));
    }
    updateLyricsAndTime();
  }

  function updateLyricsAndTime() {
    const track = TRACKS[currentTrackIndex];
    if (currentTimeEl) currentTimeEl.textContent = formatTime(progressSeconds);
    if (scrubber) scrubber.value = String(Math.floor(progressSeconds));

    const ratio = progressSeconds / track.duration;
    const idx = Math.min(track.lyrics.length - 1, Math.floor(ratio * track.lyrics.length));
    if (lyricPrevEl) lyricPrevEl.textContent = idx > 0 ? track.lyrics[idx - 1] : '♪';
    if (lyricActiveEl) lyricActiveEl.textContent = track.lyrics[idx];
    if (lyricNextEl) {
      lyricNextEl.textContent = idx < track.lyrics.length - 1 ? track.lyrics[idx + 1] : '• • •';
    }
  }

  function updateEqBars() {
    if (!eqBarsContainer) return;
    const gains = EQ_PRESETS[activePreset] || EQ_PRESETS.emerald;
    const bars = eqBarsContainer.querySelectorAll('[data-eq-bar]');
    bars.forEach((bar, index) => {
      const db = gains[index] ?? 0;
      const pct = Math.min(94, Math.max(18, 52 + db * 6));
      bar.style.height = `${pct}%`;
    });
  }

  function updatePlayStateUI() {
    if (playerCard) {
      playerCard.classList.toggle('player-playing', isPlaying);
    }
    if (playBtn) {
      const playIcon = playBtn.querySelector('[data-icon-play]');
      const pauseIcon = playBtn.querySelector('[data-icon-pause]');
      if (playIcon) playIcon.classList.toggle('hidden', isPlaying);
      if (pauseIcon) pauseIcon.classList.toggle('hidden', !isPlaying);
      playBtn.setAttribute(
        'aria-label',
        isPlaying
          ? (isFa ? 'توقف پیش‌نمایش پخش‌کننده' : 'Pause player preview')
          : (isFa ? 'پخش پیش‌نمایش پخش‌کننده' : 'Play player preview')
      );
    }
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activePreset = btn.dataset.eqPreset || 'emerald';
      presetBtns.forEach((b) => {
        const selected = b === btn;
        b.setAttribute('aria-pressed', String(selected));
        b.classList.toggle('chip-emerald', selected);
        b.classList.toggle('text-[var(--text-secondary)]', !selected);
        b.classList.toggle('border-[var(--glass-border)]', !selected);
      });
      updateEqBars();
    });
  });

  vizModeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      vizMode = btn.dataset.vizMode || 'bars';
      vizModeBtns.forEach((b) => {
        const selected = b === btn;
        b.setAttribute('aria-pressed', String(selected));
        b.classList.toggle('chip-emerald', selected);
        b.classList.toggle('text-[var(--text-secondary)]', !selected);
      });
      drawVisualizerFrame();
    });
  });

  if (playBtn) {
    playBtn.addEventListener('click', () => {
      isPlaying = !isPlaying;
      lastTick = performance.now();
      updatePlayStateUI();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      currentTrackIndex = (currentTrackIndex - 1 + TRACKS.length) % TRACKS.length;
      progressSeconds = 24;
      updateTrackUI();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      currentTrackIndex = (currentTrackIndex + 1) % TRACKS.length;
      progressSeconds = 18;
      updateTrackUI();
    });
  }

  if (scrubber) {
    scrubber.addEventListener('input', () => {
      progressSeconds = Number(scrubber.value);
      updateLyricsAndTime();
    });
  }

  function getPaletteColors() {
    const styles = getComputedStyle(html);
    return {
      primary: styles.getPropertyValue('--accent-primary').trim() || '#34D399',
      secondary: styles.getPropertyValue('--accent-secondary').trim() || '#10B981',
      tertiary: styles.getPropertyValue('--accent-tertiary').trim() || '#2DD4BF',
      rail: styles.getPropertyValue('--track-rail').trim() || 'rgba(255,255,255,0.12)'
    };
  }

  function resizeCanvas() {
    if (!canvas) return { width: 0, height: 0 };
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.max(1, Math.round(rect.width * dpr));
    const targetH = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    return { width: rect.width, height: rect.height, dpr };
  }

  function drawVisualizerFrame() {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height, dpr } = resizeCanvas();
    if (!width || !height) return;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const colors = getPaletteColors();
    const gains = EQ_PRESETS[activePreset] || EQ_PRESETS.emerald;

    for (let i = 0; i < BAND_COUNT; i++) {
      const norm = i / (BAND_COUNT - 1);
      const eqIdx = Math.min(gains.length - 1, Math.floor(norm * gains.length));
      const eqBoost = 1 + (gains[eqIdx] / 14);
      const waveA = Math.sin(phase * 1.9 + i * 0.42) * 0.24;
      const waveB = Math.cos(phase * 3.1 - i * 0.28) * 0.16;
      const envelope = 0.42 + 0.34 * Math.sin(norm * Math.PI);
      const target = isPlaying
        ? Math.min(0.95, Math.max(0.10, (envelope + waveA + waveB) * eqBoost))
        : Math.min(0.75, Math.max(0.14, (0.36 + 0.18 * Math.sin(i * 0.55)) * eqBoost));

      bandHeights[i] += (target - bandHeights[i]) * (isPlaying ? 0.18 : 0.35);
      if (bandHeights[i] > peakCaps[i]) {
        peakCaps[i] = bandHeights[i];
      } else {
        peakCaps[i] = Math.max(bandHeights[i], peakCaps[i] - 0.008);
      }
    }

    const grad = ctx.createLinearGradient(0, height, width, 0);
    grad.addColorStop(0, colors.secondary);
    grad.addColorStop(0.5, colors.primary);
    grad.addColorStop(1, colors.tertiary);

    if (vizMode === 'wave') {
      ctx.beginPath();
      const midY = height * 0.55;
      for (let i = 0; i < BAND_COUNT; i++) {
        const x = (i / (BAND_COUNT - 1)) * width;
        const amp = bandHeights[i] * height * 0.42;
        const y = midY - Math.sin(i * 0.5 + phase * 1.4) * amp;
        if (i === 0) ctx.moveTo(x, y);
        else {
          const prevX = ((i - 1) / (BAND_COUNT - 1)) * width;
          const cx = (prevX + x) / 2;
          ctx.quadraticCurveTo(cx, y, x, y);
        }
      }
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.globalAlpha = 1;
    } else {
      const gap = 4;
      const barWidth = Math.max(3, (width - gap * (BAND_COUNT - 1)) / BAND_COUNT);
      for (let i = 0; i < BAND_COUNT; i++) {
        const x = i * (barWidth + gap);
        const h = Math.max(6, bandHeights[i] * (height - 14));
        const y = height - h;

        ctx.fillStyle = colors.rail;
        ctx.beginPath();
        ctx.roundRect(x, 6, barWidth, height - 6, 4);
        ctx.fill();

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, h, 4);
        ctx.fill();

        const capY = Math.max(4, height - peakCaps[i] * (height - 14) - 4);
        ctx.fillStyle = colors.tertiary;
        ctx.fillRect(x, capY, barWidth, 2.2);
      }
    }

    ctx.restore();
  }

  function animate(now) {
    const dt = Math.min(0.05, (now - lastTick) / 1000);
    lastTick = now;

    if (isPlaying) {
      phase += dt * 2.4;
      progressSeconds += dt;
      const track = TRACKS[currentTrackIndex];
      if (progressSeconds >= track.duration) {
        currentTrackIndex = (currentTrackIndex + 1) % TRACKS.length;
        progressSeconds = 0;
        updateTrackUI();
      } else {
        updateLyricsAndTime();
      }
    }

    drawVisualizerFrame();
    requestAnimationFrame(animate);
  }

  updateTrackUI();
  updateEqBars();
  updatePlayStateUI();
  if (canvas) {
    window.addEventListener('resize', drawVisualizerFrame);
    window.addEventListener('navara:themechange', drawVisualizerFrame);
    requestAnimationFrame(animate);
  }

  /* ---------- 4. Progressive Scroll Reveal & Scrollspy ---------- */
  html.classList.add('js-ready');
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  const navLinks = document.querySelectorAll('#primary-nav a[href^="#"]');
  const sections = Array.from(navLinks)
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              if (link.getAttribute('href') === id) {
                link.setAttribute('aria-current', 'true');
              } else {
                link.removeAttribute('aria-current');
              }
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach((sec) => spyObserver.observe(sec));
  }

  /* ---------- 5. Copy Support Email (with toast feedback) ---------- */
  const copyBtn = document.getElementById('copy-email-btn');
  const copyStatus = document.getElementById('copy-email-status');
  let toastTimer;
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.dataset.email || 'alireza.abedi9310@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
      } catch (_) {
        const tmp = document.createElement('input');
        tmp.value = email;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        tmp.remove();
      }
      if (copyStatus) {
        copyStatus.textContent = isFa ? 'ایمیل پشتیبانی کپی شد.' : 'Support email copied.';
        copyStatus.classList.add('is-visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
          copyStatus.classList.remove('is-visible');
          copyStatus.textContent = '';
        }, 2800);
      }
    });
  }

  /* ---------- 6. Floating Back-to-Top Button ---------- */
  const backToTopBtn = document.getElementById('back-to-top');
  if (backToTopBtn) {
    const toggleBackToTop = () => {
      backToTopBtn.classList.toggle('is-visible', window.scrollY > 480);
    };
    toggleBackToTop();
    window.addEventListener('scroll', toggleBackToTop, { passive: true });
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  }
})();
