import Lenis from 'lenis';

export function initScroll() {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lenis = null;
    let rafId = 0;

    if (!reducedMotion) {
        lenis = new Lenis({
            anchors: { offset: -72 },
            syncTouch: false
        });

        const raf = time => {
            lenis.raf(time);
            rafId = window.requestAnimationFrame(raf);
        };
        rafId = window.requestAnimationFrame(raf);

        document.addEventListener('portfolio:scroll-lock', event => {
            if (event.detail?.locked) lenis.stop();
            else lenis.start();
        });

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) lenis.stop();
            else if (!document.querySelector('.modal.is-open')) lenis.start();
        });

        window.addEventListener('pagehide', () => {
            window.cancelAnimationFrame(rafId);
            lenis.destroy();
        }, { once: true });
    }

    const navLinks = [...document.querySelectorAll('.nav-link[data-nav-section]')];
    const sections = [...document.querySelectorAll('main section[id]')];
    if (navLinks.length && sections.length && 'IntersectionObserver' in window) {
        let activeId = 'home';

        const setActiveLink = id => {
            if (id === activeId) return;
            activeId = id;
            navLinks.forEach(link => {
                link.classList.toggle('is-active', link.dataset.navSection === id);
            });
            window.dispatchEvent(new CustomEvent('portfolio:section-change', {
                detail: { id }
            }));
        };

        const observer = new IntersectionObserver(entries => {
            const visible = entries
                .filter(entry => entry.isIntersecting)
                .sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top))[0];

            if (visible?.target.id) {
                setActiveLink(visible.target.id);
            }
        }, {
            rootMargin: '-35% 0px -55% 0px',
            threshold: 0
        });

        sections.forEach(section => observer.observe(section));
    }

    return lenis;
}
