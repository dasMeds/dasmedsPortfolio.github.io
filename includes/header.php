<?php
declare(strict_types=1);

require_once __DIR__ . '/helpers.php';
$portfolioData = require __DIR__ . '/../data/portfolio-data.php';
$site = $portfolioData['site'] ?? [];
$accentDark = $site['accent']['dark'] ?? '#C6F94E';
$accentLight = $site['accent']['light'] ?? '#366100';
$cssPath = __DIR__ . '/../public/styles.css';
$cssVersion = is_file($cssPath) ? (string) filemtime($cssPath) : '1';
?>
<!DOCTYPE html>
<html
    lang="en"
    data-theme="dark"
    data-fx="on"
    style="--site-accent-dark: <?= e($accentDark) ?>; --site-accent-light: <?= e($accentLight) ?>;"
>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
    <meta name="description" content="<?= e($site['description'] ?? '') ?>">
    <link rel="icon" type="image/svg+xml" href="/images/favicon.svg">
    <title><?= e($site['title'] ?? '') ?></title>
    <script>
        try {
            const saved = localStorage.getItem('dasmeds-theme');
            document.documentElement.dataset.theme = saved === 'light' ? 'light' : 'dark';
            const savedFx = localStorage.getItem('dasmeds-fx');
            document.documentElement.dataset.fx = savedFx === 'off' ? 'off' : 'on';
        } catch (error) {
            document.documentElement.dataset.theme = 'dark';
            document.documentElement.dataset.fx = 'on';
        }
    </script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&family=VT323&display=swap">
    <link rel="stylesheet" href="/styles.css?v=<?= e($cssVersion) ?>">
    <script>
        window.portfolioData = <?= json_encode(
            $portfolioData,
            JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT
        ) ?>;
    </script>
</head>
<body>
<a class="skip-link" href="#main-content"><?= e($site['skipToContent'] ?? '') ?></a>
<div class="retro-film-leak" aria-hidden="true"></div>
<canvas class="crt-static-canvas" id="crt-static-canvas" aria-hidden="true"></canvas>
<div class="crt-retrace-bar" aria-hidden="true"></div>
<div class="crt-scanlines" aria-hidden="true"></div>
<div class="crt-vignette" aria-hidden="true"></div>
<svg class="crt-tube-mask" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
    <defs>
        <filter id="crt-bend">
            <feTurbulence type="fractalNoise" baseFrequency="0.002 0.004" numOctaves="1" result="noise"/>
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="4" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
    </defs>
    <!-- Pure #000000 barrel-curved CRT television mask (no grey lip/sheen) -->
    <path
        class="crt-tube-casing"
        fill-rule="evenodd"
        d="M0 0 H1000 V1000 H0 Z M74 26 C340 8 660 8 926 26 C970 30 984 52 989 112 C998 370 998 630 989 888 C984 948 970 970 926 974 C660 992 340 992 74 974 C30 970 16 948 11 888 C2 630 2 370 11 112 C16 52 30 30 74 26 Z"
    />
</svg>
<div class="scroll-status" id="scroll-status">
    <button type="button" class="cassette-widget" id="cassette-widget" aria-label="Toggle tape deck music player" aria-expanded="false" aria-controls="vcr-deck" title="Toggle Tape Deck">
        <span class="cassette-tape-label" id="cassette-label">TAPE // KONSENSYA</span>
        <svg viewBox="0 0 88 54" width="96" height="59" aria-hidden="true">
            <rect x="2" y="2" width="84" height="50" rx="5" fill="#191A1D" stroke="#A3A380" stroke-width="2"/>
            <rect x="10" y="9" width="68" height="24" rx="2" fill="#0B0B0D" stroke="#606040" stroke-width="1.5"/>
            <rect x="33" y="15" width="22" height="12" rx="1.5" fill="#191A1D" stroke="#606040" stroke-width="1"/>
            <g class="cassette-reel" id="cassette-reel-left">
                <circle cx="24" cy="21" r="7" fill="none" stroke="#EFEBCE" stroke-width="1.8"/>
                <line x1="24" y1="15" x2="24" y2="27" stroke="#A3A380" stroke-width="1.4"/>
                <line x1="18" y1="21" x2="30" y2="21" stroke="#A3A380" stroke-width="1.4"/>
            </g>
            <g class="cassette-reel" id="cassette-reel-right">
                <circle cx="64" cy="21" r="7" fill="none" stroke="#EFEBCE" stroke-width="1.8"/>
                <line x1="64" y1="15" x2="64" y2="27" stroke="#A3A380" stroke-width="1.4"/>
                <line x1="58" y1="21" x2="70" y2="21" stroke="#A3A380" stroke-width="1.4"/>
            </g>
            <polygon points="18,52 24,41 64,41 70,52" fill="#0B0B0D" stroke="#606040" stroke-width="1.2"/>
            <circle cx="30" cy="46.5" r="1.8" fill="#D7CE93"/>
            <circle cx="58" cy="46.5" r="1.8" fill="#D7CE93"/>
        </svg>
    </button>
    <span class="scroll-status-label" id="scroll-status-timecode">00:00:00 · SRC:PC</span>
    <div class="scroll-status-blocks" id="scroll-status-blocks" aria-hidden="true">
        <?php for ($i = 0; $i < 14; $i++): ?>
        <span class="scroll-block<?= $i === 0 ? ' is-lit' : '' ?>"></span>
        <?php endfor; ?>
    </div>
</div>
<div class="crt-boot" id="crt-boot" aria-hidden="true">
    <div class="crt-boot-beam"></div>
    <span class="crt-boot-label"><?= e($site['hud']['bootLine'] ?? '') ?></span>
</div>
<div class="tv-degauss-flash" id="tv-degauss-flash" aria-hidden="true"></div>
<div class="tv-remote-overlay" id="tv-remote-overlay" aria-hidden="true">
    <div class="tv-remote-hand">
        <div class="tv-remote-ir"></div>
        <div class="tv-remote-body">
            <div class="tv-remote-top">
                <span class="tv-remote-pwr-btn"></span>
                <span class="tv-remote-led"></span>
            </div>
            <div class="tv-remote-pad">
                <span></span><span></span><span></span>
                <span></span><span></span><span></span>
            </div>
            <span class="tv-remote-brand">ZZZ // CRT</span>
        </div>
    </div>
</div>
<div class="tv-power-screen" id="tv-power-screen" aria-hidden="true">
    <div class="tv-power-beam"></div>
    <button type="button" class="tv-power-wake" id="tv-power-wake">
        <span class="tv-power-led"></span>
        <span><?= e($site['hud']['pwrLabel'] ?? 'PWR') ?> // PRESS REMOTE TO WAKE TV</span>
    </button>
</div>
<div class="tv-osd-banner" id="tv-osd-banner" aria-live="polite" aria-atomic="true">
    <span class="tv-osd-ch" id="tv-osd-ch"><?= e($site['hud']['channels']['home'] ?? 'CH-01 // SIGNAL') ?></span>
    <span class="tv-osd-meta"><?= e($site['hud']['stereoLabel'] ?? 'STEREO // CRT') ?></span>
</div>
