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
    <!-- Barrel-curved vintage CRT tube cutout (pure #000000 outer TV housing with top bezel for controls) -->
    <path
        class="crt-tube-casing"
        fill-rule="evenodd"
        d="M0 0 H1000 V1000 H0 Z M88 54 C350 38 650 38 912 54 C966 58 982 84 988 145 C997 380 997 640 988 875 C982 936 966 962 912 966 C650 984 350 984 88 966 C34 962 18 936 12 875 C3 640 3 380 12 145 C18 84 34 58 88 54 Z"
    />
    <path
        class="crt-tube-lip"
        fill="none"
        d="M88 54 C350 38 650 38 912 54 C966 58 982 84 988 145 C997 380 997 640 988 875 C982 936 966 962 912 966 C650 984 350 984 88 966 C34 962 18 936 12 875 C3 640 3 380 12 145 C18 84 34 58 88 54 Z"
    />
    <path
        class="crt-tube-sheen"
        fill="url(#crt-sheen)"
        d="M88 56 C350 40 650 40 912 56 C620 110 280 230 16 430 C5 300 7 195 14 145 C20 86 36 60 88 56 Z"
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
