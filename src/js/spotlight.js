export function initSpotlightNav() {
    if (!window.matchMedia('(pointer: fine)').matches) return;

    let frame = 0;
    let activeCard = null;
    let clientX = 0;
    let clientY = 0;

    const applyPosition = () => {
        frame = 0;
        if (!activeCard) return;
        const rect = activeCard.getBoundingClientRect();
        activeCard.style.setProperty('--spot-x', `${clientX - rect.left}px`);
        activeCard.style.setProperty('--spot-y', `${clientY - rect.top}px`);
    };

    document.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse') return;
        const target = event.target instanceof Element ? event.target.closest('.card') : null;
        if (!target) {
            activeCard = null;
            return;
        }
        activeCard = target;
        clientX = event.clientX;
        clientY = event.clientY;
        if (!frame) {
            frame = window.requestAnimationFrame(applyPosition);
        }
    }, { passive: true });
}
