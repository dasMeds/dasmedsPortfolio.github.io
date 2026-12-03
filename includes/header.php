<?php
declare(strict_types=1);

require_once __DIR__ . '/helpers.php';
$portfolioData = require __DIR__ . '/../data/portfolio-data.php';
$site = $portfolioData['site'] ?? [];
$accentDark = $site['accent']['dark'] ?? '#C6F94E';
$accentLight = $site['accent']['light'] ?? '#366100';
?>
<!DOCTYPE html>
<html
    lang="en"
    data-theme="dark"
    style="--site-accent-dark: <?= e($accentDark) ?>; --site-accent-light: <?= e($accentLight) ?>;"
>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="<?= e($site['description'] ?? '') ?>">
    <link rel="icon" type="image/svg+xml" href="/images/favicon.svg">
    <title><?= e($site['title'] ?? '') ?></title>
    <script>
        try {
            const saved = localStorage.getItem('dasmeds-theme');
            document.documentElement.dataset.theme = saved === 'light' ? 'light' : 'dark';
        } catch (error) {
            document.documentElement.dataset.theme = 'dark';
        }
    </script>
    <link rel="stylesheet" href="/styles.css">
    <script>
        window.portfolioData = <?= json_encode(
            $portfolioData,
            JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT
        ) ?>;
    </script>
</head>
<body>
<a class="skip-link" href="#main-content"><?= e($site['skipToContent'] ?? '') ?></a>
