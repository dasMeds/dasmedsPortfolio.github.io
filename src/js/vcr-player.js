export function initVcrPlayer() {
    const deck = document.querySelector('#vcr-deck');
    const deckToggle = document.querySelector('#tv-deck-toggle');
    if (!deck || !deckToggle) return;

    const tracks = window.portfolioData?.playlist?.tracks || [];
    if (!tracks.length) return;

    const titleEl = deck.querySelector('#vcr-track-title');
    const artistEl = deck.querySelector('#vcr-track-artist');
    const counterEl = deck.querySelector('#vcr-track-counter');
    const timecodeEl = deck.querySelector('#vcr-timecode');
    const volOsdEl = deck.querySelector('#vcr-vol-osd');
    const volSegs = [...deck.querySelectorAll('.vcr-vol-seg')];
    const externalEl = deck.querySelector('#vcr-external');
    const progressEl = deck.querySelector('#vcr-progress-fill');
    const playBtn = deck.querySelector('#vcr-play');
    const prevBtn = deck.querySelector('#vcr-prev');
    const nextBtn = deck.querySelector('#vcr-next');
    const shuffleBtn = deck.querySelector('#vcr-shuffle');
    const vintageBtn = deck.querySelector('#vcr-vintage-eq');
    const queueToggle = deck.querySelector('#vcr-queue-toggle');
    const queueDrawer = deck.querySelector('#vcr-queue-drawer');
    const closeBtn = deck.querySelector('#vcr-close');
    const queueItems = [...deck.querySelectorAll('.vcr-queue-item')];
    const ytHost = deck.querySelector('#vcr-yt-host');

    let currentIndex = 0;
    let isPlaying = false;
    let isShuffle = false;
    let vintageEq = true;
    let currentVolumePct = 45;
    let simElapsed = 0;
    const SIM_DURATION = 180;
    let tickTimer = 0;
    let audioEl = null;
    let audioMediaNode = null;
    let audioHp = null;
    let audioLp = null;
    let ytPlayer = null;
    let ytApiPromise = null;
    let audioCtx = null;
    let synthGain = null;
    let synthOscA = null;
    let synthOscB = null;
    let tapeHumGain = null;
    let tapeNoiseNode = null;

    const pad2 = n => String(Math.floor(n)).padStart(2, '0');
    const fmtTime = sec => {
        const s = Math.max(0, Math.floor(Number(sec) || 0));
        return `${pad2(s / 60)}:${pad2(s % 60)}`;
    };

    const renderVolumeOsd = pct => {
        const clamped = Math.max(0, Math.min(100, Math.round(pct)));
        currentVolumePct = clamped;
        const litCount = Math.round((clamped / 100) * volSegs.length);
        volSegs.forEach((seg, idx) => {
            seg.classList.toggle('is-lit', idx < litCount);
        });
        volOsdEl?.setAttribute('aria-valuenow', String(clamped));
    };

    const setVolumePct = pct => {
        const clamped = Math.max(0, Math.min(100, Math.round(pct)));
        renderVolumeOsd(clamped);
        const vol = clamped / 100;
        if (audioEl) audioEl.volume = vol;
        if (ytPlayer && typeof ytPlayer.setVolume === 'function') ytPlayer.setVolume(clamped);
        if (isPlaying && synthGain && audioCtx) {
            synthGain.gain.setTargetAtTime(Math.max(0, Math.min(0.055, vol * 0.055)), audioCtx.currentTime, 0.08);
        }
        if (tapeHumGain && audioCtx) {
            tapeHumGain.gain.setTargetAtTime(isPlaying && vintageEq ? Math.max(0.015, Math.min(0.055, vol * 0.065)) : 0, audioCtx.currentTime, 0.08);
        }
    };

    const setOpen = open => {
        deck.dataset.open = open ? 'true' : 'false';
        deckToggle.setAttribute('aria-expanded', String(open));
    };

    const stopAudioEngines = () => {
        if (audioEl) {
            audioEl.pause();
        }
        if (ytPlayer && typeof ytPlayer.pauseVideo === 'function') {
            try {
                ytPlayer.pauseVideo();
            } catch {}
        }
        if (synthGain && audioCtx) {
            synthGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.08);
        }
        if (tapeHumGain && audioCtx) {
            tapeHumGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.08);
        }
        window.clearInterval(tickTimer);
        tickTimer = 0;
        window.__crtAudioEnergy = 0;
    };

    const ensureYouTubeApi = () => {
        if (window.YT?.Player) return Promise.resolve(window.YT);
        if (ytApiPromise) return ytApiPromise;
        ytApiPromise = new Promise((resolve, reject) => {
            const prevReady = window.onYouTubeIframeAPIReady;
            window.onYouTubeIframeAPIReady = () => {
                if (typeof prevReady === 'function') prevReady();
                resolve(window.YT);
            };
            const script = document.createElement('script');
            script.src = 'https://www.youtube.com/iframe_api';
            script.async = true;
            script.onerror = () => reject(new Error('YouTube API unavailable'));
            document.head.appendChild(script);
        });
        return ytApiPromise;
    };

    const ensureVintageNoise = vol => {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtx) audioCtx = new AudioCtx();
        if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});

        if (!tapeHumGain) {
            const bufferSize = audioCtx.sampleRate * 2;
            const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
            const data = noiseBuffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i += 1) {
                const crackle = Math.random() > 0.996 ? (Math.random() * 2 - 1) * 0.95 : 0;
                data[i] = (Math.random() * 2 - 1) * 0.32 + crackle;
            }
            tapeNoiseNode = audioCtx.createBufferSource();
            tapeNoiseNode.buffer = noiseBuffer;
            tapeNoiseNode.loop = true;

            const bp = audioCtx.createBiquadFilter();
            bp.type = 'bandpass';
            bp.frequency.value = 1450;
            bp.Q.value = 0.7;

            const humOsc = audioCtx.createOscillator();
            humOsc.type = 'sine';
            humOsc.frequency.value = 60;
            const humGain = audioCtx.createGain();
            humGain.gain.value = 0.12;

            tapeHumGain = audioCtx.createGain();
            tapeHumGain.gain.value = 0;
            tapeNoiseNode.connect(bp);
            bp.connect(tapeHumGain);
            humOsc.connect(humGain);
            humGain.connect(tapeHumGain);
            tapeHumGain.connect(audioCtx.destination);
            tapeNoiseNode.start();
            humOsc.start();
        }
        tapeHumGain.gain.setTargetAtTime(vintageEq ? Math.max(0.015, Math.min(0.055, vol * 0.065)) : 0, audioCtx.currentTime, 0.08);
    };

    const syncAudioFilter = () => {
        if (!audioHp || !audioLp || !audioCtx) return;
        audioHp.frequency.setTargetAtTime(vintageEq ? 320 : 20, audioCtx.currentTime, 0.08);
        audioLp.frequency.setTargetAtTime(vintageEq ? 2400 : 18000, audioCtx.currentTime, 0.08);
        if (tapeHumGain) {
            const vol = currentVolumePct / 100;
            tapeHumGain.gain.setTargetAtTime(isPlaying && vintageEq ? Math.max(0.015, Math.min(0.055, vol * 0.065)) : 0, audioCtx.currentTime, 0.08);
        }
    };

    const startLoFiSynth = volume => {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtx) audioCtx = new AudioCtx();
        if (!synthOscA || !synthOscB || !synthGain) {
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
        if (timecodeEl) timecodeEl.textContent = '00:00 / 00:00';
        if (externalEl && track.externalUrl) externalEl.href = track.externalUrl;

        queueItems.forEach((item, idx) => {
            item.classList.toggle('is-active', idx === currentIndex);
        });
        if (progressEl) progressEl.style.width = '0%';
        simElapsed = 0;
    };

    const startPlayback = async () => {
        stopAudioEngines();
        isPlaying = true;
        deck.classList.add('is-playing');
        deckToggle.classList.add('is-playing');
        if (playBtn) playBtn.textContent = '❚❚';

        const playIndex = currentIndex;
        const track = tracks[playIndex] || {};
        const volPct = currentVolumePct;
        const vol = volPct / 100;

        // 1. Direct full-length HTML5 audio if configured
        if (track.audioUrl) {
            if (!audioEl) {
                audioEl = new Audio();
                audioEl.crossOrigin = 'anonymous';
                audioEl.addEventListener('ended', () => nextTrack());
                audioEl.addEventListener('timeupdate', () => {
                    if (audioEl.duration) {
                        if (progressEl) progressEl.style.width = `${(audioEl.currentTime / audioEl.duration) * 100}%`;
                        if (timecodeEl) timecodeEl.textContent = `${fmtTime(audioEl.currentTime)} / ${fmtTime(audioEl.duration)}`;
                    }
                    const t = performance.now() * 0.008;
                    window.__crtAudioEnergy = isPlaying ? (0.55 + Math.sin(t) * 0.28 + Math.cos(t * 1.7) * 0.17) : 0;
                });
            }
            audioEl.src = track.audioUrl;
            audioEl.volume = vol;
            try {
                if (!audioMediaNode && (window.AudioContext || window.webkitAudioContext)) {
                    const AudioCtx = window.AudioContext || window.webkitAudioContext;
                    if (!audioCtx) audioCtx = new AudioCtx();
                    audioMediaNode = audioCtx.createMediaElementSource(audioEl);
                    audioHp = audioCtx.createBiquadFilter();
                    audioHp.type = 'highpass';
                    audioLp = audioCtx.createBiquadFilter();
                    audioLp.type = 'lowpass';
                    audioMediaNode.connect(audioHp);
                    audioHp.connect(audioLp);
                    audioLp.connect(audioCtx.destination);
                    syncAudioFilter();
                }
                if (audioCtx?.state === 'suspended') audioCtx.resume().catch(() => {});
                ensureVintageNoise(vol);
                await audioEl.play();
                return;
            } catch {
                // Fall through if blocked
            }
        }

        // 2. Full-length YouTube IFrame Player API playback (0:00 -> exact end)
        if (track.youtubeId && ytHost) {
            try {
                ensureVintageNoise(vol);
                const YT = await ensureYouTubeApi();
                if (!isPlaying || currentIndex !== playIndex) return;

                if (!ytPlayer) {
                    const mount = document.createElement('div');
                    mount.id = 'vcr-yt-player';
                    ytHost.appendChild(mount);
                    await new Promise(resolve => {
                        ytPlayer = new YT.Player(mount.id, {
                            width: '1',
                            height: '1',
                            videoId: track.youtubeId,
                            playerVars: { autoplay: 1, controls: 0, playsinline: 1, rel: 0 },
                            events: {
                                onReady: event => {
                                    event.target.setVolume(volPct);
                                    event.target.playVideo();
                                    resolve();
                                },
                                onStateChange: event => {
                                    if (event.data === YT.PlayerState.ENDED && isPlaying) {
                                        nextTrack();
                                    }
                                }
                            }
                        });
                    });
                } else {
                    ytPlayer.setVolume(volPct);
                    ytPlayer.loadVideoById(track.youtubeId);
                }

                tickTimer = window.setInterval(() => {
                    if (!isPlaying || !ytPlayer || typeof ytPlayer.getCurrentTime !== 'function') return;
                    const cur = ytPlayer.getCurrentTime() || 0;
                    const dur = ytPlayer.getDuration() || 0;
                    if (dur > 0) {
                        if (progressEl) progressEl.style.width = `${(cur / dur) * 100}%`;
                        if (timecodeEl) timecodeEl.textContent = `${fmtTime(cur)} / ${fmtTime(dur)}`;
                    }
                    const t = performance.now() * 0.008;
                    window.__crtAudioEnergy = 0.55 + Math.sin(t) * 0.28 + Math.cos(t * 1.7) * 0.17;
                }, 250);
                return;
            } catch {
                // Fall back to lo-fi synth if YouTube API is unreachable (e.g., offline)
            }
        }

        // 3. Offline / fallback Web Audio CRT lo-fi synth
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
            if (timecodeEl) {
                timecodeEl.textContent = `${fmtTime(simElapsed)} / ${fmtTime(SIM_DURATION)}`;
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

    vintageBtn?.addEventListener('click', () => {
        vintageEq = !vintageEq;
        vintageBtn.setAttribute('aria-pressed', String(vintageEq));
        vintageBtn.textContent = vintageEq ? 'EQ: CRT' : 'EQ: HI-FI';
        syncAudioFilter();
        if (isPlaying) {
            ensureVintageNoise(currentVolumePct / 100);
        } else if (tapeHumGain && audioCtx) {
            tapeHumGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.08);
        }
    });

    if (volOsdEl) {
        let volDragging = false;
        const applyVolFromPointer = clientX => {
            const bars = volOsdEl.querySelector('#vcr-vol-bars') || volOsdEl;
            const rect = bars.getBoundingClientRect();
            if (rect.width <= 0) return;
            const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
            setVolumePct(Math.round(ratio * 100));
        };
        volSegs.forEach(seg => {
            seg.addEventListener('click', () => {
                const step = Number(seg.dataset.volStep || 6);
                setVolumePct(Math.round((step / volSegs.length) * 100));
            });
        });
        volOsdEl.addEventListener('pointerdown', e => {
            volDragging = true;
            applyVolFromPointer(e.clientX);
        });
        window.addEventListener('pointermove', e => {
            if (volDragging) applyVolFromPointer(e.clientX);
        });
        window.addEventListener('pointerup', () => { volDragging = false; });
        volOsdEl.addEventListener('keydown', e => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                e.preventDefault();
                setVolumePct(currentVolumePct + 8);
            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                e.preventDefault();
                setVolumePct(currentVolumePct - 8);
            }
        });
    }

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
    renderVolumeOsd(currentVolumePct);
    renderTrack();
}
