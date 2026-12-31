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

  /* ---------- 3. Interactive Real Audio Player, 10-Band Web Audio EQ & Live FFT ---------- */
  const playerCard = document.getElementById('hero-player');
  const canvas = document.getElementById('fft-canvas');
  const playBtn = document.getElementById('player-play-btn');
  const prevBtn = document.getElementById('prev-track-btn');
  const nextBtn = document.getElementById('next-track-btn');
  const muteBtn = document.getElementById('player-mute-btn');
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
  const audioBase = playerCard?.dataset.audioBase || 'assets/audio/';

  const EQ_FREQS = [31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
  const EQ_PRESETS = {
    emerald: [3.5, 4.5, 2.5, 0.5, -1.0, 1.5, 3.0, 4.0, 3.5, 2.5],
    flat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    bass: [6.0, 5.5, 4.0, 1.5, 0, -0.5, 0.5, 1.5, 2.0, 1.5],
    vocal: [-2.0, -1.0, 0.5, 2.5, 4.5, 5.0, 3.5, 2.0, 1.0, 0.5]
  };

  const TRACKS = isFa
    ? [
        {
          file: '01-emerald-horizon.mp3',
          title: 'افق زمردین',
          artist: 'رودز، کنترباس، ویبرافون و درام براش · جاز لوفای',
          codec: 'MP3 160k · Lo-Fi Jazz Quartet',
          duration: 44,
          lyrics: [
            'در سکوتِ شب، موجِ صدا جان می‌گیرد',
            'هر نت با دقتِ خالصِ استودیو می‌تپد',
            'نه ردپایی، نه ردیابی؛ فقط موسیقی ناب',
            'با نوارا، جزئیات پنهان دوباره زنده می‌شوند'
          ]
        },
        {
          file: '02-autumn-rain.mp3',
          title: 'بارانِ پاییزی',
          artist: 'پیانو گرند، ویولنسل، زهی و باران آرام',
          codec: 'MP3 160k · Cinematic Ballad',
          duration: 44,
          lyrics: [
            'قطره‌های باران روی شیشه می‌لغزند',
            'طیفِ زنده با هر ضرباهنگ اوج می‌گیرد',
            'متن هماهنگ، هم‌قدم با نفسِ ترانه',
            'صدای شفاف و گرم در آرامشِ کامل'
          ]
        },
        {
          file: '03-desert-dawn.mp3',
          title: 'سپیده‌دم کویر',
          artist: 'گیتار نایلون، چنگ، پن‌فلوت و کوبه‌ای آرام',
          codec: 'MP3 160k · World Acoustic',
          duration: 43,
          lyrics: [
            'از دلِ سکوت تا طنینِ آرامِ سیم‌ها',
            'پخشِ بدون وقفه میانِ قطعاتِ آلبوم',
            'اکولایزر زنده برای تنظیم دقیق صدا',
            'تجربه‌ای خالص و آفلاین روی اندروید'
          ]
        }
      ]
    : [
        {
          file: '01-emerald-horizon.mp3',
          title: 'Emerald Horizon',
          artist: 'Rhodes, Upright Bass, Vibes & Brush Drums',
          codec: 'MP3 160k · Lo-Fi Jazz Quartet',
          duration: 44,
          lyrics: [
            'In quiet darkness, pure harmonics wake',
            'Every note sculpted by 32-bit float DSP',
            'Zero telemetry, zero noise — only music',
            'Hear hidden micro-detail breathe again'
          ]
        },
        {
          file: '02-autumn-rain.mp3',
          title: 'Autumn Rain',
          artist: 'Grand Piano, Solo Cello, Strings & Rain',
          codec: 'MP3 160k · Cinematic Ballad',
          duration: 44,
          lyrics: [
            'Raindrops shimmer across frosted glass',
            'Real-time FFT bars dance on every transient',
            'Synced LRCLIB lyrics lock to the groove',
            'Studio clarity tailored to your headphones'
          ]
        },
        {
          file: '03-desert-dawn.mp3',
          title: 'Desert Dawn',
          artist: 'Nylon Guitar, Harp, Pan Flute & Congas',
          codec: 'MP3 160k · World Acoustic',
          duration: 43,
          lyrics: [
            'From hushed drones to gentle plucked strings',
            'Seamless gapless flow across every track',
            'Live 10-band Web Audio EQ presets ready',
            'Offline-first audiophile craft on Android'
          ]
        }
      ];

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let isPlaying = false;
  let currentTrackIndex = 0;
  let activePreset = 'emerald';
  let vizMode = 'bars';
  let progressSeconds = 0;
  let phase = 0;
  let lastTick = performance.now();

  // Real HTMLAudioElement + lazy Web Audio API graph
  const audioEl = new Audio();
  audioEl.id = 'navara-sample-audio';
  audioEl.preload = 'metadata';
  audioEl.crossOrigin = 'anonymous';
  audioEl.hidden = true;
  if (playerCard) playerCard.appendChild(audioEl);

  let audioCtx = null;
  let eqFilters = [];
  let analyser = null;
  let gainNode = null;
  let freqData = null;
  let timeData = null;

  function ensureAudioGraph() {
    if (audioCtx) return true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    try {
      audioCtx = new AudioCtx();
      const source = audioCtx.createMediaElementSource(audioEl);
      eqFilters = EQ_FREQS.map((freq) => {
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'peaking';
        filter.frequency.value = freq;
        filter.Q.value = 1.4;
        filter.gain.value = 0;
        return filter;
      });
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      analyser.minDecibels = -84;
      analyser.maxDecibels = -16;
      analyser.smoothingTimeConstant = 0.72;
      gainNode = audioCtx.createGain();
      gainNode.gain.value = audioEl.muted ? 0 : 0.85;

      let node = source;
      for (const filter of eqFilters) {
        node.connect(filter);
        node = filter;
      }
      node.connect(analyser);
      analyser.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      freqData = new Uint8Array(analyser.frequencyBinCount);
      timeData = new Uint8Array(analyser.fftSize);
      applyEqToAudio();
      return true;
    } catch (_) {
      return false;
    }
  }

  function applyEqToAudio() {
    const gains = EQ_PRESETS[activePreset] || EQ_PRESETS.emerald;
    if (!eqFilters.length || !audioCtx) return;
    const now = audioCtx.currentTime;
    eqFilters.forEach((filter, idx) => {
      filter.gain.setTargetAtTime(gains[idx] ?? 0, now, 0.04);
    });
  }

  function updateMuteUI() {
    if (!muteBtn) return;
    const muted = audioEl.muted;
    const onIcon = muteBtn.querySelector('[data-icon-sound-on]');
    const offIcon = muteBtn.querySelector('[data-icon-sound-off]');
    if (onIcon) onIcon.classList.toggle('hidden', muted);
    if (offIcon) offIcon.classList.toggle('hidden', !muted);
    muteBtn.setAttribute(
      'aria-label',
      muted ? (isFa ? 'وصل صدا' : 'Unmute audio') : (isFa ? 'قطع صدا' : 'Mute audio')
    );
  }

  const BAND_COUNT = 28;
  const bandHeights = new Float32Array(BAND_COUNT).fill(0.22);
  const peakCaps = new Float32Array(BAND_COUNT).fill(0.24);

  function formatTime(sec) {
    const clamped = Math.max(0, Math.floor(Number.isFinite(sec) ? sec : 0));
    const m = Math.floor(clamped / 60);
    const s = clamped % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function getTrackDuration() {
    if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
      return audioEl.duration;
    }
    return TRACKS[currentTrackIndex].duration;
  }

  function loadTrack(index, autoplay = false) {
    currentTrackIndex = (index + TRACKS.length) % TRACKS.length;
    const track = TRACKS[currentTrackIndex];
    progressSeconds = 0;
    audioEl.src = `${audioBase}${track.file}`;
    audioEl.load();
    updateTrackUI();
    if (autoplay) {
      playAudio();
    }
  }

  async function playAudio() {
    ensureAudioGraph();
    if (audioCtx && audioCtx.state === 'suspended') {
      try {
        await audioCtx.resume();
      } catch (_) {
        /* ignore */
      }
    }
    try {
      await audioEl.play();
      isPlaying = true;
    } catch (_) {
      isPlaying = false;
    }
    lastTick = performance.now();
    updatePlayStateUI();
  }

  function pauseAudio() {
    audioEl.pause();
    isPlaying = false;
    updatePlayStateUI();
  }

  function updateTrackUI() {
    const track = TRACKS[currentTrackIndex];
    const dur = getTrackDuration();
    if (trackTitleEl) trackTitleEl.textContent = track.title;
    if (trackArtistEl) trackArtistEl.textContent = track.artist;
    if (trackCodecEl) trackCodecEl.textContent = track.codec;
    if (durationEl) durationEl.textContent = formatTime(dur);
    if (scrubber) {
      scrubber.max = String(dur);
      scrubber.value = String(progressSeconds);
    }
    updateLyricsAndTime();
  }

  function updateLyricsAndTime() {
    const track = TRACKS[currentTrackIndex];
    const dur = getTrackDuration();
    if (currentTimeEl) currentTimeEl.textContent = formatTime(progressSeconds);
    if (scrubber) {
      scrubber.max = String(dur);
      scrubber.value = String(Math.min(dur, progressSeconds));
    }

    const ratio = dur > 0 ? progressSeconds / dur : 0;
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
          ? (isFa ? 'توقف پخش موسیقی' : 'Pause sample music')
          : (isFa ? 'پخش موسیقی نمونه' : 'Play sample music')
      );
    }
  }

  audioEl.addEventListener('loadedmetadata', updateTrackUI);
  audioEl.addEventListener('timeupdate', () => {
    progressSeconds = audioEl.currentTime;
    updateLyricsAndTime();
  });
  audioEl.addEventListener('ended', () => {
    loadTrack(currentTrackIndex + 1, true);
  });
  audioEl.addEventListener('play', () => {
    isPlaying = true;
    updatePlayStateUI();
  });
  audioEl.addEventListener('pause', () => {
    isPlaying = false;
    updatePlayStateUI();
  });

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
      applyEqToAudio();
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
      if (isPlaying) pauseAudio();
      else playAudio();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      loadTrack(currentTrackIndex - 1, isPlaying);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      loadTrack(currentTrackIndex + 1, isPlaying);
    });
  }

  if (muteBtn) {
    muteBtn.addEventListener('click', () => {
      audioEl.muted = !audioEl.muted;
      if (gainNode && audioCtx) {
        gainNode.gain.setTargetAtTime(audioEl.muted ? 0 : 0.85, audioCtx.currentTime, 0.03);
      }
      updateMuteUI();
    });
  }

  if (scrubber) {
    scrubber.addEventListener('input', () => {
      const target = Number(scrubber.value);
      progressSeconds = target;
      if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
        audioEl.currentTime = Math.min(audioEl.duration, Math.max(0, target));
      }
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
    const hasLiveAudio = isPlaying && analyser && freqData && timeData && !audioEl.paused;

    if (hasLiveAudio) {
      analyser.getByteFrequencyData(freqData);
      analyser.getByteTimeDomainData(timeData);
    }

    for (let i = 0; i < BAND_COUNT; i++) {
      let target;
      if (hasLiveAudio) {
        // Logarithmic multi-bin band averaging (30 Hz -> 14 kHz)
        const nyquist = (audioCtx?.sampleRate || 44100) / 2;
        const minF = 30;
        const maxF = 14000;
        const fLow = minF * Math.pow(maxF / minF, i / BAND_COUNT);
        const fHigh = minF * Math.pow(maxF / minF, (i + 1) / BAND_COUNT);
        const binStart = Math.max(0, Math.floor((fLow / nyquist) * freqData.length));
        const binEnd = Math.min(freqData.length - 1, Math.max(binStart, Math.ceil((fHigh / nyquist) * freqData.length)));
        let sum = 0;
        let peak = 0;
        const count = binEnd - binStart + 1;
        for (let b = binStart; b <= binEnd; b++) {
          const val = freqData[b];
          sum += val;
          if (val > peak) peak = val;
        }
        // Blend average + peak for punchy musical response across bass/mid/treble
        const energy = ((sum / count) * 0.55 + peak * 0.45) / 255;
        // Gentle tilt compensation so upper harmonics remain lively
        const tilt = 0.9 + (i / BAND_COUNT) * 0.45;
        target = Math.max(0.06, Math.min(0.98, energy * tilt));
      } else {
        const norm = i / (BAND_COUNT - 1);
        const eqIdx = Math.min(gains.length - 1, Math.floor(norm * gains.length));
        const eqBoost = 1 + (gains[eqIdx] / 18);
        target = Math.min(0.68, Math.max(0.12, (0.28 + 0.16 * Math.sin(i * 0.55 + phase * 0.5)) * eqBoost));
      }

      bandHeights[i] += (target - bandHeights[i]) * (hasLiveAudio ? 0.42 : 0.22);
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
      const midY = height * 0.52;
      if (hasLiveAudio) {
        for (let i = 0; i < timeData.length; i++) {
          const x = (i / (timeData.length - 1)) * width;
          const v = (timeData[i] - 128) / 128;
          const y = midY + v * height * 0.44;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      } else {
        for (let i = 0; i < BAND_COUNT; i++) {
          const x = (i / (BAND_COUNT - 1)) * width;
          const amp = bandHeights[i] * height * 0.28;
          const y = midY - Math.sin(i * 0.5 + phase) * amp;
          if (i === 0) ctx.moveTo(x, y);
          else {
            const prevX = ((i - 1) / (BAND_COUNT - 1)) * width;
            const cx = (prevX + x) / 2;
            ctx.quadraticCurveTo(cx, y, x, y);
          }
        }
      }
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.globalAlpha = 0.16;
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

    if (!reducedMotion && isPlaying) {
      phase += dt * 1.4;
    }

    drawVisualizerFrame();
    requestAnimationFrame(animate);
  }

  loadTrack(0, false);
  updateEqBars();
  updatePlayStateUI();
  updateMuteUI();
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

  /* ---------- 7. Showcase Carousel & Native <dialog> Lightbox ---------- */
  const showcaseTrack = document.getElementById('showcase-track');
  const showcasePrev = document.getElementById('showcase-prev');
  const showcaseNext = document.getElementById('showcase-next');
  const showcaseCards = Array.from(document.querySelectorAll('.showcase-card'));
  const lightbox = document.getElementById('showcase-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  if (showcaseTrack && showcasePrev && showcaseNext) {
    const scrollStep = 300;
    const isRtl = html.dir === 'rtl';
    showcasePrev.addEventListener('click', () => {
      showcaseTrack.scrollBy({
        left: isRtl ? scrollStep : -scrollStep,
        behavior: reducedMotion ? 'auto' : 'smooth'
      });
    });
    showcaseNext.addEventListener('click', () => {
      showcaseTrack.scrollBy({
        left: isRtl ? -scrollStep : scrollStep,
        behavior: reducedMotion ? 'auto' : 'smooth'
      });
    });
  }

  let activeLightboxIdx = 0;

  function renderLightboxSlide(index) {
    if (!showcaseCards.length || !lightboxImg) return;
    activeLightboxIdx = (index + showcaseCards.length) % showcaseCards.length;
    const card = showcaseCards[activeLightboxIdx];
    const src = card.dataset.fullSrc || card.querySelector('img')?.getAttribute('src') || '';
    const title = card.dataset.caption || card.querySelector('img')?.getAttribute('alt') || '';
    lightboxImg.setAttribute('src', src);
    lightboxImg.setAttribute('alt', title);
    if (lightboxTitle) lightboxTitle.textContent = title;
    if (lightboxCounter) lightboxCounter.textContent = `${activeLightboxIdx + 1} / ${showcaseCards.length}`;
  }

  if (lightbox && showcaseCards.length) {
    showcaseCards.forEach((card, idx) => {
      card.addEventListener('click', () => {
        renderLightboxSlide(idx);
        if (typeof lightbox.showModal === 'function') {
          lightbox.showModal();
        } else {
          lightbox.setAttribute('open', '');
        }
      });
    });

    if (lightboxClose) {
      lightboxClose.addEventListener('click', () => lightbox.close());
    }
    if (lightboxPrev) {
      lightboxPrev.addEventListener('click', () => renderLightboxSlide(activeLightboxIdx - 1));
    }
    if (lightboxNext) {
      lightboxNext.addEventListener('click', () => renderLightboxSlide(activeLightboxIdx + 1));
    }

    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) lightbox.close();
    });

    lightbox.addEventListener('keydown', (event) => {
      const isRtl = html.dir === 'rtl';
      if (event.key === 'ArrowRight') {
        renderLightboxSlide(activeLightboxIdx + (isRtl ? -1 : 1));
      } else if (event.key === 'ArrowLeft') {
        renderLightboxSlide(activeLightboxIdx + (isRtl ? 1 : -1));
      }
    });
  }
})();
