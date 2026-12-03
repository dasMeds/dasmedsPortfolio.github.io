const THEME_STORAGE_KEY = 'dasmeds-theme';

export function initTheme() {
    const toggle = document.querySelector('.theme-toggle');
    if (!toggle) return;

    const label = toggle.querySelector('.theme-toggle-label');

    const applyTheme = (theme, persist = false) => {
        const isLight = theme === 'light';
        const resolved = isLight ? 'light' : 'dark';
        document.documentElement.dataset.theme = resolved;
        document.documentElement.style.colorScheme = resolved;
        toggle.setAttribute('aria-pressed', String(isLight));
        toggle.setAttribute('aria-label', `Switch to ${isLight ? 'dark' : 'light'} theme`);
        if (label) label.textContent = isLight ? 'Dark' : 'Light';

        if (persist) {
            try {
                window.localStorage.setItem(THEME_STORAGE_KEY, resolved);
            } catch (error) {
                console.warn('Theme preference could not be persisted.', error);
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
