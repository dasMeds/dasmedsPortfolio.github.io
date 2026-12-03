const THEME_STORAGE_KEY = 'dasmeds-theme';

export function initTheme() {
    const toggle = document.querySelector('.theme-toggle');
    if (!toggle) return;

    const label = toggle.querySelector('.theme-toggle-label');
    const lightText = toggle.dataset.labelLight || '';
    const darkText = toggle.dataset.labelDark || '';
    const ariaToLight = toggle.dataset.ariaLight || '';
    const ariaToDark = toggle.dataset.ariaDark || '';

    const applyTheme = (theme, persist = false) => {
        const isLight = theme === 'light';
        const resolved = isLight ? 'light' : 'dark';
        document.documentElement.dataset.theme = resolved;
        document.documentElement.style.colorScheme = resolved;
        toggle.setAttribute('aria-pressed', String(isLight));
        toggle.setAttribute('aria-label', isLight ? ariaToDark : ariaToLight);
        if (label) label.textContent = isLight ? darkText : lightText;

        if (persist) {
            try {
                window.localStorage.setItem(THEME_STORAGE_KEY, resolved);
            } catch {
                // Storage unavailable in private mode; continue in-memory
            }
        }

        window.dispatchEvent(new CustomEvent('portfolio:theme-change', {
            detail: { theme: resolved }
        }));
    };

    const initial = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
    applyTheme(initial, false);

    toggle.addEventListener('click', () => {
        const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
        applyTheme(next, true);
    });
}
