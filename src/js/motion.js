export function initMotion() {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const revealTargets = [...document.querySelectorAll('[data-reveal]')];

    if (!reducedMotion && 'IntersectionObserver' in window && revealTargets.length) {
        document.documentElement.classList.add('reveal-ready');

        const observer = new IntersectionObserver(entries => {
            let batchIndex = 0;
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                el.style.setProperty('--reveal-delay', `${Math.min(batchIndex * 55, 220)}ms`);
                el.classList.add('is-revealed');
                observer.unobserve(el);
                batchIndex += 1;
            });
        }, {
            threshold: 0.08,
            rootMargin: '0px 0px -40px 0px'
        });

        revealTargets.forEach(el => observer.observe(el));
    } else {
        revealTargets.forEach(el => el.classList.add('is-revealed'));
    }

    // Scroll-linked progress line for the experience timeline
    const timeline = document.querySelector('#experience-timeline');
    const progressFill = document.querySelector('#timeline-progress-fill');
    if (timeline && progressFill && !reducedMotion) {
        let scheduled = false;
        const updateTimelineProgress = () => {
            scheduled = false;
            const rect = timeline.getBoundingClientRect();
            const viewportCenter = window.innerHeight * 0.55;
            const progress = Math.max(0, Math.min(1, (viewportCenter - rect.top) / Math.max(rect.height, 1)));
            progressFill.style.transform = `scaleY(${progress.toFixed(4)})`;
        };

        window.addEventListener('scroll', () => {
            if (!scheduled) {
                scheduled = true;
                window.requestAnimationFrame(updateTimelineProgress);
            }
        }, { passive: true });
        updateTimelineProgress();
    }
}
