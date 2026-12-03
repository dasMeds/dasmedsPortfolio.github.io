import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const SCRAMBLE_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#';

export function triggerStaticBurst(duration = 170) {
    const canvas = document.querySelector('#crt-static-canvas');
    if (!canvas || document.documentElement.dataset.fx === 'off') return;
    canvas.classList.add('is-burst');
    window.clearTimeout(Number(canvas.dataset.burstTimer || 0));
    const timer = window.setTimeout(() => {
        canvas.classList.remove('is-burst');
    }, duration);
    canvas.dataset.burstTimer = String(timer);
}

function initTvStaticCanvas() {
    const canvas = document.querySelector('#crt-static-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 240;
    const height = 135;
    canvas.width = width;
    canvas.height = height;

    const imageData = ctx.createImageData(width, height);
    const data = imageData.data;
    let frameId = 0;
    let lastDraw = 0;

    const renderNoise = now => {
        frameId = window.requestAnimationFrame(renderNoise);
        if (document.hidden || document.documentElement.dataset.fx === 'off') return;
        const isBurst = canvas.classList.contains('is-burst');
        const interval = isBurst ? 24 : 95;
        if (now - lastDraw < interval) return;
        lastDraw = now;

        for (let i = 0; i < data.length; i += 4) {
            const v = (Math.random() * 255) | 0;
            data[i] = v;
            data[i + 1] = v;
            data[i + 2] = v;
            data[i + 3] = isBurst ? 210 : 120;
        }
        ctx.putImageData(imageData, 0, 0);
    };

    frameId = window.requestAnimationFrame(renderNoise);
    window.addEventListener('pagehide', () => window.cancelAnimationFrame(frameId), { once: true });
}

function runBootSequence() {
    const boot = document.querySelector('#crt-boot');
    const beam = boot?.querySelector('.crt-boot-beam');
    if (!boot || !beam) return;

    const bootKey = 'dasmeds-crt-booted';
    try {
        if (window.sessionStorage.getItem(bootKey) === 'true') {
            boot.remove();
            return;
        }
        window.sessionStorage.setItem(bootKey, 'true');
    } catch {
        boot.remove();
        return;
    }

    boot.classList.add('is-active');
    triggerStaticBurst(280);
    const tl = gsap.timeline({
        onComplete: () => boot.remove()
    });
    tl.to(beam, { scaleX: 1, duration: 0.24, ease: 'power3.out' })
      .to(beam, { scaleY: 22, autoAlpha: 0, duration: 0.24, ease: 'power2.in' })
      .to(boot, { autoAlpha: 0, duration: 0.18, ease: 'power1.out' }, '-=0.12');
}

function initTextScramble() {
    document.querySelectorAll('[data-scramble]').forEach(el => {
        const original = el.textContent || '';
        if (!original.trim()) return;

        ScrollTrigger.create({
            trigger: el,
            start: 'top 90%',
            once: true,
            onEnter: () => {
                const state = { progress: 0 };
                gsap.to(state, {
                    progress: 1,
                    duration: 0.55,
                    ease: 'none',
                    onUpdate: () => {
                        const settled = Math.floor(state.progress * original.length);
                        let out = original.slice(0, settled);
                        for (let i = settled; i < original.length; i += 1) {
                            const ch = original[i];
                            out += ch === ' ' || ch === '/' || ch === '·'
                                ? ch
                                : SCRAMBLE_GLYPHS[Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)];
                        }
                        el.textContent = out;
                    },
                    onComplete: () => {
                        el.textContent = original;
                    }
                });
            }
        });
    });
}

export function initMotion() {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
        document.querySelector('#crt-boot')?.remove();
        return;
    }

    initTvStaticCanvas();
    runBootSequence();
    initTextScramble();

    const revealTargets = [...document.querySelectorAll('[data-reveal]')];
    if (revealTargets.length) {
        ScrollTrigger.batch(revealTargets, {
            start: 'top 92%',
            once: true,
            onEnter: batch => {
                gsap.fromTo(
                    batch,
                    { y: 18, autoAlpha: 0.15 },
                    {
                        y: 0,
                        autoAlpha: 1,
                        duration: 0.58,
                        stagger: 0.055,
                        ease: 'power3.out',
                        clearProps: 'transform,opacity,visibility'
                    }
                );
            }
        });
    }

    const timeline = document.querySelector('#experience-timeline');
    const progressFill = document.querySelector('#timeline-progress-fill');
    if (timeline && progressFill) {
        gsap.to(progressFill, {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
                trigger: timeline,
                start: 'top 65%',
                end: 'bottom 55%',
                scrub: true
            }
        });
    }

    // xr.noomoagency.com-style Headline Highlight Wipe & Layered Depth Parallax
    document.querySelectorAll('.section-title').forEach(title => {
        gsap.fromTo(
            title,
            { backgroundSize: '0% 3px' },
            {
                backgroundSize: '100% 3px',
                ease: 'none',
                scrollTrigger: {
                    trigger: title,
                    start: 'top 85%',
                    end: 'top 45%',
                    scrub: true
                }
            }
        );
    });

    const portrait = document.querySelector('.vf-portrait');
    if (portrait && window.matchMedia('(min-width: 769px)').matches) {
        gsap.fromTo(
            portrait,
            { y: 18 },
            {
                y: -18,
                ease: 'none',
                scrollTrigger: {
                    trigger: '#about',
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: true
                }
            }
        );
    }
}
