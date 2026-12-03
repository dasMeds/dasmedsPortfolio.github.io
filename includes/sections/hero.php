<?php
declare(strict_types=1);

$hero = $portfolioData['hero'] ?? [];
$site = $portfolioData['site'] ?? [];
$availability = $hero['availability'] ?? [];
$lines = $hero['headlineLines'] ?? [];
$primaryCta = $hero['primaryCta'] ?? [];
$secondaryCta = $hero['secondaryCta'] ?? [];
$resumeHref = $portfolioData['resume'] ?? '';
$stats = $hero['stats'] ?? [];
?>
<section id="home" class="hero">
    <div class="hero-orb-slot" id="hero-orb-slot" aria-hidden="true"></div>
    <div class="hero-scrim" aria-hidden="true"></div>

    <div class="container hero-inner">
        <div class="hero-top-meta" data-reveal>
            <div class="availability-badge">
                <?php if (!empty($availability['active'])): ?>
                <span class="availability-dot" aria-hidden="true"></span>
                <?php endif; ?>
                <span><?= e($availability['status'] ?? '') ?></span>
            </div>

            <div class="hero-clock">
                <span><?= e($site['locationShort'] ?? '') ?></span>
                <span aria-hidden="true">·</span>
                <span class="dot-matrix-led"><?= e($site['timezoneLabel'] ?? '') ?> <time id="manila-clock" datetime="">--:--</time></span>
            </div>
        </div>

        <div class="hero-main">
            <p class="hero-eyebrow" data-reveal><?= e($hero['eyebrow'] ?? '') ?></p>
            <h1 class="hero-title" data-reveal>
                <?php foreach ($lines as $idx => $line): ?>
                    <?php if ($idx > 0): ?><br><?php endif; ?>
                    <span><?= e($line) ?></span>
                <?php endforeach; ?>
            </h1>

            <div class="hero-grid" data-reveal>
                <p class="hero-summary"><?= e($hero['summary'] ?? '') ?></p>
                <div class="hero-actions">
                    <a href="<?= e($primaryCta['href'] ?? '#github-projects') ?>" class="btn btn-primary" data-magnetic>
                        <span><?= e($primaryCta['label'] ?? '') ?></span>
                        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
                            <path d="M4 12 12 4M6 4h6v6" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </a>
                    <?php if ($resumeHref !== ''): ?>
                    <a href="<?= e($resumeHref) ?>" class="btn btn-ghost" download>
                        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
                            <path d="M8 2.5v8m0 0-3-3m3 3 3-3M3 13.5h10" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                        <span><?= e($secondaryCta['label'] ?? '') ?></span>
                    </a>
                    <?php endif; ?>
                </div>
            </div>
        </div>

        <ul class="hero-proof-line" data-reveal>
            <?php foreach ($stats as $stat):
                $value = resolve_stat_value($stat, $portfolioData);
                $suffix = (string) ($stat['suffix'] ?? '');
            ?>
            <li class="hero-proof-item">
                <strong class="hero-proof-num">
                    <span class="stat-number" data-count-target="<?= e($value) ?>"><?= e($value) ?></span><?= e($suffix) ?>
                </strong>
                <span><?= e($stat['label'] ?? '') ?></span>
            </li>
            <?php endforeach; ?>
        </ul>
    </div>
</section>
