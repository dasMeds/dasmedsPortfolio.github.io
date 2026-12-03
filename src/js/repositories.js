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
    if (!copied) throw new Error('Copy failed');
}

export async function copyText(text) {
    if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
    } else {
        copyWithFallback(text);
    }
}

export function initRepositories() {
    const section = document.querySelector('#github-projects');
    if (!section) return;

    const filterBar = section.querySelector('#repo-filters');
    const countStatus = section.querySelector('#repo-count-status');
    const archiveWrap = section.querySelector('#repo-archive');
    const archiveToggle = section.querySelector('#repo-archive-toggle');

    let archiveExpanded = false;
    let activeFilter = 'all';

    const syncVisibility = () => {
        const featuredCards = [...section.querySelectorAll('.repo-card[data-repo]')];
        const archiveRows = [...section.querySelectorAll('.repo-row[data-repo]')];

        let visibleTotal = 0;
        featuredCards.forEach(card => {
            const matches = activeFilter === 'all' || card.dataset.category === activeFilter;
            card.hidden = !matches;
            if (matches) visibleTotal += 1;
        });

        let visibleArchiveCount = 0;
        archiveRows.forEach((row, index) => {
            const matches = activeFilter === 'all' || row.dataset.category === activeFilter;
            if (!matches) {
                row.hidden = true;
                return;
            }
            visibleArchiveCount += 1;
            visibleTotal += 1;
            const collapsedByDefault = activeFilter === 'all' && !archiveExpanded && index >= 3;
            row.hidden = collapsedByDefault;
        });

        if (archiveWrap) {
            archiveWrap.hidden = visibleArchiveCount === 0;
        }
        if (archiveToggle) {
            const toggleRow = archiveToggle.closest('.disclosure-row');
            if (toggleRow) {
                toggleRow.hidden = activeFilter !== 'all' || archiveRows.length <= 3;
            }
            const label = archiveToggle.querySelector('span');
            if (label) {
                label.textContent = archiveExpanded
                    ? (archiveToggle.dataset.hideLabel || '')
                    : (archiveToggle.dataset.showLabel || '');
            }
            archiveToggle.setAttribute('aria-expanded', String(archiveExpanded));
        }

        if (countStatus) {
            const unit = countStatus.dataset.unit || '';
            countStatus.textContent = `${String(visibleTotal).padStart(2, '0')} ${unit}`.trim();
        }
    };

    filterBar?.addEventListener('click', event => {
        const button = event.target instanceof Element ? event.target.closest('[data-repo-filter]') : null;
        if (!button) return;

        activeFilter = button.dataset.repoFilter || 'all';
        filterBar.querySelectorAll('[data-repo-filter]').forEach(btn => {
            const active = btn === button;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', String(active));
        });
        syncVisibility();
    });

    archiveToggle?.addEventListener('click', () => {
        archiveExpanded = !archiveExpanded;
        syncVisibility();
    });

    section.addEventListener('click', async event => {
        const button = event.target instanceof Element ? event.target.closest('.repo-clone') : null;
        if (!button) return;

        const command = button.dataset.copyText;
        const label = button.querySelector('span');
        if (!command || !label) return;

        const defaultText = button.dataset.labelDefault || label.textContent;
        const copiedText = button.dataset.labelCopied || defaultText;
        const failedText = button.dataset.labelFailed || defaultText;

        try {
            await copyText(command);
            label.textContent = copiedText;
        } catch {
            label.textContent = failedText;
        }
        window.setTimeout(() => { label.textContent = defaultText; }, 1600);
    });

    syncVisibility();
}
