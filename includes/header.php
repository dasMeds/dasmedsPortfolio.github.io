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
        <linearGradient id="crt-sheen" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.11"/>
            <stop offset="35%" stop-color="#ffffff" stop-opacity="0.02"/>
            <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
        </linearGradient>
    </defs>
    <!-- Barrel-curved vintage CRT tube cutout (outer casing fills outside the curve) -->
    <path
        class="crt-tube-casing"
        fill-rule="evenodd"
        d="M0 0 H1000 V1000 H0 Z M80 26 C340 8 660 8 920 26 C968 30 982 48 986 96 C996 360 996 640 986 904 C982 952 968 970 920 974 C660 992 340 992 80 974 C32 970 18 952 14 904 C4 640 4 360 14 96 C18 48 32 30 80 26 Z"
    />
    <path
        class="crt-tube-lip"
        fill="none"
        d="M80 26 C340 8 660 8 920 26 C968 30 982 48 986 96 C996 360 996 640 986 904 C982 952 968 970 920 974 C660 992 340 992 80 974 C32 970 18 952 14 904 C4 640 4 360 14 96 C18 48 32 30 80 26 Z"
    />
    <path
        class="crt-tube-sheen"
        fill="url(#crt-sheen)"
        d="M80 28 C340 10 660 10 920 28 C620 85 280 210 18 420 C6 280 8 170 16 96 C20 50 34 32 80 28 Z"
    />
</svg>
<div class="crt-boot" id="crt-boot" aria-hidden="true">
    <div class="crt-boot-beam"></div>
    <span class="crt-boot-label"><?= e($site['hud']['bootLine'] ?? '') ?></span>
</div>
<div class="tv-degauss-flash" id="tv-degauss-flash" aria-hidden="true"></div>
<div class="tv-power-screen" id="tv-power-screen" aria-hidden="true">
    <div class="tv-power-beam"></div>
    <button type="button" class="tv-power-wake" id="tv-power-wake">
        <span class="tv-power-led"></span>
        <span><?= e($site['hud']['pwrLabel'] ?? 'PWR') ?> // PRESS TO WAKE CRT</span>
    </button>
</div>
<div class="tv-osd-banner" id="tv-osd-banner" aria-live="polite" aria-atomic="true">
    <span class="tv-osd-ch" id="tv-osd-ch"><?= e($site['hud']['channels']['home'] ?? 'CH-01 // SIGNAL') ?></span>
    <span class="tv-osd-meta"><?= e($site['hud']['stereoLabel'] ?? 'STEREO // CRT') ?></span>
</div>
