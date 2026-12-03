export function initVcrPlayer() {
    const deck = document.querySelector('#vcr-deck');
    const deckToggle = document.querySelector('#tv-deck-toggle');
    if (!deck || !deckToggle) return;

    const tracks = window.portfolioData?.playlist?.tracks || [];
    if (!tracks.length) return;

    const titleEl = deck.querySelector('#vcr-track-title');
    const artistEl = deck.querySelector('#vcr-track-artist');
    const counterEl = deck.querySelector('#vcr-track-counter');
    const externalEl = deck.querySelector('#vcr-external');
    const progressEl = deck.querySelector('#vcr-progress-fill');
    const playBtn = deck.querySelector('#vcr-play');
    const prevBtn = deck.querySelector('#vcr-prev');
    const nextBtn = deck.querySelector('#vcr-next');
    const shuffleBtn = deck.querySelector('#vcr-shuffle');
    const volumeInput = deck.querySelector('#vcr-volume');
    const queueToggle = deck.querySelector('#vcr-queue-toggle');
    const queueDrawer = deck.querySelector('#vcr-queue-drawer');
    const closeBtn = deck.querySelector('#vcr-close');
    const queueItems = [...deck.querySelectorAll('.vcr-queue-item')];

    let currentIndex = 0;
    let isPlaying = false;
    let isShuffle = false;
    let simElapsed = 0;
    const SIM_DURATION = 180;
    let tickTimer = 0;
    let audioEl = null;
    let audioCtx = null;
    let synthGain = null;
    let synthOscA = null;
    let synthOscB = null;

    const pad2 = n => String(n).padStart(2, '0');

    const setOpen = open => {
        deck.dataset.open = open ? 'true' : 'false';
        deckToggle.setAttribute('aria-expanded', String(open));
    };

    const stopAudioEngines = () => {
        if (audioEl) {
            audioEl.pause();
        }
        if (synthGain && audioCtx) {
            synthGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.08);
        }
        window.clearInterval(tickTimer);
        tickTimer = 0;
        window.__crtAudioEnergy = 0;
    };

    const startLoFiSynth = volume => {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtx) {
            audioCtx = new AudioCtx();
            const filter = audioCtx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 520;

            synthGain = audioCtx.createGain();
            synthGain.gain.value = 0;

            synthOscA = audioCtx.createOscillator();
            synthOscA.type = 'triangle';
            synthOscA.frequency.value = 110;

            synthOscB = audioCtx.createOscillator();
            synthOscB.type = 'sine';
            synthOscB.frequency.value = 164.81;

            synthOscA.connect(filter);
            synthOscB.connect(filter);
            filter.connect(synthGain);
            synthGain.connect(audioCtx.destination);
            synthOscA.start();
            synthOscB.start();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume().catch(() => {});
        }
        const rootHz = 98 + (currentIndex % 6) * 14;
        synthOscA.frequency.setTargetAtTime(rootHz, audioCtx.currentTime, 0.12);
        synthOscB.frequency.setTargetAtTime(rootHz * 1.498, audioCtx.currentTime, 0.12);
        synthGain.gain.setTargetAtTime(Math.max(0, Math.min(0.055, volume * 0.055)), audioCtx.currentTime, 0.12);
    };

    const renderTrack = () => {
        const track = tracks[currentIndex] || {};
        if (titleEl) titleEl.textContent = track.title || '';
        if (artistEl) artistEl.textContent = [track.artist, track.album].filter(Boolean).join(' · ');
        if (counterEl) counterEl.textContent = `${pad2(currentIndex + 1)} / ${pad2(tracks.length)}`;
        if (externalEl && track.externalUrl) externalEl.href = track.externalUrl;

        queueItems.forEach((item, idx) => {
            item.classList.toggle('is-active', idx === currentIndex);
        });
        if (progressEl) progressEl.style.width = '0%';
        simElapsed = 0;
    };

    const previewCache = new Map();

    const resolveTrackAudioUrl = async (index, track) => {
        if (track.audioUrl) return track.audioUrl;
        const cacheKey = `dasmeds-preview:${track.title}:${track.artist}`;
        if (previewCache.has(cacheKey)) return previewCache.get(cacheKey);
        try {
            const cached = window.sessionStorage.getItem(cacheKey);
            if (cached !== null) {
                previewCache.set(cacheKey, cached);
                return cached;
            }
        } catch {}

        try {
            const cleanTitle = (track.title || '').replace(/\s*\([^)]*\)/g, '').replace(/\s*~.*$/, '');
            const cleanArtist = (track.artist || '').replace(/\s*\([^)]*\)/g, '');
            const term = encodeURIComponent(`${cleanTitle} ${cleanArtist}`.trim());
            const res = await fetch(`https://itunes.apple.com/search?term=${term}&media=music&entity=song&limit=1`);
            if (!res.ok) return '';
            const json = await res.json();
            const url = json?.results?.[0]?.previewUrl || '';
            previewCache.set(cacheKey, url);
            try {
                window.sessionStorage.setItem(cacheKey, url);
            } catch {}
            return url;
        } catch {
            previewCache.set(cacheKey, '');
            return '';
        }
    };

    const startPlayback = async () => {
        stopAudioEngines();
        isPlaying = true;
        deck.classList.add('is-playing');
        deckToggle.classList.add('is-playing');
        if (playBtn) playBtn.textContent = '❚❚';

        const playIndex = currentIndex;
        const track = tracks[playIndex] || {};
        const vol = Number(volumeInput?.value || 45) / 100;
        const resolvedUrl = await resolveTrackAudioUrl(playIndex, track);

        if (!isPlaying || currentIndex !== playIndex) return;

        if (resolvedUrl) {
            if (!audioEl) {
                audioEl = new Audio();
                audioEl.crossOrigin = 'anonymous';
                audioEl.addEventListener('ended', () => nextTrack());
                audioEl.addEventListener('timeupdate', () => {
                    if (progressEl && audioEl.duration) {
                        progressEl.style.width = `${(audioEl.currentTime / audioEl.duration) * 100}%`;
                    }
                    const t = performance.now() * 0.008;
                    window.__crtAudioEnergy = isPlaying ? (0.55 + Math.sin(t) * 0.28 + Math.cos(t * 1.7) * 0.17) : 0;
                });
            }
            audioEl.src = resolvedUrl;
            audioEl.volume = vol;
            try {
                await audioEl.play();
                return;
            } catch {
                // Fall back to lo-fi synth if audio playback is blocked
            }
        }

        startLoFiSynth(vol);
        tickTimer = window.setInterval(() => {
            simElapsed += 0.25;
            if (simElapsed >= SIM_DURATION) {
                nextTrack();
                return;
            }
            if (progressEl) {
                progressEl.style.width = `${(simElapsed / SIM_DURATION) * 100}%`;
            }
            window.__crtAudioEnergy = 0.48 + Math.sin(performance.now() * 0.006) * 0.32;
        }, 250);
    };

    const pausePlayback = () => {
        isPlaying = false;
        deck.classList.remove('is-playing');
        deckToggle.classList.remove('is-playing');
        if (playBtn) playBtn.textContent = '▶';
        stopAudioEngines();
    };

    const selectTrack = (index, autoplay = true) => {
        currentIndex = (index + tracks.length) % tracks.length;
        renderTrack();
        if (autoplay) startPlayback();
    };

    const nextTrack = () => {
        if (isShuffle && tracks.length > 1) {
            let next = currentIndex;
            while (next === currentIndex) {
                next = Math.floor(Math.random() * tracks.length);
            }
            selectTrack(next, isPlaying);
            return;
        }
        selectTrack(currentIndex + 1, isPlaying);
    };

    deckToggle.addEventListener('click', () => {
        setOpen(deck.dataset.open !== 'true');
    });

    closeBtn?.addEventListener('click', () => setOpen(false));

    playBtn?.addEventListener('click', () => {
        if (isPlaying) pausePlayback();
        else startPlayback();
    });

    prevBtn?.addEventListener('click', () => selectTrack(currentIndex - 1, isPlaying));
    nextBtn?.addEventListener('click', nextTrack);

    shuffleBtn?.addEventListener('click', () => {
        isShuffle = !isShuffle;
        shuffleBtn.setAttribute('aria-pressed', String(isShuffle));
    });

    volumeInput?.addEventListener('input', () => {
        const vol = Number(volumeInput.value) / 100;
        if (audioEl) audioEl.volume = vol;
        if (isPlaying && synthGain && audioCtx) {
            synthGain.gain.setTargetAtTime(Math.max(0, Math.min(0.055, vol * 0.055)), audioCtx.currentTime, 0.08);
        }
    });

    queueToggle?.addEventListener('click', () => {
        if (!queueDrawer) return;
        const expanded = queueToggle.getAttribute('aria-expanded') === 'true';
        queueToggle.setAttribute('aria-expanded', String(!expanded));
        queueDrawer.hidden = expanded;
    });

    queueItems.forEach(item => {
        item.addEventListener('click', () => {
            const idx = Number(item.dataset.trackIndex || 0);
            selectTrack(idx, true);
        });
    });

    window.addEventListener('portfolio:tv-power', event => {
        if (event.detail?.off && isPlaying) {
            pausePlayback();
        }
    });

    window.addEventListener('pagehide', stopAudioEngines, { once: true });
    renderTrack();
}
