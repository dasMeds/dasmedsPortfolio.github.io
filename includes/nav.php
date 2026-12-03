<?php
declare(strict_types=1);

$site = $portfolioData['site'] ?? [];
$nav = $portfolioData['navigation'] ?? [];
$links = $nav['links'] ?? [];
$cta = $nav['cta'] ?? [];
$resumeHref = $portfolioData['resume'] ?? '';
?>
<header class="site-nav">
    <div class="container">
        <nav class="nav-bar" aria-label="<?= e($nav['ariaPrimary'] ?? '') ?>">
            <a href="#home" class="brand-logo">
                <?= e($site['brand'] ?? '') ?><span><?= e($site['brandDot'] ?? '') ?></span>
            </a>

            <div class="nav-links" id="nav-links">
                <?php foreach ($links as $link): ?>
                <a
                    href="<?= e($link['href'] ?? '#home') ?>"
                    class="nav-link"
                    data-nav-section="<?= e($link['section'] ?? '') ?>"
                ><?= e($link['label'] ?? '') ?></a>
                <?php endforeach; ?>
            </div>

            <div class="nav-actions">
                <button
                    class="theme-toggle"
                    type="button"
                    aria-label="<?= e($nav['themeSwitchToLight'] ?? '') ?>"
                    aria-pressed="false"
                    data-label-light="<?= e($nav['themeLightLabel'] ?? '') ?>"
                    data-label-dark="<?= e($nav['themeDarkLabel'] ?? '') ?>"
                    data-aria-light="<?= e($nav['themeSwitchToLight'] ?? '') ?>"
                    data-aria-dark="<?= e($nav['themeSwitchToDark'] ?? '') ?>"
                >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 4.5a1 1 0 0 1 1 1V7a1 1 0 1 1-2 0V5.5a1 1 0 0 1 1-1Zm0 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm7.5-3.5a1 1 0 0 1-1 1H17a1 1 0 1 1 0-2h1.5a1 1 0 0 1 1 1ZM7 12a1 1 0 0 1-1 1H4.5a1 1 0 1 1 0-2H6a1 1 0 0 1 1 1Zm9.95-4.95a1 1 0 0 1 0 1.41l-1.06 1.06a1 1 0 0 1-1.41-1.41l1.06-1.06a1 1 0 0 1 1.41 0ZM9.52 14.48a1 1 0 0 1 0 1.41l-1.06 1.06a1 1 0 1 1-1.41-1.41l1.06-1.06a1 1 0 0 1 1.41 0Zm7.43 2.47a1 1 0 0 1-1.41 0l-1.06-1.06a1 1 0 0 1 1.41-1.41l1.06 1.06a1 1 0 0 1 0 1.41ZM9.52 9.52a1 1 0 0 1-1.41 0L7.05 8.46a1 1 0 1 1 1.41-1.41l1.06 1.06a1 1 0 0 1 0 1.41ZM12 16a1 1 0 0 1 1 1v1.5a1 1 0 1 1-2 0V17a1 1 0 0 1 1-1Z"/>
                    </svg>
                    <span class="theme-toggle-label"><?= e($nav['themeLightLabel'] ?? '') ?></span>
                </button>

                <a href="<?= e($cta['href'] ?? '#contact') ?>" class="btn btn-primary nav-cta" data-magnetic>
                    <?= e($cta['label'] ?? '') ?>
                </a>

                <button
                    class="menu-toggle"
                    type="button"
                    aria-label="<?= e($nav['openMenuLabel'] ?? '') ?>"
                    aria-controls="mobile-drawer"
                    aria-expanded="false"
                    data-open-label="<?= e($nav['openMenuLabel'] ?? '') ?>"
                    data-close-label="<?= e($nav['closeMenuLabel'] ?? '') ?>"
                >
                    <span class="menu-toggle-bars" aria-hidden="true">
                        <span></span>
                        <span></span>
                        <span></span>
                    </span>
                </button>
            </div>
        </nav>
    </div>
</header>

<div class="mobile-drawer" id="mobile-drawer" aria-hidden="true">
    <nav class="mobile-drawer-links" aria-label="<?= e($nav['ariaMobile'] ?? '') ?>">
        <?php foreach ($links as $link): ?>
        <a href="<?= e($link['href'] ?? '#home') ?>"><?= e($link['label'] ?? '') ?></a>
        <?php endforeach; ?>
        <a href="<?= e($cta['href'] ?? '#contact') ?>"><?= e($cta['label'] ?? '') ?></a>
        <?php if ($resumeHref !== ''): ?>
        <a href="<?= e($resumeHref) ?>" download><?= e($nav['resumeLabel'] ?? '') ?></a>
        <?php endif; ?>
    </nav>
    <p class="mono-meta"><?= e($site['locationShort'] ?? '') ?></p>
</div>
