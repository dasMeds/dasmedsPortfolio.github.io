const formatDate = date => new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    timeZone: 'UTC'
}).format(new Date(`${date}T00:00:00Z`));

export function initCertificateLedger() {
    const certifications = window.portfolioData?.certifications;
    const meta = window.portfolioData?.sections?.certifications || {};
    const section = document.querySelector('#certifications');
    const featuredWrap = section?.querySelector('#cert-featured-wrap');
    const featuredGrid = section?.querySelector('#cert-featured-grid');
    const grid = section?.querySelector('#cert-grid');
    const filtersContainer = section?.querySelector('#cert-filters');
    const searchInput = section?.querySelector('#cert-search');
    const sortButton = section?.querySelector('#cert-sort-toggle');
    const summary = section?.querySelector('#cert-summary');
    const emptyState = section?.querySelector('#cert-empty');
    const disclosureRow = section?.querySelector('#cert-disclosure-row');
    const expandToggle = section?.querySelector('#cert-expand-toggle');
    const preview = section?.querySelector('#cert-preview');
    const previewImg = preview?.querySelector('img');

    if (!Array.isArray(certifications) || !section || !grid || !filtersContainer || !sortButton || !summary) {
        return;
    }

    const initialLimit = Number(meta.initialLimit) || 8;
    const allLabel = meta.filterAllLabel || '';
    const sortNewestLabel = meta.sortNewest || '';
    const sortOldestLabel = meta.sortOldest || '';
    const previewActionLabel = meta.actionPreview || '';
    const verifyActionLabel = meta.actionVerify || '';
    const pdfActionLabel = meta.actionPdf || '';
    const countTemplate = meta.countTemplate || '{shown} / {total}';
    const showAllTemplate = meta.showAllTemplate || '';
    const showLessLabel = meta.showLessLabel || '';

    const tracks = [...new Set(certifications.map(item => item.track).filter(Boolean))];
    const sourceList = certifications.map((item, sourceIndex) => ({ ...item, sourceIndex }));

    let activeTrack = 'all';
    let searchQuery = '';
    let newestFirst = true;
    let expanded = false;

    const assignCardDataset = (el, item) => {
        el.dataset.id = item.id;
        el.dataset.title = item.title;
        el.dataset.image = item.image;
        el.dataset.issuer = item.issuer;
        el.dataset.date = formatDate(item.date);
        el.dataset.track = item.track;
        el.dataset.description = `${item.track} · ${item.issuer} · ${formatDate(item.date)}`;
        if (item.verifyUrl) el.dataset.verifyUrl = item.verifyUrl;
        if (item.document) el.dataset.document = item.document;
    };

    const renderFeatured = () => {
        if (!featuredWrap || !featuredGrid) return;
        const featured = sourceList.filter(item => item.featured);
        if (!featured.length) {
            featuredWrap.hidden = true;
            return;
        }
        const fragment = document.createDocumentFragment();
        featured.forEach(item => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'card cert-featured-card';
            assignCardDataset(btn, item);

            const thumb = document.createElement('img');
            thumb.className = 'cert-featured-thumb';
            thumb.src = item.image;
            thumb.alt = item.title;
            thumb.width = 480;
            thumb.height = 300;
            thumb.loading = 'lazy';
            thumb.decoding = 'async';

            const info = document.createElement('div');
            const title = document.createElement('span');
            title.className = 'cert-featured-title';
            title.textContent = item.title;
            const metaLine = document.createElement('span');
            metaLine.className = 'cert-featured-meta';
            metaLine.textContent = `${item.track} · ${formatDate(item.date)}`;
            info.append(title, metaLine);

            btn.append(thumb, info);
            fragment.append(btn);
        });
        featuredGrid.replaceChildren(fragment);
        featuredWrap.hidden = false;
    };

    const getFiltered = () => {
        const query = searchQuery.trim().toLowerCase();
        return sourceList
            .filter(item => {
                if (activeTrack !== 'all' && item.track !== activeTrack) return false;
                if (!query) return true;
                return `${item.title} ${item.issuer} ${item.track} ${item.id}`.toLowerCase().includes(query);
            })
            .sort((a, b) => {
                const cmp = String(a.date).localeCompare(String(b.date));
                if (cmp === 0) return a.sourceIndex - b.sourceIndex;
                return (newestFirst ? -1 : 1) * cmp;
            });
    };

    const renderFilters = () => {
        const createPill = (label, value, count) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `pill${value === activeTrack ? ' is-active' : ''}`;
            btn.dataset.certFilter = value;
            btn.setAttribute('aria-pressed', String(value === activeTrack));

            const text = document.createElement('span');
            text.textContent = label;
            const badge = document.createElement('span');
            badge.className = 'pill-count';
            badge.textContent = String(count).padStart(2, '0');
            btn.append(text, badge);
            return btn;
        };

        filtersContainer.replaceChildren(
            createPill(allLabel, 'all', certifications.length),
            ...tracks.map(track => createPill(
                track,
                track,
                certifications.filter(item => item.track === track).length
            ))
        );
    };

    const renderLedger = () => {
        const items = getFiltered();
        const isFiltered = activeTrack !== 'all' || searchQuery.trim() !== '';
        const shouldCollapse = !isFiltered && !expanded && items.length > initialLimit;
        const fragment = document.createDocumentFragment();

        items.forEach((item, index) => {
            const row = document.createElement('article');
            row.className = 'cert-card';
            assignCardDataset(row, item);
            if (shouldCollapse && index >= initialLimit) {
                row.hidden = true;
            }

            const date = document.createElement('time');
            date.className = 'cert-date';
            date.dateTime = item.date;
            date.textContent = formatDate(item.date);

            const title = document.createElement('h4');
            title.className = 'cert-title';
            title.title = item.title;
            title.textContent = item.title;

            const issuer = document.createElement('p');
            issuer.className = 'cert-issuer';
            issuer.textContent = item.issuer;

            const track = document.createElement('span');
            track.className = 'cert-track';
            track.textContent = item.track;

            const actions = document.createElement('div');
            actions.className = 'cert-actions';

            const previewBtn = document.createElement('button');
            previewBtn.type = 'button';
            previewBtn.className = 'cert-action-btn';
            previewBtn.dataset.certOpen = '1';
            previewBtn.textContent = previewActionLabel;
            actions.append(previewBtn);

            if (item.verifyUrl) {
                const verify = document.createElement('a');
                verify.className = 'cert-action-link is-verified';
                verify.href = item.verifyUrl;
                verify.target = '_blank';
                verify.rel = 'noopener noreferrer';
                verify.textContent = verifyActionLabel;
                actions.append(verify);
            }

            if (item.document) {
                const pdf = document.createElement('a');
                pdf.className = 'cert-action-link';
                pdf.href = item.document;
                pdf.download = '';
                pdf.textContent = pdfActionLabel;
                actions.append(pdf);
            }

            row.append(date, title, issuer, track, actions);
            fragment.append(row);
        });

        grid.replaceChildren(fragment);
        if (emptyState) emptyState.hidden = items.length > 0;

        summary.textContent = countTemplate
            .replace('{shown}', String(items.length).padStart(2, '0'))
            .replace('{total}', String(certifications.length).padStart(2, '0'));

        if (disclosureRow && expandToggle) {
            const canToggle = !isFiltered && items.length > initialLimit;
            disclosureRow.hidden = !canToggle;
            expandToggle.setAttribute('aria-expanded', String(expanded));
            const labelSpan = expandToggle.querySelector('span');
            if (labelSpan) {
                labelSpan.textContent = expanded
                    ? showLessLabel
                    : showAllTemplate.replace('{total}', String(items.length));
            }
        }
    };

    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const movePreview = (x, y) => {
        if (!preview) return;
        const w = preview.offsetWidth || 260;
        const h = preview.offsetHeight || 195;
        const clampedX = Math.max(12, Math.min(window.innerWidth - w - 12, x + 20));
        const clampedY = Math.max(12, Math.min(window.innerHeight - h - 12, y + 16));
        preview.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0)`;
    };

    const hidePreview = () => {
        if (!preview) return;
        preview.classList.remove('is-visible');
        preview.setAttribute('aria-hidden', 'true');
    };

    filtersContainer.addEventListener('click', event => {
        const button = event.target instanceof Element ? event.target.closest('[data-cert-filter]') : null;
        if (!button) return;
        const next = button.dataset.certFilter || 'all';
        if (next === activeTrack) return;
        activeTrack = next;
        renderFilters();
        renderLedger();
    });

    searchInput?.addEventListener('input', () => {
        searchQuery = searchInput.value;
        renderLedger();
    });

    sortButton.addEventListener('click', () => {
        newestFirst = !newestFirst;
        sortButton.setAttribute('aria-pressed', String(newestFirst));
        sortButton.textContent = newestFirst ? sortNewestLabel : sortOldestLabel;
        renderLedger();
    });

    expandToggle?.addEventListener('click', () => {
        expanded = !expanded;
        renderLedger();
    });

    featuredGrid?.addEventListener('click', event => {
        const card = event.target instanceof Element ? event.target.closest('.cert-featured-card') : null;
        if (card) {
            document.dispatchEvent(new CustomEvent('portfolio:open-lightbox', { detail: { card } }));
        }
    });

    grid.addEventListener('click', event => {
        const target = event.target instanceof Element ? event.target : null;
        if (target?.closest('a')) return;
        const card = target?.closest('.cert-card');
        if (!card) return;
        document.dispatchEvent(new CustomEvent('portfolio:open-lightbox', { detail: { card } }));
    });

    if (finePointer && preview && previewImg) {
        grid.addEventListener('pointerover', event => {
            const card = event.target instanceof Element ? event.target.closest('.cert-card') : null;
            if (!card?.dataset.image) return;
            if (previewImg.getAttribute('src') !== card.dataset.image) {
                previewImg.src = card.dataset.image;
            }
            preview.classList.add('is-visible');
            preview.setAttribute('aria-hidden', 'false');
            movePreview(event.clientX, event.clientY);
        });

        grid.addEventListener('pointermove', event => {
            if (!preview.classList.contains('is-visible')) return;
            movePreview(event.clientX, event.clientY);
        }, { passive: true });

        grid.addEventListener('pointerleave', hidePreview);
    }

    renderFeatured();
    renderFilters();
    renderLedger();
}
