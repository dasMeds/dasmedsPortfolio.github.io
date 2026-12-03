import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { triggerStaticBurst } from './motion.js';

gsap.registerPlugin(ScrollTrigger);

export function initScroll() {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lenis = null;

    if (!reducedMotion) {
        lenis = new Lenis({
            anchors: { offset: -72 },
            syncTouch: false
        });

        lenis.on('scroll', ScrollTrigger.update);
        const tick = time => lenis.raf(time * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);

        document.addEventListener('portfolio:scroll-lock', event => {
            if (event.detail?.locked) lenis.stop();
            else lenis.start();
        });

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) lenis.stop();
            else if (!document.querySelector('.modal.is-open')) lenis.start();
        });

        window.addEventListener('pagehide', () => {
            gsap.ticker.remove(tick);
            lenis.destroy();
        }, { once: true });
    }

    const scrollBlocks = [...document.querySelectorAll('#scroll-status-blocks .scroll-block')];
    if (scrollBlocks.length) {
        const updateScrollBlocks = () => {
            const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
            const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
            const litCount = Math.max(1, Math.min(scrollBlocks.length, Math.ceil(ratio * scrollBlocks.length)));
            scrollBlocks.forEach((block, idx) => {
                block.classList.toggle('is-lit', idx < litCount);
            });
        };
        window.addEventListener('scroll', updateScrollBlocks, { passive: true });
        updateScrollBlocks();
    }

    const navLinks = [...document.querySelectorAll('.nav-link[data-nav-section]')];
    const sections = [...document.querySelectorAll('main section[id]')];
    const hudChannel = document.querySelector('#hud-channel');
    const osdBanner = document.querySelector('#tv-osd-banner');
    const osdChannel = document.querySelector('#tv-osd-ch');
    const knobCap = document.querySelector('#tv-rotary-knob .tv-knob-cap');
    const channelsMap = window.portfolioData?.site?.hud?.channels || {};
    const channelOrder = ['home', 'github-projects', 'about', 'experience', 'posters', 'certifications', 'contact'];
    let osdTimer = 0;

    if (sections.length && 'IntersectionObserver' in window) {
        let activeId = 'home';
        const channelFilters = {
            home: { hue: '0deg', opacity: '0.44' },
            'github-projects': { hue: '18deg', opacity: '0.38' },
            about: { hue: '-14deg', opacity: '0.42' },
            experience: { hue: '34deg', opacity: '0.36' },
            posters: { hue: '-28deg', opacity: '0.48' },
            certifications: { hue: '12deg', opacity: '0.35' },
            contact: { hue: '-8deg', opacity: '0.45' }
        };

        const setActiveChannel = id => {
            if (id === activeId) return;
            activeId = id;

            const filterState = channelFilters[id] || channelFilters.home;
            document.documentElement.style.setProperty('--leak-hue', filterState.hue);
            document.documentElement.style.setProperty('--leak-opacity', filterState.opacity);

            navLinks.forEach(link => {
                link.classList.toggle('is-active', link.dataset.navSection === id);
            });

            const chIdx = Math.max(0, channelOrder.indexOf(id));
            if (knobCap) {
                knobCap.style.transform = `rotate(${chIdx * 45}deg)`;
            }

            const label = channelsMap[id];
            if (label) {
                triggerStaticBurst(110);
                document.body.classList.add('is-channel-switching');
                window.setTimeout(() => document.body.classList.remove('is-channel-switching'), 150);
                if (hudChannel) {
                    hudChannel.textContent = label;
                    hudChannel.classList.add('is-snapping');
                    window.setTimeout(() => hudChannel.classList.remove('is-snapping'), 160);
                }
                if (osdBanner && osdChannel) {
                    osdChannel.textContent = label;
                    osdBanner.classList.add('is-visible');
                    window.clearTimeout(osdTimer);
                    osdTimer = window.setTimeout(() => osdBanner.classList.remove('is-visible'), 1600);
                }
            }

            window.dispatchEvent(new CustomEvent('portfolio:section-change', {
                detail: { id }
            }));
        };

        const observer = new IntersectionObserver(entries => {
            const visible = entries
                .filter(entry => entry.isIntersecting)
                .sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top))[0];

            if (visible?.target.id) {
                setActiveChannel(visible.target.id);
            }
        }, {
            rootMargin: '-35% 0px -55% 0px',
            threshold: 0
        });

        sections.forEach(section => observer.observe(section));
    }

    return lenis;
}
