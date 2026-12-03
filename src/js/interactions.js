import { gsap } from 'gsap';
import { copyText } from './repositories.js';
import { triggerStaticBurst } from './motion.js';

function initFxToggle() {
    const toggle = document.querySelector('.fx-toggle');
    if (!toggle) return;

    const label = toggle.querySelector('.fx-toggle-label');
    const labelOn = toggle.dataset.labelOn || '';
    const labelOff = toggle.dataset.labelOff || '';

    const applyFx = (enabled, persist = false) => {
        document.documentElement.dataset.fx = enabled ? 'on' : 'off';
        toggle.setAttribute('aria-pressed', String(enabled));
        if (label) label.textContent = enabled ? labelOn : labelOff;
        if (persist) {
            try {
                window.localStorage.setItem('dasmeds-fx', enabled ? 'on' : 'off');
            } catch {
                // Ignore storage restrictions
            }
        }
    };

    applyFx(document.documentElement.dataset.fx !== 'off', false);
    toggle.addEventListener('click', () => {
        applyFx(document.documentElement.dataset.fx === 'off', true);
    });
}

function initLeakParallax() {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (reducedMotion || !finePointer) return;

    window.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse') return;
        const leakX = ((event.clientX / window.innerWidth - 0.5) * 4).toFixed(2);
        const leakY = ((event.clientY / window.innerHeight - 0.5) * 6).toFixed(2);
        document.documentElement.style.setProperty('--leak-x', `${leakX}%`);
        document.documentElement.style.setProperty('--leak-y', `${leakY}%`);
    }, { passive: true });
}

function initTvHardware() {
    const rotaryKnob = document.querySelector('#tv-rotary-knob');
    const degaussBtn = document.querySelector('#tv-degauss-btn');
    const powerBtn = document.querySelector('#tv-power-btn');
    const powerScreen = document.querySelector('#tv-power-screen');
    const powerWake = document.querySelector('#tv-power-wake');
    const channelIds = ['home', 'github-projects', 'about', 'experience', 'posters', 'certifications', 'contact'];

    const tuneToIndex = idx => {
        const targetId = channelIds[(idx + channelIds.length) % channelIds.length];
        const section = document.getElementById(targetId);
        if (!section) return;
        triggerStaticBurst(180);
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const triggerDegauss = () => {
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reducedMotion) return;
        triggerStaticBurst(260);
        document.body.classList.remove('is-degaussing');
        void document.body.offsetWidth;
        document.body.classList.add('is-degaussing');
        window.setTimeout(() => document.body.classList.remove('is-degaussing'), 640);
    };

    const triggerRemoteAnimation = isWaking => {
        const remote = document.querySelector('#tv-remote-overlay');
        if (!remote) return;
        remote.classList.remove('is-triggering', 'is-waking');
        void remote.offsetWidth;
        if (isWaking) remote.classList.add('is-waking');
        remote.classList.add('is-triggering');
        window.setTimeout(() => {
            remote.classList.remove('is-triggering', 'is-waking');
        }, 950);
    };

    const togglePower = forceOff => {
        if (!powerScreen || !powerBtn) return;
        const nextOff = typeof forceOff === 'boolean' ? forceOff : !powerScreen.classList.contains('is-off');
        triggerRemoteAnimation(!nextOff);
        window.dispatchEvent(new CustomEvent('portfolio:tv-power', { detail: { off: nextOff } }));

        const applyScreenState = () => {
            powerScreen.classList.toggle('is-off', nextOff);
            powerScreen.setAttribute('aria-hidden', String(!nextOff));
            powerBtn.setAttribute('aria-pressed', String(!nextOff));
            if (!nextOff) {
                triggerStaticBurst(260);
            }
        };

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reducedMotion) {
            applyScreenState();
        } else {
            window.setTimeout(applyScreenState, 320);
        }
    };

    rotaryKnob?.addEventListener('click', () => {
        const activeLink = document.querySelector('.nav-link.is-active[data-channel-index]');
        const currentIdx = Number(activeLink?.dataset.channelIndex || 0);
        tuneToIndex(currentIdx + 1);
    });

    degaussBtn?.addEventListener('click', triggerDegauss);
    powerBtn?.addEventListener('click', () => togglePower());
    powerWake?.addEventListener('click', () => togglePower(false));

    const bwBtn = document.querySelector('#tv-bw-btn');
    bwBtn?.addEventListener('click', () => {
        const nextBw = document.documentElement.dataset.bw !== 'on';
        document.documentElement.dataset.bw = nextBw ? 'on' : 'off';
        bwBtn.setAttribute('aria-checked', String(nextBw));
        const span = bwBtn.querySelector('span');
        if (span) span.textContent = nextBw ? 'B&W: ON' : 'B&W: OFF';
        triggerStaticBurst(120);
    });

    const tcEl = document.querySelector('#scroll-status-timecode');
    if (tcEl) {
        let elapsed = 0;
        const pad2 = n => String(Math.floor(n)).padStart(2, '0');
        window.setInterval(() => {
            elapsed += 1;
            const h = pad2(elapsed / 3600);
            const m = pad2((elapsed % 3600) / 60);
            const s = pad2(elapsed % 60);
            tcEl.textContent = `${h}:${m}:${s} · SRC:PC`;
        }, 1000);
    }

    document.addEventListener('keydown', event => {
        const target = event.target instanceof Element ? event.target : null;
        if (target?.closest('input, textarea, select, [contenteditable]')) return;
        if (event.metaKey || event.ctrlKey || event.altKey) return;

        if (event.key >= '1' && event.key <= '7') {
            tuneToIndex(Number(event.key) - 1);
            return;
        }
        const key = event.key.toLowerCase();
        if (key === 'd') {
            triggerDegauss();
        } else if (key === 'p') {
            togglePower();
        } else if (key === 'm') {
            document.querySelector('#cassette-widget')?.click();
        }
    });
}

function initLightbox() {
    const modal = document.querySelector('#poster-modal');
    if (!modal) return;

    const lbMeta = window.portfolioData?.sections?.lightbox || {};
    const dialog = modal.querySelector('.modal-dialog');
    const modalImg = modal.querySelector('#modal-img');
    const modalTitle = modal.querySelector('#modal-title');
    const modalDesc = modal.querySelector('#modal-desc');
    const modalSerial = modal.querySelector('#modal-serial');
    const specLabelOne = modal.querySelector('#modal-spec-label-one');
    const specValueOne = modal.querySelector('#modal-spec-value-one');
    const specLabelTwo = modal.querySelector('#modal-spec-label-two');
    const specValueTwo = modal.querySelector('#modal-spec-value-two');
    const externalLink = modal.querySelector('#modal-external-link');
    const closeBtn = modal.querySelector('.close-modal');
    const backdrop = modal.querySelector('.modal-backdrop');
    const prevBtn = modal.querySelector('.modal-previous');
    const nextBtn = modal.querySelector('.modal-next');

    const fallbackValue = lbMeta.fallbackValue || '—';

    let items = [];
    let currentIndex = -1;
    let lastFocused = null;

    const openItem = (card, focusClose = false) => {
        const isFeaturedCert = card.classList.contains('cert-featured-card');
        const isLedgerCert = card.classList.contains('cert-card');
        const isCert = isFeaturedCert || isLedgerCert;

        const selector = isFeaturedCert
            ? '.cert-featured-card:not([hidden])'
            : (isLedgerCert ? '.cert-card:not([hidden])' : '.poster-card:not([hidden])');
        items = [...document.querySelectorAll(selector)];
        currentIndex = Math.max(0, items.indexOf(card));

        const imageSrc = card.dataset.image || card.querySelector('img')?.src || '';
        const title = card.dataset.title || '';

        if (modalImg) {
            modalImg.src = imageSrc;
            modalImg.alt = title;
        }
        if (modalTitle) modalTitle.textContent = title;

        if (modalSerial) {
            const prefix = isCert ? (lbMeta.credentialPrefix || '') : (lbMeta.posterPrefix || '');
            modalSerial.textContent = `${prefix} ${String(currentIndex + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`.trim();
        }

        if (modalDesc) {
            modalDesc.textContent = isCert
                ? (card.dataset.description || '')
                : (card.dataset.intent || card.dataset.note || '');
        }

        if (specLabelOne && specValueOne) {
            specLabelOne.textContent = isCert ? (lbMeta.issuerLabel || '') : (lbMeta.toolsLabel || '');
            specValueOne.textContent = isCert
                ? (card.dataset.issuer || fallbackValue)
                : (card.dataset.tools || fallbackValue);
        }

        if (specLabelTwo && specValueTwo) {
            specLabelTwo.textContent = isCert ? (lbMeta.issuedLabel || '') : (lbMeta.categoryLabel || '');
            specValueTwo.textContent = isCert
                ? (card.dataset.date || fallbackValue)
                : (card.dataset.category || fallbackValue);
        }

        if (externalLink) {
            const url = card.dataset.verifyUrl || card.dataset.document || '';
            if (url) {
                externalLink.href = url;
                externalLink.hidden = false;
                const span = externalLink.querySelector('span');
                if (span) {
                    span.textContent = card.dataset.verifyUrl
                        ? (lbMeta.verifyLabel || '')
                        : (lbMeta.pdfLabel || '');
                }
            } else {
                externalLink.hidden = true;
            }
        }

        if (!modal.classList.contains('is-open')) {
            lastFocused = card;
            document.body.style.overflow = 'hidden';
            document.dispatchEvent(new CustomEvent('portfolio:scroll-lock', { detail: { locked: true } }));
            modal.classList.add('is-open');
            modal.setAttribute('aria-hidden', 'false');
        }

        if (focusClose) closeBtn?.focus();
    };

    const closeModal = () => {
        if (!modal.classList.contains('is-open')) return;
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        document.dispatchEvent(new CustomEvent('portfolio:scroll-lock', { detail: { locked: false } }));
        lastFocused?.focus({ preventScroll: true });
    };

    const step = direction => {
        if (!items.length) return;
        const nextIndex = (currentIndex + direction + items.length) % items.length;
        openItem(items[nextIndex], false);
    };

    document.querySelector('#poster-grid')?.addEventListener('click', event => {
        const card = event.target instanceof Element ? event.target.closest('.poster-card') : null;
        if (card) openItem(card, true);
    });

    document.addEventListener('portfolio:open-lightbox', event => {
        if (event.detail?.card) openItem(event.detail.card, true);
    });

    closeBtn?.addEventListener('click', closeModal);
    backdrop?.addEventListener('click', closeModal);
    prevBtn?.addEventListener('click', () => step(-1));
    nextBtn?.addEventListener('click', () => step(1));

    document.addEventListener('keydown', event => {
        if (!modal.classList.contains('is-open')) return;
        if (event.key === 'Escape') {
            event.preventDefault();
            closeModal();
        } else if (event.key === 'ArrowLeft') {
            event.preventDefault();
            step(-1);
        } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            step(1);
        } else if (event.key === 'Tab' && dialog) {
            const focusables = [...dialog.querySelectorAll('button:not([hidden]):not(:disabled), a[href]:not([hidden])')];
            if (!focusables.length) return;
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });
}

function initMobileDrawer() {
    const toggle = document.querySelector('.menu-toggle');
    const drawer = document.querySelector('#mobile-drawer');
    if (!toggle || !drawer) return;

    const openLabel = toggle.dataset.openLabel || '';
    const closeLabel = toggle.dataset.closeLabel || '';

    const setOpen = open => {
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? closeLabel : openLabel);
        drawer.classList.toggle('is-open', open);
        drawer.setAttribute('aria-hidden', String(!open));
        document.dispatchEvent(new CustomEvent('portfolio:scroll-lock', { detail: { locked: open } }));
    };

    toggle.addEventListener('click', () => {
        setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    drawer.addEventListener('click', event => {
        if (event.target instanceof Element && event.target.closest('a')) {
            setOpen(false);
        }
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && drawer.classList.contains('is-open')) {
            setOpen(false);
            toggle.focus();
        }
    });
}

function initMagneticButtons() {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (reducedMotion || !finePointer) return;

    document.querySelectorAll('[data-magnetic]').forEach(btn => {
        btn.addEventListener('pointermove', event => {
            if (event.pointerType !== 'mouse') return;
            const rect = btn.getBoundingClientRect();
            const dx = ((event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)) * 3.5;
            const dy = ((event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)) * 3.5;
            btn.style.setProperty('--mag-x', `${Math.max(-4, Math.min(4, dx)).toFixed(2)}px`);
            btn.style.setProperty('--mag-y', `${Math.max(-4, Math.min(4, dy)).toFixed(2)}px`);
        }, { passive: true });

        btn.addEventListener('pointerleave', () => {
            btn.style.setProperty('--mag-x', '0px');
            btn.style.setProperty('--mag-y', '0px');
        });
    });
}

function initContact() {
    const copyEmailBtn = document.querySelector('#copy-email-btn');
    copyEmailBtn?.addEventListener('click', async () => {
        const email = copyEmailBtn.dataset.copyText;
        const label = copyEmailBtn.querySelector('span');
        if (!email || !label) return;
        const defaultLabel = copyEmailBtn.dataset.labelDefault || label.textContent;
        const copiedLabel = copyEmailBtn.dataset.labelCopied || defaultLabel;
        const failedLabel = copyEmailBtn.dataset.labelFailed || defaultLabel;

        try {
            await copyText(email);
            label.textContent = copiedLabel;
        } catch {
            label.textContent = failedLabel;
        }
        window.setTimeout(() => { label.textContent = defaultLabel; }, 1600);
    });

    const form = document.querySelector('#contact-form');
    const feedback = document.querySelector('#contact-feedback');
    const submitBtn = document.querySelector('#contact-submit');
    const waveformBars = [...document.querySelectorAll('#tx-waveform .tx-waveform-bars i')];
    if (!form || !feedback || !submitBtn) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (waveformBars.length && !reducedMotion) {
        form.addEventListener('input', event => {
            const target = event.target;
            if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)) return;
            const value = target.value;
            waveformBars.forEach((bar, index) => {
                const sample = value.charCodeAt((index * 7) % Math.max(value.length, 1)) || 0;
                const scale = value.length ? 0.22 + ((sample + index * 19) % 78) / 100 : 0.22;
                gsap.to(bar, {
                    scaleY: scale,
                    opacity: value.length ? 0.45 + scale * 0.55 : 0.4,
                    duration: 0.16,
                    overwrite: true
                });
            });
        });
    }

    const validationError = form.dataset.validationError || '';
    const sendingLabel = form.dataset.sendingLabel || '';
    const successFallback = form.dataset.successFallback || '';
    const errorFallback = form.dataset.errorFallback || '';

    const setFeedback = (message, isError = false) => {
        feedback.textContent = message;
        feedback.classList.toggle('is-error', isError);
    };

    form.addEventListener('submit', async event => {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(form));
        const name = String(data.name || '').trim();
        const email = String(data.email || '').trim();
        const message = String(data.message || '').trim();

        if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) {
            setFeedback(validationError, true);
            return;
        }

        submitBtn.disabled = true;
        const btnLabel = submitBtn.querySelector('span');
        const originalText = btnLabel?.textContent || '';
        if (btnLabel && sendingLabel) btnLabel.textContent = sendingLabel;
        setFeedback('');

        try {
            const response = await fetch(form.action, {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name, email, message })
            });
            const result = await response.json();
            if (!response.ok) {
                throw new Error(result.error || errorFallback);
            }
            setFeedback(result.message || successFallback);
            form.reset();
        } catch (error) {
            setFeedback(error.message || errorFallback, true);
        } finally {
            submitBtn.disabled = false;
            if (btnLabel) btnLabel.textContent = originalText;
        }
    });
}

function initClocks() {
    const manilaClock = document.querySelector('#manila-clock');
    if (!manilaClock) return;

    const tz = window.portfolioData?.site?.timezone || 'Asia/Manila';
    const localFmt = new Intl.DateTimeFormat('en-GB', {
        timeZone: tz,
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    });

    const tick = () => {
        const now = new Date();
        manilaClock.dateTime = now.toISOString();
        manilaClock.textContent = localFmt.format(now);
    };

    tick();
    window.setInterval(tick, 15000);
}

export function initInteractions() {
    document.addEventListener('click', event => {
        const target = event.target instanceof Element ? event.target : null;
        if (target?.closest('.pill, .nav-link')) {
            triggerStaticBurst(130);
        }
    });
    initFxToggle();
    initLeakParallax();
    initTvHardware();
    initLightbox();
    initMobileDrawer();
    initMagneticButtons();
    initContact();
    initClocks();
}
