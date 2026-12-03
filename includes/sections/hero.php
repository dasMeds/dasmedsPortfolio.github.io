<?php
declare(strict_types=1);

$hero = $portfolioData['hero'] ?? [];
$site = $portfolioData['site'] ?? [];
$availability = $hero['availability'] ?? [];
$lines = $hero['headlineLines'] ?? ['PAT KRISTIAN', 'MANALASTAS'];
$primaryCta = $hero['primaryCta'] ?? ['label' => 'Explore Selected Work', 'href' => '#github-projects'];
$secondaryCta = $hero['secondaryCta'] ?? ['label' => 'Resume PDF'];
$resumeHref = $portfolioData['resume'] ?? '/documents/Manalastas_PatKristian_Resume.pdf';
$stats = $hero['stats'] ?? [];
?>
<section id="home" class="hero container">
    <div class="hero-top-meta" data-reveal>
        <div class="availability-badge">
            <?php if (!empty($availability['active'])): ?>
            <span class="availability-dot" aria-hidden="true"></span>
            <?php endif; ?>
            <span><?= e($availability['status'] ?? '') ?></span>
        </div>

        <div class="hero-clock-strip">
            <span><?= e($site['coordinates'] ?? '') ?></span>
            <span aria-hidden="true">·</span>
            <span><?= e($site['timezoneLabel'] ?? 'MANILA') ?> <time id="manila-clock" datetime="">--:--:--</time></span>
            <span aria-hidden="true">/</span>
            <span>UTC <time id="utc-clock">--:--:--</time></span>
        </div>
    </div>

    <div class="hero-main">
        <p class="hero-eyebrow" data-reveal><?= e($hero['eyebrow'] ?? '') ?></p>
        <h1 class="hero-title" data-reveal>
            <?php foreach ($lines as $idx => $line): ?>
                <?php if ($idx > 0): ?><br><?php endif; ?>
                <span class="<?= $idx > 0 ? 'hero-title-muted' : '' ?>"><?= e($line) ?></span>
            <?php endforeach; ?>
        </h1>

        <div class="hero-grid" data-reveal>
            <p class="hero-summary"><?= e($hero['summary'] ?? '') ?></p>
            <div class="hero-actions">
                <a href="<?= e($primaryCta['href'] ?? '#github-projects') ?>" class="btn btn-primary">
                    <span><?= e($primaryCta['label'] ?? 'View Work') ?></span>
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
                        <path d="M4 12 12 4M6 4h6v6" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </a>
                <a href="<?= e($resumeHref) ?>" class="btn btn-ghost" download>
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
                        <path d="M8 2.5v8m0 0-3-3m3 3 3-3M3 13.5h10" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    <span><?= e($secondaryCta['label'] ?? 'Resume PDF') ?></span>
                </a>
            </div>
        </div>
    </div>

    <dl class="hero-stats" data-reveal>
        <?php foreach ($stats as $stat):
            $value = resolve_stat_value($stat, $portfolioData);
            $suffix = (string) ($stat['suffix'] ?? '');
        ?>
        <div class="hero-stat">
            <dd class="stat-value">
                <span class="stat-number" data-count-target="<?= e($value) ?>"><?= e($value) ?></span><?= e($suffix) ?>
            </dd>
            <dt class="stat-label"><?= e($stat['label'] ?? '') ?></dt>
        </div>
        <?php endforeach; ?>
    </dl>
</section>
