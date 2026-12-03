import { triggerStaticBurst } from './motion.js';

export function initVideoTimeline() {
    const videoSuite = document.querySelector('.video-suite');
    const player = document.querySelector('#timeline-player');
    const clips = [...document.querySelectorAll('.timeline-clip')];
    const title = document.querySelector('#timeline-title');
    const status = document.querySelector('.editor-status');
    const timecode = document.querySelector('.editor-timecode');
    const track = document.querySelector('#timeline-track');
    const playhead = document.querySelector('#timeline-playhead');
    const videoStage = document.querySelector('.video-stage');
    const playToggle = document.querySelector('#player-play-toggle');
    const muteToggle = document.querySelector('#player-mute-toggle');
    const fullscreenToggle = document.querySelector('#player-fullscreen-toggle');
    const tapToPlay = document.querySelector('#video-tap-to-play');
    const durationLabel = document.querySelector('#video-duration');
    const softwareLabel = document.querySelector('.video-software');

    if (!videoSuite || !player || !clips.length || !title) return;

    const labelPlay = videoSuite.dataset.labelPlay || '';
    const labelPause = videoSuite.dataset.labelPause || '';
    const labelMuted = videoSuite.dataset.labelMuted || '';
    const labelUnmuted = videoSuite.dataset.labelUnmuted || '';
    const labelReady = videoSuite.dataset.labelReady || '';
    const labelFeatured = videoSuite.dataset.labelFeatured || '';
    const labelClip = videoSuite.dataset.labelClip || '';
    const labelUnavailable = videoSuite.dataset.labelUnavailable || '';

    let activeIndex = Math.max(0, clips.findIndex(clip => clip.classList.contains('is-active')));
    let activePointerId = null;

    const formatTime = seconds => {
        const total = Math.max(0, Math.floor(seconds || 0));
        const mins = String(Math.floor(total / 60)).padStart(2, '0');
        const secs = String(total % 60).padStart(2, '0');
        return `${mins}:${secs}`;
    };

    const updateProgress = () => {
        if (!playhead || !track || !Number.isFinite(player.duration) || player.duration <= 0) return;
        const pct = Math.max(0, Math.min(100, (player.currentTime / player.duration) * 100));
        playhead.style.width = `${pct.toFixed(2)}%`;
        track.setAttribute('aria-valuenow', String(Math.round(pct)));
    };

    const seekAt = clientX => {
        if (!track || !Number.isFinite(player.duration) || player.duration <= 0) return;
        const rect = track.getBoundingClientRect();
        if (rect.width <= 0) return;
        const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        player.currentTime = ratio * player.duration;
        updateProgress();
    };

    const updatePlaybackControls = () => {
        const playing = !player.paused;
        if (playToggle) {
            playToggle.setAttribute('aria-pressed', String(playing));
            const label = playToggle.querySelector('span');
            if (label) label.textContent = playing ? labelPause : labelPlay;
        }
        if (tapToPlay) tapToPlay.hidden = playing;
    };

    const updateMuteControl = () => {
        if (!muteToggle) return;
        muteToggle.setAttribute('aria-pressed', String(player.muted));
        const label = muteToggle.querySelector('span');
        if (label) label.textContent = player.muted ? labelMuted : labelUnmuted;
    };

    const switchClip = (clip, shouldPlay = true) => {
        const index = clips.indexOf(clip);
        if (index < 0) return;

        const src = clip.dataset.src;
        const poster = clip.dataset.poster;
        if (!src || !poster) return;

        const isFeatured = clip.dataset.featured === '1';
        activeIndex = index;

        clips.forEach((btn, idx) => {
            const active = idx === index;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', String(active));
        });

        title.textContent = clip.dataset.title || '';
        player.setAttribute('aria-label', clip.dataset.title || '');
        if (softwareLabel) softwareLabel.textContent = clip.dataset.software || '';
        if (durationLabel) durationLabel.textContent = '--:--';
        if (status) {
            status.textContent = `${String(index + 1).padStart(2, '0')} · ${isFeatured ? labelFeatured : labelClip}`;
        }

        player.poster = poster;
        if (videoStage) {
            triggerStaticBurst(170);
            videoStage.classList.remove('is-switching');
            void videoStage.offsetWidth;
            videoStage.classList.add('is-switching');
            window.setTimeout(() => videoStage.classList.remove('is-switching'), 180);
        }
        if (!player.currentSrc.endsWith(src)) {
            player.pause();
            player.src = src;
            player.load();
            if (playhead) playhead.style.width = '0%';
        }

        if (shouldPlay) {
            player.play()?.catch(() => {
                if (tapToPlay) tapToPlay.hidden = false;
            });
        }
    };

    const stepClip = dir => {
        const nextIndex = (activeIndex + dir + clips.length) % clips.length;
        switchClip(clips[nextIndex], true);
    };

    playToggle?.addEventListener('click', () => {
        if (player.paused) {
            player.play()?.catch(() => {
                if (tapToPlay) tapToPlay.hidden = false;
            });
        } else {
            player.pause();
        }
    });

    tapToPlay?.addEventListener('click', () => playToggle?.click());

    muteToggle?.addEventListener('click', () => {
        player.muted = !player.muted;
        updateMuteControl();
    });

    fullscreenToggle?.addEventListener('click', () => {
        if (document.fullscreenElement) {
            document.exitFullscreen()?.catch(() => {});
        } else {
            videoStage?.requestFullscreen?.().catch(() => {});
        }
    });

    videoSuite.addEventListener('click', event => {
        const target = event.target instanceof Element ? event.target : null;
        const clip = target?.closest('.timeline-clip');
        if (clip) {
            switchClip(clip, true);
            return;
        }
        const stepBtn = target?.closest('[data-clip-step]');
        if (stepBtn) {
            stepClip(Number(stepBtn.dataset.clipStep || 1));
        }
    });

    if (track) {
        track.addEventListener('pointerdown', event => {
            if (!event.isPrimary || event.button !== 0) return;
            activePointerId = event.pointerId;
            track.setPointerCapture(event.pointerId);
            seekAt(event.clientX);
        });
        track.addEventListener('pointermove', event => {
            if (event.pointerId === activePointerId) seekAt(event.clientX);
        });
        const endScrub = event => {
            if (event.pointerId === activePointerId) activePointerId = null;
        };
        track.addEventListener('pointerup', endScrub);
        track.addEventListener('pointercancel', endScrub);
        track.addEventListener('keydown', event => {
            if (!Number.isFinite(player.duration) || player.duration <= 0) return;
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
                event.preventDefault();
                player.currentTime = Math.max(0, Math.min(
                    player.duration,
                    player.currentTime + (event.key === 'ArrowRight' ? 5 : -5)
                ));
            }
        });
    }

    player.addEventListener('play', updatePlaybackControls);
    player.addEventListener('pause', updatePlaybackControls);
    player.addEventListener('volumechange', updateMuteControl);
    player.addEventListener('timeupdate', () => {
        if (timecode) timecode.textContent = formatTime(player.currentTime);
        updateProgress();
    });
    player.addEventListener('loadedmetadata', () => {
        if (durationLabel && Number.isFinite(player.duration)) {
            durationLabel.textContent = formatTime(player.duration);
        }
        updateProgress();
    });
    player.addEventListener('error', () => {
        if (status) status.textContent = labelUnavailable;
    });

    if (status) status.textContent = `${String(activeIndex + 1).padStart(2, '0')} · ${labelReady}`;
    updatePlaybackControls();
    updateMuteControl();
}
