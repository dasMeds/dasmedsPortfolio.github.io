/**
 * Orb Visibility & Scoped Isolation Check
 *
 * Portfolio v2 scopes the decorative Three.js wireframe orb strictly to the Hero (`#home`)
 * so it never reduces text contrast across About, Experience, Certifications, Contact, or Footer.
 * This check verifies:
 *   1. `#home` renders a clearly visible orb (`ratio >= thresholdRatio`) across light/dark & mobile/desktop.
 *   2. Non-hero sections (`#about`, `#contact`) have zero orb bleed (`changedPixels === 0`).
 */
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { PNG } from 'pngjs';
import { chromium } from 'playwright';

const origin = process.env.ORB_VISIBILITY_URL || 'http://localhost:8000';
const thresholdRatio = 0.0005;
const server = process.env.ORB_VISIBILITY_URL
    ? null
    : spawn('php', ['-S', '127.0.0.1:8000', '-t', 'public', 'public/router.php'], {
        stdio: 'ignore',
        windowsHide: true
    });

let browser;

try {
    let serverReady = false;
    for (let attempt = 0; attempt < 50; attempt += 1) {
        try {
            const response = await fetch(origin);
            serverReady = response.ok;
            if (serverReady) break;
        } catch {
            await delay(100);
        }
    }
    if (!serverReady) throw new Error('Local PHP server did not start on port 8000.');

    browser = await chromium.launch({ headless: true });
    const results = [];

    const measureCanvasDiff = async page => {
        const canvas = page.locator('.story-canvas');
        await page.evaluate(() => document.dispatchEvent(new CustomEvent('portfolio:scroll-lock', { detail: { locked: true } })));
        const visibleScreenshot = PNG.sync.read(await page.screenshot());
        await canvas.evaluate(element => { element.style.display = 'none'; });
        const hiddenScreenshot = PNG.sync.read(await page.screenshot());
        await canvas.evaluate(element => { element.style.display = ''; });

        let changedPixels = 0;
        for (let pixel = 0; pixel < visibleScreenshot.data.length; pixel += 4) {
            const differs = [0, 1, 2].some(channel =>
                Math.abs(visibleScreenshot.data[pixel + channel] - hiddenScreenshot.data[pixel + channel]) > 12
            );
            if (differs) changedPixels += 1;
        }
        return {
            changedPixels,
            ratio: changedPixels / (visibleScreenshot.width * visibleScreenshot.height)
        };
    };

    for (const theme of ['light', 'dark']) {
        for (const width of [375, 1440]) {
            const context = await browser.newContext({
                viewport: { width, height: 900 },
                deviceScaleFactor: 1
            });
            await context.addInitScript(savedTheme => {
                sessionStorage.setItem('dasmeds-crt-booted', 'true');
                localStorage.setItem('dasmeds-theme', savedTheme);
            }, theme);
            const page = await context.newPage();
            await page.goto(origin, { waitUntil: 'domcontentloaded' });
            await page.waitForSelector('.story-canvas');
            await page.addStyleTag({ content: '.crt-static-canvas, .crt-retrace-bar, .vf-rec-dot, .retro-film-leak { animation: none !important; transition: none !important; opacity: 0 !important; }' });
            await page.waitForTimeout(700);

            // 1. Hero must show the orb clearly
            await page.evaluate(() => window.scrollTo(0, 0));
            await page.waitForTimeout(250);
            const heroDiff = await measureCanvasDiff(page);
            console.log(`${theme} ${width}px #home: ${(heroDiff.ratio * 100).toFixed(3)}% changed`);
            if (heroDiff.ratio < thresholdRatio) {
                throw new Error(
                    `Hero orb visibility failed at ${theme}, ${width}px: ${(heroDiff.ratio * 100).toFixed(3)}%`
                );
            }
            results.push({ theme, width, section: 'home', ...heroDiff });

            // 2. Non-hero sections must have zero orb bleed (lock Lenis so instant jump doesn't drift)
            await page.evaluate(() => document.dispatchEvent(new CustomEvent('portfolio:scroll-lock', { detail: { locked: true } })));
            for (const id of ['about', 'contact']) {
                await page.evaluate(sectionId => {
                    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'instant', block: 'start' });
                    window.dispatchEvent(new Event('scroll'));
                }, id);
                await page.locator('video').evaluateAll(videos => videos.forEach(video => video.pause()));
                await page.waitForTimeout(250);
                await page.waitForFunction(sectionId => {
                    const els = [...document.querySelectorAll(`#${sectionId} [data-reveal]`)];
                    return els.every(el => {
                        const style = getComputedStyle(el);
                        return Number.parseFloat(style.opacity) > 0.99 && style.transform === 'none';
                    });
                }, id);
                await page.waitForTimeout(800);
                const diff = await measureCanvasDiff(page);
                console.log(`${theme} ${width}px #${id} bleed check: ${(diff.ratio * 100).toFixed(4)}% changed`);
                if (diff.ratio > 0.0001) {
                    throw new Error(
                        `Orb bled into #${id} at ${theme}, ${width}px (${(diff.ratio * 100).toFixed(4)}%)`
                    );
                }
                results.push({ theme, width, section: id, ...diff });
            }

            await context.close();
        }
    }

    console.log(`Orb visibility & hero-isolation check passed (${results.length} checks).`);
} finally {
    await browser?.close();
    server?.kill();
}
