import * as THREE from 'three';

export function initScene() {
    if (!window.WebGLRenderingContext) return;

    const canvas = document.createElement('canvas');
    canvas.className = 'story-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);

    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch (error) {
        canvas.remove();
        console.warn('Ambient 3D canvas unavailable in this browser.', error);
        return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 40);
    camera.position.z = 9;

    const orb = new THREE.Group();
    scene.add(orb);

    const sculpture = new THREE.Group();
    sculpture.scale.setScalar(1.38);
    orb.add(sculpture);

    const outer = new THREE.Mesh(
        new THREE.IcosahedronGeometry(2.15, 2),
        new THREE.MeshBasicMaterial({
            color: 0xf4f4f6,
            wireframe: true,
            transparent: true,
            opacity: 0.22
        })
    );
    const inner = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.35, 1),
        new THREE.MeshBasicMaterial({
            color: 0xc6f94e,
            wireframe: true,
            transparent: true,
            opacity: 0.16
        })
    );
    inner.rotation.set(0.35, 0.6, 0.2);
    sculpture.add(outer, inner);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targetPointer = new THREE.Vector2();
    const currentPointer = new THREE.Vector2();

    let scrollProgress = 0;
    let targetScale = 1;
    let frameId = 0;
    let running = false;
    let lastTime = performance.now();

    const updateThemeColors = () => {
        const styles = getComputedStyle(document.documentElement);
        const primary = styles.getPropertyValue('--orb-primary').trim() || '#F4F4F6';
        const secondary = styles.getPropertyValue('--orb-secondary').trim() || '#C6F94E';
        const primaryOpacity = Number.parseFloat(styles.getPropertyValue('--orb-primary-opacity')) || 0.22;
        const secondaryOpacity = Number.parseFloat(styles.getPropertyValue('--orb-secondary-opacity')) || 0.16;

        outer.material.color.set(primary);
        outer.material.opacity = primaryOpacity;
        inner.material.color.set(secondary);
        inner.material.opacity = secondaryOpacity;
        if (reducedMotion) renderer.render(scene, camera);
    };

    const resize = () => {
        const width = window.innerWidth;
        const height = window.innerHeight;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height, false);
        camera.aspect = width / Math.max(height, 1);
        camera.updateProjectionMatrix();
        if (reducedMotion) renderer.render(scene, camera);
    };

    const updateScrollPosition = () => {
        const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
        scrollProgress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    };

    const renderFrame = now => {
        frameId = 0;
        if (!running || document.hidden) return;

        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        currentPointer.lerp(targetPointer, 0.04);
        sculpture.rotation.y += dt * 0.14;
        sculpture.rotation.z += dt * 0.08;
        sculpture.rotation.x += (currentPointer.y * 0.14 - sculpture.rotation.x) * 0.03;

        const viewHeight = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        const viewWidth = viewHeight * camera.aspect;
        const targetX = Math.sin(scrollProgress * Math.PI * 2) * viewWidth * 0.14 + currentPointer.x * 0.22;
        const targetY = (0.08 - scrollProgress * 0.28) * viewHeight;

        orb.position.x += (targetX - orb.position.x) * 0.06;
        orb.position.y += (targetY - orb.position.y) * 0.06;

        const nextScale = orb.scale.x + (targetScale - orb.scale.x) * 0.05;
        orb.scale.setScalar(nextScale);

        renderer.render(scene, camera);
        frameId = window.requestAnimationFrame(renderFrame);
    };

    const start = () => {
        if (reducedMotion || document.hidden || running) return;
        running = true;
        lastTime = performance.now();
        frameId = window.requestAnimationFrame(renderFrame);
    };

    const stop = () => {
        running = false;
        window.cancelAnimationFrame(frameId);
        frameId = 0;
    };

    if (!reducedMotion) {
        window.addEventListener('pointermove', event => {
            if (event.pointerType !== 'mouse') return;
            targetPointer.set(
                (event.clientX / window.innerWidth) * 2 - 1,
                1 - (event.clientY / window.innerHeight) * 2
            );
        }, { passive: true });

        window.addEventListener('scroll', updateScrollPosition, { passive: true });
        window.addEventListener('portfolio:section-change', event => {
            const id = event.detail?.id;
            targetScale = id === 'posters' || id === 'videos' ? 1.12 : 1.0;
        });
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
        outer.material.dispose();
        inner.material.dispose();
    }, { once: true });

    resize();
    updateThemeColors();
    updateScrollPosition();
    if (reducedMotion) {
        orb.position.set(0.5, 0.2, 0);
        renderer.render(scene, camera);
    } else {
        start();
    }
}
