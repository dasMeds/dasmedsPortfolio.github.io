import * as THREE from 'three';

export function initPosterBento() {
    const filterBar = document.querySelector('#poster-filters');
    const grid = document.querySelector('#poster-grid');
    const position = document.querySelector('#poster-position');
    const expandToggle = document.querySelector('#poster-expand-toggle');
    const disclosureRow = document.querySelector('#poster-disclosure-row');
    const cards = [...(grid?.querySelectorAll('.poster-card') ?? [])];
    if (!grid || !cards.length) return;

    const vhsStage = document.querySelector('#vhs-stage');
    const vhsCanvas = document.querySelector('#vhs-canvas');
    const vhsPrev = document.querySelector('#vhs-prev');
    const vhsNext = document.querySelector('#vhs-next');
    const vhsOpen = document.querySelector('#vhs-open');
    const captionIdx = document.querySelector('#vhs-caption-idx');
    const captionTitle = document.querySelector('#vhs-caption-title');
    const captionDesc = document.querySelector('#vhs-caption-desc');

    const videoCount = document.querySelectorAll('.timeline-clip').length;
    const postersUnit = position?.dataset.postersUnit || '';
    const videosUnit = position?.dataset.videosUnit || '';

    let activeFilter = 'all';
    let expanded = false;
    let activeTapeIndex = 0;

    const getVisibleCards = () => cards.filter(c => activeFilter === 'all' || c.dataset.filterBucket === activeFilter);

    const updateCaption = card => {
        if (!card) return;
        const idx = String(card.dataset.index || '1').padStart(2, '0');
        const cat = card.dataset.category || '';
        if (captionIdx) captionIdx.textContent = `${idx} · ${cat}`;
        if (captionTitle) captionTitle.textContent = card.dataset.title || '';
        if (captionDesc) captionDesc.textContent = card.dataset.intent || card.dataset.note || card.dataset.tools || '';
        cards.forEach(c => c.classList.toggle('is-vhs-active', c === card));
    };

    const syncPosters = () => {
        let matchingCount = 0;
        cards.forEach((card, index) => {
            const matches = activeFilter === 'all' || card.dataset.filterBucket === activeFilter;
            if (!matches) {
                card.hidden = true;
                return;
            }
            matchingCount += 1;
            const hiddenByCollapse = activeFilter === 'all' && !expanded && index >= 4;
            card.hidden = hiddenByCollapse;
        });

        if (disclosureRow) {
            disclosureRow.hidden = activeFilter !== 'all' || cards.length <= 4;
        }
        if (expandToggle) {
            expandToggle.setAttribute('aria-expanded', String(expanded));
            const span = expandToggle.querySelector('span');
            if (span) {
                span.textContent = expanded
                    ? (expandToggle.dataset.hideLabel || '')
                    : (expandToggle.dataset.showLabel || '');
            }
        }
        if (position) {
            position.textContent = `${String(matchingCount).padStart(2, '0')} ${postersUnit} · ${String(videoCount).padStart(2, '0')} ${videosUnit}`;
        }

        const visible = getVisibleCards();
        if (visible.length) {
            activeTapeIndex = Math.max(0, Math.min(activeTapeIndex, visible.length - 1));
            updateCaption(visible[activeTapeIndex]);
        }
    };

    filterBar?.addEventListener('click', event => {
        const button = event.target instanceof Element ? event.target.closest('[data-poster-filter]') : null;
        if (!button) return;

        activeFilter = button.dataset.posterFilter || 'all';
        activeTapeIndex = 0;
        filterBar.querySelectorAll('[data-poster-filter]').forEach(btn => {
            const active = btn === button;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', String(active));
        });
        syncPosters();
    });

    expandToggle?.addEventListener('click', () => {
        expanded = !expanded;
        syncPosters();
    });

    // arcmarumo.com-style 3D Curved VHS Tape Arc Carousel
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (vhsStage && vhsCanvas && !reducedMotion) {
        let renderer = null;
        try {
            renderer = new THREE.WebGLRenderer({ canvas: vhsCanvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
        } catch {
            renderer = null;
        }

        if (renderer) {
            const scene = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 40);
            camera.position.set(0, 0.25, 7.6);

            const ambient = new THREE.AmbientLight(0xEFEBCE, 1.35);
            const keyLight = new THREE.DirectionalLight(0xD7CE93, 1.2);
            keyLight.position.set(2, 4, 5);
            scene.add(ambient, keyLight);

            const loader = new THREE.TextureLoader();
            const meshes = cards.map(card => {
                const group = new THREE.Group();
                const tex = loader.load(card.dataset.image || '', () => renderer.render(scene, camera));
                tex.colorSpace = THREE.SRGBColorSpace;

                const sleeve = new THREE.Mesh(
                    new THREE.BoxGeometry(1.55, 2.15, 0.22),
                    [
                        new THREE.MeshStandardMaterial({ color: 0x191A1D, roughness: 0.7 }),
                        new THREE.MeshStandardMaterial({ color: 0x191A1D, roughness: 0.7 }),
                        new THREE.MeshStandardMaterial({ color: 0x606040, roughness: 0.6 }),
                        new THREE.MeshStandardMaterial({ color: 0x191A1D, roughness: 0.7 }),
                        new THREE.MeshBasicMaterial({ map: tex }),
                        new THREE.MeshStandardMaterial({ color: 0x191A1D, roughness: 0.7 }),
                    ]
                );
                // Protruding cassette reel cap at top of sleeve
                const cap = new THREE.Mesh(
                    new THREE.BoxGeometry(1.18, 0.22, 0.14),
                    new THREE.MeshStandardMaterial({ color: 0x26282e, roughness: 0.5 })
                );
                cap.position.y = 1.16;
                group.add(sleeve, cap);
                group.userData.card = card;
                scene.add(group);
                return group;
            });

            let scrollPos = 0;
            let targetPos = 0;
            let isDragging = false;
            let dragStartX = 0;
            let dragStartTarget = 0;
            let inView = false;
            let rafId = 0;

            const stepTape = delta => {
                const visible = getVisibleCards();
                if (!visible.length) return;
                activeTapeIndex = (activeTapeIndex + delta + visible.length) % visible.length;
                targetPos = activeTapeIndex;
                updateCaption(visible[activeTapeIndex]);
            };

            vhsPrev?.addEventListener('click', () => stepTape(-1));
            vhsNext?.addEventListener('click', () => stepTape(1));
            vhsOpen?.addEventListener('click', () => {
                const visible = getVisibleCards();
                visible[activeTapeIndex]?.click();
            });

            vhsCanvas.addEventListener('pointerdown', e => {
                isDragging = true;
                dragStartX = e.clientX;
                dragStartTarget = targetPos;
                vhsCanvas.setPointerCapture(e.pointerId);
            });
            vhsCanvas.addEventListener('pointermove', e => {
                if (!isDragging) return;
                const dx = (e.clientX - dragStartX) / 140;
                const visible = getVisibleCards();
                targetPos = Math.max(0, Math.min(Math.max(0, visible.length - 1), dragStartTarget - dx));
            });
            const endDrag = () => {
                if (!isDragging) return;
                isDragging = false;
                const visible = getVisibleCards();
                activeTapeIndex = Math.max(0, Math.min(visible.length - 1, Math.round(targetPos)));
                targetPos = activeTapeIndex;
                updateCaption(visible[activeTapeIndex]);
            };
            vhsCanvas.addEventListener('pointerup', endDrag);
            vhsCanvas.addEventListener('pointercancel', endDrag);

            const resize = () => {
                const rect = vhsStage.getBoundingClientRect();
                const w = Math.max(300, Math.round(rect.width));
                const h = Math.max(260, Math.round(rect.height));
                renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
                renderer.setSize(w, h, false);
                camera.aspect = w / h;
                camera.updateProjectionMatrix();
            };

            const renderArc = () => {
                rafId = 0;
                if (!inView || document.hidden) return;
                scrollPos += (targetPos - scrollPos) * 0.12;

                const visible = getVisibleCards();
                meshes.forEach(group => {
                    const vIdx = visible.indexOf(group.userData.card);
                    if (vIdx < 0) {
                        group.visible = false;
                        return;
                    }
                    group.visible = true;
                    const offset = vIdx - scrollPos;
                    const angle = offset * 0.42;
                    group.position.x = Math.sin(angle) * 4.2;
                    group.position.z = Math.cos(angle) * 2.1 - 1.6 + (Math.abs(offset) < 0.4 ? 0.85 : 0);
                    group.position.y = Math.abs(offset) < 0.4 ? 0.16 : -0.08;
                    group.rotation.y = -angle * 0.85;
                    group.rotation.x = Math.abs(offset) < 0.4 ? -0.05 : 0.04;
                    const cap = group.children[1];
                    if (cap) cap.position.y = Math.abs(offset) < 0.4 ? 1.22 : 1.08;
                });

                renderer.render(scene, camera);
                rafId = window.requestAnimationFrame(renderArc);
            };

            if ('IntersectionObserver' in window) {
                new IntersectionObserver(entries => {
                    inView = Boolean(entries[0]?.isIntersecting);
                    if (inView && !rafId) {
                        resize();
                        rafId = window.requestAnimationFrame(renderArc);
                    }
                }, { threshold: 0.05 }).observe(vhsStage);
            }
            window.addEventListener('resize', resize, { passive: true });
            resize();
        }
    }

    syncPosters();
}
