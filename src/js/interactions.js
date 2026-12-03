import { copyText } from './repositories.js';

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
    if (!form || !feedback || !submitBtn) return;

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
    initLightbox();
    initMobileDrawer();
    initMagneticButtons();
    initContact();
    initClocks();
}
