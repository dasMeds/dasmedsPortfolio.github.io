import * as THREE from 'three';

export function initScene() {
    if (!window.WebGLRenderingContext) return;

    const hero = document.querySelector('#home');
    const slot = document.querySelector('#hero-orb-slot') || hero || document.body;

    const canvas = document.createElement('canvas');
    canvas.className = 'story-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    slot.prepend(canvas);

    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
        canvas.remove();
        return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 40);
    camera.position.z = 9;

    const orb = new THREE.Group();
    scene.add(orb);

    const sculpture = new THREE.Group();
    sculpture.scale.setScalar(1.32);
    orb.add(sculpture);

    const outer = new THREE.Mesh(
        new THREE.IcosahedronGeometry(2.1, 2),
        new THREE.MeshBasicMaterial({
            color: 0xf4f4f6,
            wireframe: true,
            transparent: true,
            opacity: 0.24
        })
    );
    const inner = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.3, 1),
        new THREE.MeshBasicMaterial({
            color: 0xc6f94e,
            wireframe: true,
            transparent: true,
            opacity: 0.16
        })
    );
    const reticleRing = new THREE.Mesh(
        new THREE.RingGeometry(2.45, 2.49, 48),
        new THREE.MeshBasicMaterial({
            color: 0xc6f94e,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.22
        })
    );
    reticleRing.rotation.x = Math.PI * 0.35;
    inner.rotation.set(0.35, 0.6, 0.2);

    const dustCount = 72;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i += 1) {
        dustPositions[i * 3] = (Math.random() - 0.5) * 11;
        dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 7;
        dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 4;
    }
    const dustGeometry = new THREE.BufferGeometry();
    dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMaterial = new THREE.PointsMaterial({
        color: 0xc6f94e,
        size: 0.045,
        transparent: true,
        opacity: 0.35
    });
    const dustPoints = new THREE.Points(dustGeometry, dustMaterial);
    scene.add(dustPoints);

    sculpture.add(outer, inner, reticleRing);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targetPointer = new THREE.Vector2();
    const currentPointer = new THREE.Vector2();

    let heroInView = true;
    let frameId = 0;
    let running = false;
    let lastTime = performance.now();
    let smoothedAudioEnergy = 0;

    const positionOrbBase = () => {
        const viewHeight = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        const viewWidth = viewHeight * camera.aspect;
        return {
            x: camera.aspect > 1 ? viewWidth * 0.2 : viewWidth * 0.08,
            y: viewHeight * 0.02
        };
    };

    const updateThemeColors = () => {
        const styles = getComputedStyle(document.documentElement);
        const primary = styles.getPropertyValue('--orb-primary').trim() || '#EFEBCE';
        const secondary = styles.getPropertyValue('--orb-secondary').trim() || '#A3A380';
        const primaryOpacity = Number.parseFloat(styles.getPropertyValue('--orb-primary-opacity')) || 0.24;
        const secondaryOpacity = Number.parseFloat(styles.getPropertyValue('--orb-secondary-opacity')) || 0.16;

        outer.material.color.set(primary);
        outer.material.opacity = primaryOpacity;
        inner.material.color.set(secondary);
        inner.material.opacity = secondaryOpacity;
        reticleRing.material.color.set(secondary);
        dustMaterial.color.set(secondary);
        if (reducedMotion || !running) renderer.render(scene, camera);
    };

    const resize = () => {
        const bounds = slot.getBoundingClientRect();
        const width = Math.max(Math.round(bounds.width || window.innerWidth), 1);
        const height = Math.max(Math.round(bounds.height || window.innerHeight), 1);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        const base = positionOrbBase();
        orb.position.set(base.x, base.y, 0);
        if (reducedMotion || !running) renderer.render(scene, camera);
    };

    const updateHeroScrollFade = () => {
        if (!hero) return;
        const heroHeight = Math.max(hero.offsetHeight, 1);
        const progress = Math.max(0, Math.min(1, window.scrollY / (heroHeight * 0.75)));
        const opacity = Math.max(0, Math.min(1, 1 - window.scrollY / (heroHeight * 0.65)));
        canvas.style.opacity = opacity.toFixed(3);
        camera.position.z = 5.2 - progress * 2.15;
        camera.updateProjectionMatrix();
        orb.scale.setScalar(1 + progress * 0.42);
    };

    const renderFrame = now => {
        frameId = 0;
        if (!running || document.hidden || !heroInView) return;

        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        currentPointer.lerp(targetPointer, 0.04);
        const targetEnergy = Number(window.__crtAudioEnergy || 0);
        smoothedAudioEnergy += (targetEnergy - smoothedAudioEnergy) * 0.055;
        const breathe = Math.sin(now * 0.0032) * 0.025 * smoothedAudioEnergy;
        const spinBoost = 1 + smoothedAudioEnergy * 0.95;
        sculpture.rotation.y += dt * 0.13 * spinBoost;
        sculpture.rotation.z += dt * 0.07 * spinBoost;
        sculpture.rotation.x += (currentPointer.y * 0.12 - sculpture.rotation.x) * 0.03;
        outer.scale.setScalar(1 + smoothedAudioEnergy * 0.045 + breathe);
        inner.scale.setScalar(1 + smoothedAudioEnergy * 0.085 + breathe * 1.4);
        reticleRing.scale.setScalar(1 + smoothedAudioEnergy * 0.055 + breathe);
        reticleRing.rotation.z -= dt * (0.18 + smoothedAudioEnergy * 0.18);
        dustPoints.rotation.y += dt * (0.025 + smoothedAudioEnergy * 0.04);

        const base = positionOrbBase();
        orb.position.x += (base.x + currentPointer.x * 0.18 - orb.position.x) * 0.05;
        orb.position.y += (base.y + currentPointer.y * 0.12 - orb.position.y) * 0.05;

        renderer.render(scene, camera);
        frameId = window.requestAnimationFrame(renderFrame);
    };

    const start = () => {
        if (reducedMotion || document.hidden || !heroInView || running) return;
        running = true;
        lastTime = performance.now();
        frameId = window.requestAnimationFrame(renderFrame);
    };

    const stop = () => {
        running = false;
        window.cancelAnimationFrame(frameId);
        frameId = 0;
    };

    if ('IntersectionObserver' in window && hero) {
        const heroObserver = new IntersectionObserver(entries => {
            heroInView = Boolean(entries[0]?.isIntersecting);
            if (heroInView) start();
            else stop();
        }, { threshold: 0 });
        heroObserver.observe(hero);
    }

    if (!reducedMotion) {
        window.addEventListener('pointermove', event => {
            if (event.pointerType !== 'mouse' || !heroInView) return;
            targetPointer.set(
                (event.clientX / window.innerWidth) * 2 - 1,
                1 - (event.clientY / window.innerHeight) * 2
            );
        }, { passive: true });

        window.addEventListener('scroll', updateHeroScrollFade, { passive: true });
    }

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('portfolio:theme-change', updateThemeColors);
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) stop();
        else if (reducedMotion) renderer.render(scene, camera);
        else start();
    });

    window.addEventListener('pagehide', () => {
        stop();
        renderer.dispose();
        outer.geometry.dispose();
        inner.geometry.dispose();
        reticleRing.geometry.dispose();
        dustGeometry.dispose();
        outer.material.dispose();
        inner.material.dispose();
        reticleRing.material.dispose();
        dustMaterial.dispose();
    }, { once: true });

    resize();
    updateThemeColors();
    updateHeroScrollFade();
    renderer.render(scene, camera);
    if (!reducedMotion) start();
}
