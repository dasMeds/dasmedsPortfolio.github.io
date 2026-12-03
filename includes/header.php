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
<div class="retro-film-grain" aria-hidden="true"></div>
<div class="crt-scanlines" aria-hidden="true"></div>
<div class="crt-glass-bezel" aria-hidden="true"></div>
<div class="crt-boot" id="crt-boot" aria-hidden="true">
    <div class="crt-boot-beam"></div>
    <span class="crt-boot-label"><?= e($site['hud']['bootLine'] ?? '') ?></span>
</div>
<div class="camera-reticle" id="camera-reticle" aria-hidden="true">
    <span class="reticle-corner reticle-tl"></span>
    <span class="reticle-corner reticle-tr"></span>
    <span class="reticle-corner reticle-bl"></span>
    <span class="reticle-corner reticle-br"></span>
    <span class="reticle-coords" id="reticle-coords"></span>
</div>
