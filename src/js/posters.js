export function initPosterBento() {
    const filterBar = document.querySelector('#poster-filters');
    const grid = document.querySelector('#poster-grid');
    const position = document.querySelector('#poster-position');
    const cards = [...(grid?.querySelectorAll('.poster-card') ?? [])];
    if (!grid || !cards.length) return;

    const videoCount = document.querySelectorAll('.timeline-clip').length;

    filterBar?.addEventListener('click', event => {
        const button = event.target instanceof Element ? event.target.closest('[data-poster-filter]') : null;
        if (!button) return;

        const category = button.dataset.posterFilter || 'all';
        filterBar.querySelectorAll('[data-poster-filter]').forEach(btn => {
            const active = btn === button;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', String(active));
        });

        let visible = 0;
        cards.forEach(card => {
            const matches = category === 'all' || card.dataset.category === category;
            card.hidden = !matches;
            if (matches) visible += 1;
        });

        if (position) {
            position.textContent = `${String(visible).padStart(2, '0')} POSTERS · ${String(videoCount).padStart(2, '0')} REELS`;
        }
    });
}
