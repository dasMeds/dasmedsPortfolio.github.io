export function initPosterBento() {
    const filterBar = document.querySelector('#poster-filters');
    const grid = document.querySelector('#poster-grid');
    const position = document.querySelector('#poster-position');
    const expandToggle = document.querySelector('#poster-expand-toggle');
    const disclosureRow = document.querySelector('#poster-disclosure-row');
    const cards = [...(grid?.querySelectorAll('.poster-card') ?? [])];
    if (!grid || !cards.length) return;

    const videoCount = document.querySelectorAll('.timeline-clip').length;
    const postersUnit = position?.dataset.postersUnit || '';
    const videosUnit = position?.dataset.videosUnit || '';

    let activeFilter = 'all';
    let expanded = false;

    const syncPosters = () => {
        let matchingCount = 0;
        cards.forEach((card, index) => {
            const matches = activeFilter === 'all' || card.dataset.filterBucket === activeFilter;
            if (!matches) {
                card.hidden = true;
                return;
            }
            matchingCount += 1;
            const hiddenByCollapse = activeFilter === 'all' && !expanded && index >= 4;
            card.hidden = hiddenByCollapse;
        });

        if (disclosureRow) {
            disclosureRow.hidden = activeFilter !== 'all' || cards.length <= 4;
        }
        if (expandToggle) {
            expandToggle.setAttribute('aria-expanded', String(expanded));
            const span = expandToggle.querySelector('span');
            if (span) {
                span.textContent = expanded
                    ? (expandToggle.dataset.hideLabel || '')
                    : (expandToggle.dataset.showLabel || '');
            }
        }
        if (position) {
            position.textContent = `${String(matchingCount).padStart(2, '0')} ${postersUnit} · ${String(videoCount).padStart(2, '0')} ${videosUnit}`;
        }
    };

    filterBar?.addEventListener('click', event => {
        const button = event.target instanceof Element ? event.target.closest('[data-poster-filter]') : null;
        if (!button) return;

        activeFilter = button.dataset.posterFilter || 'all';
        filterBar.querySelectorAll('[data-poster-filter]').forEach(btn => {
            const active = btn === button;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', String(active));
        });
        syncPosters();
    });

    expandToggle?.addEventListener('click', () => {
        expanded = !expanded;
        syncPosters();
    });

    syncPosters();
}
