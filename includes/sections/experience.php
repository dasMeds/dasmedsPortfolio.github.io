<?php
declare(strict_types=1);

$sectionMeta = $portfolioData['sections']['experience'] ?? [];
$items = $portfolioData['experience']['items'] ?? [];

usort(
    $items,
    static fn (array $a, array $b): int => strcmp((string) ($b['startDate'] ?? ''), (string) ($a['startDate'] ?? ''))
);
?>
<section id="experience" class="section container">
    <header class="section-header" data-reveal>
        <div class="section-header-main">
            <span class="eyebrow"><?= e($sectionMeta['label'] ?? '') ?></span>
            <h2 class="section-title"><?= e($sectionMeta['title'] ?? '') ?></h2>
            <?php if (!empty($sectionMeta['subtitle'])): ?>
            <p class="section-subtitle"><?= e($sectionMeta['subtitle']) ?></p>
            <?php endif; ?>
        </div>
        <div class="section-header-aside">
            <span class="mono-meta"><?= sprintf('%02d', count($items)) ?> <?= e($sectionMeta['milestonesUnit'] ?? '') ?></span>
        </div>
    </header>

    <div class="timeline-shell" id="experience-timeline">
        <div class="timeline-progress-track" aria-hidden="true">
            <div class="timeline-progress-fill" id="timeline-progress-fill"></div>
        </div>

        <?php foreach ($items as $item): ?>
        <article class="timeline-item" data-reveal>
            <div class="timeline-marker">
                <span class="timeline-period"><?= e($item['period'] ?? '') ?></span>
            </div>

            <span class="timeline-node" aria-hidden="true"></span>

            <div class="timeline-body">
                <?php if (!empty($item['type'])): ?>
                <span class="timeline-type"><?= e($item['type']) ?></span>
                <?php endif; ?>
                <h3 class="timeline-role"><?= e($item['role'] ?? '') ?></h3>
                <p class="timeline-org"><?= e($item['organization'] ?? '') ?></p>
                <?php if (!empty($item['summary'])): ?>
                <p class="timeline-summary"><?= e($item['summary']) ?></p>
                <?php endif; ?>
                <?php if (!empty($item['highlights'])): ?>
                <ul class="timeline-highlights">
                    <?php foreach ($item['highlights'] as $highlight): ?>
                    <li class="tag"><?= e($highlight) ?></li>
                    <?php endforeach; ?>
                </ul>
                <?php endif; ?>
            </div>
        </article>
        <?php endforeach; ?>
    </div>
</section>
