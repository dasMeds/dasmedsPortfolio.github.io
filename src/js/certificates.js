const formatDate = date => new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    timeZone: 'UTC'
}).format(new Date(`${date}T00:00:00Z`));

export function initCertificateLedger() {
    const certifications = window.portfolioData?.certifications;
    const section = document.querySelector('#certifications');
    const grid = section?.querySelector('#cert-grid');
    const filtersContainer = section?.querySelector('#cert-filters');
    const searchInput = section?.querySelector('#cert-search');
    const sortButton = section?.querySelector('#cert-sort-toggle');
    const summary = section?.querySelector('#cert-summary');
    const emptyState = section?.querySelector('#cert-empty');
    const preview = section?.querySelector('#cert-preview');
    const previewImg = preview?.querySelector('img');

    if (!Array.isArray(certifications) || !section || !grid || !filtersContainer || !sortButton || !summary) {
        return;
    }

    const tracks = [...new Set(certifications.map(item => item.track).filter(Boolean))];
    let activeTrack = 'all';
    let searchQuery = '';
    let newestFirst = true;

    const sourceList = certifications.map((item, sourceIndex) => ({ ...item, sourceIndex }));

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
            createPill('All', 'all', certifications.length),
            ...tracks.map(track => createPill(
                track,
                track,
                certifications.filter(item => item.track === track).length
            ))
        );
    };

    const renderCards = () => {
        const items = getFiltered();
        const fragment = document.createDocumentFragment();

        items.forEach(item => {
            const card = document.createElement('article');
            card.className = 'card cert-card';
            card.tabIndex = 0;
            card.setAttribute('role', 'button');
            card.dataset.title = item.title;
            card.dataset.image = item.image;
            card.dataset.issuer = item.issuer;
            card.dataset.date = formatDate(item.date);
            card.dataset.track = item.track;
            card.dataset.description = `${item.track} credential issued by ${item.issuer} on ${formatDate(item.date)}.`;
            if (item.verifyUrl) card.dataset.verifyUrl = item.verifyUrl;
            if (item.document) card.dataset.document = item.document;

            const head = document.createElement('div');
            head.className = 'cert-card-head';
            const track = document.createElement('span');
            track.className = 'cert-track';
            track.textContent = item.track;
            const date = document.createElement('time');
            date.className = 'cert-date';
            date.dateTime = item.date;
            date.textContent = formatDate(item.date);
            head.append(track, date);

            const body = document.createElement('div');
            const title = document.createElement('h3');
            title.className = 'cert-title';
            title.textContent = item.title;
            const issuer = document.createElement('p');
            issuer.className = 'cert-issuer';
            issuer.textContent = item.issuer;
            body.append(title, issuer);

            const foot = document.createElement('div');
            foot.className = 'cert-card-foot';

            if (item.verifyUrl) {
                const badge = document.createElement('a');
                badge.className = 'cert-verified';
                badge.href = item.verifyUrl;
                badge.target = '_blank';
                badge.rel = 'noopener noreferrer';
                badge.textContent = '✓ Verified';
                foot.append(badge);
            } else {
                const status = document.createElement('span');
                status.className = 'mono-meta';
                status.textContent = item.id.toUpperCase();
                foot.append(status);
            }

            if (item.document) {
                const pdf = document.createElement('a');
                pdf.className = 'mono-meta';
                pdf.href = item.document;
                pdf.download = '';
                pdf.textContent = 'PDF ↓';
                foot.append(pdf);
            } else {
                const inspect = document.createElement('span');
                inspect.className = 'mono-meta';
                inspect.textContent = 'Preview →';
                foot.append(inspect);
            }

            card.append(head, body, foot);
            fragment.append(card);
        });

        grid.replaceChildren(fragment);
        if (emptyState) emptyState.hidden = items.length > 0;
        summary.textContent = `${String(items.length).padStart(2, '0')} OF ${String(certifications.length).padStart(2, '0')} CREDENTIALS`;
    };

    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const movePreview = (x, y) => {
        if (!preview) return;
        const w = preview.offsetWidth || 280;
        const h = preview.offsetHeight || 210;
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
        renderCards();
    });

    searchInput?.addEventListener('input', () => {
        searchQuery = searchInput.value;
        renderCards();
    });

    sortButton.addEventListener('click', () => {
        newestFirst = !newestFirst;
        sortButton.setAttribute('aria-pressed', String(newestFirst));
        sortButton.textContent = newestFirst ? 'Newest first' : 'Oldest first';
        renderCards();
    });

    grid.addEventListener('click', event => {
        const target = event.target instanceof Element ? event.target : null;
        if (target?.closest('a')) return;
        const card = target?.closest('.cert-card');
        if (!card) return;
        document.dispatchEvent(new CustomEvent('portfolio:open-lightbox', { detail: { card } }));
    });

    grid.addEventListener('keydown', event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        const card = event.target instanceof Element ? event.target.closest('.cert-card') : null;
        if (!card) return;
        event.preventDefault();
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

    renderFilters();
    renderCards();
}
