export function initStatsCounter() {
    const counters = [...document.querySelectorAll('.stat-number[data-count-target]')];
    if (!counters.length) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const formatter = new Intl.NumberFormat();

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            observer.unobserve(entry.target);

            const element = entry.target;
            const target = Number(element.dataset.countTarget);
            if (!Number.isFinite(target)) return;

            if (reducedMotion) {
                element.textContent = formatter.format(target);
                return;
            }

            const startedAt = performance.now();
            const duration = 750;
            const tick = now => {
                const progress = Math.min(1, (now - startedAt) / duration);
                const eased = 1 - (1 - progress) ** 3;
                element.textContent = formatter.format(Math.round(target * eased));
                if (progress < 1) window.requestAnimationFrame(tick);
            };
            window.requestAnimationFrame(tick);
        });
    }, { threshold: 0.25 });

    counters.forEach(counter => observer.observe(counter));
}
