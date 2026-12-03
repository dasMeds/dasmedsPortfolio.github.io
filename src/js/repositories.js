function copyWithFallback(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.append(textarea);
    textarea.select();
    const copied = document.execCommand('copy');
    textarea.remove();
    if (!copied) throw new Error('Clipboard copy unavailable.');
}

export async function copyText(text) {
    if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
    } else {
        copyWithFallback(text);
    }
}

export function initRepositories() {
    const filterBar = document.querySelector('#repo-filters');
    const grid = document.querySelector('#repo-grid');
    const countStatus = document.querySelector('#repo-count-status');
    const cards = [...(grid?.querySelectorAll('.repo-card') ?? [])];

    if (filterBar && cards.length) {
        filterBar.addEventListener('click', event => {
            const button = event.target instanceof Element ? event.target.closest('[data-repo-filter]') : null;
            if (!button) return;

            const filter = button.dataset.repoFilter || 'all';
            filterBar.querySelectorAll('[data-repo-filter]').forEach(btn => {
                const active = btn === button;
                btn.classList.toggle('is-active', active);
                btn.setAttribute('aria-pressed', String(active));
            });

            let visibleCount = 0;
            cards.forEach(card => {
                const techs = (card.dataset.techs || '').split('|').filter(Boolean);
                const matches = filter === 'all' || techs.includes(filter);
                card.hidden = !matches;
                if (matches) visibleCount += 1;
            });

            if (countStatus) {
                countStatus.textContent = `${String(visibleCount).padStart(2, '0')} FEATURED`;
            }
        });
    }

    if (grid) {
        grid.addEventListener('click', async event => {
            const button = event.target instanceof Element ? event.target.closest('.repo-clone') : null;
            if (!button) return;

            const command = button.dataset.copyText;
            const label = button.querySelector('span');
            if (!command || !label) return;

            try {
                await copyText(command);
                label.textContent = 'Copied!';
                window.setTimeout(() => { label.textContent = 'Copy clone'; }, 1800);
            } catch {
                label.textContent = 'Copy failed';
                window.setTimeout(() => { label.textContent = 'Copy clone'; }, 1800);
            }
        });
    }
}
