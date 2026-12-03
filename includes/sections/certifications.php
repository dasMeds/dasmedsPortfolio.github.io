<?php
declare(strict_types=1);

$sectionMeta = $portfolioData['sections']['certifications'] ?? [];
$columns = $sectionMeta['columns'] ?? [];
$certifications = $portfolioData['certifications'] ?? [];
$totalCount = count($certifications);
$initialSummary = str_replace(
    ['{shown}', '{total}'],
    [(string) $totalCount, (string) $totalCount],
    (string) ($sectionMeta['countTemplate'] ?? '')
);
?>
<section id="certifications" class="section container">
    <header class="section-header" data-reveal>
        <div class="section-header-main">
            <span class="eyebrow"><?= e($sectionMeta['label'] ?? '') ?></span>
            <h2 class="section-title"><?= e($sectionMeta['title'] ?? '') ?></h2>
            <?php if (!empty($sectionMeta['subtitle'])): ?>
            <p class="section-subtitle"><?= e($sectionMeta['subtitle']) ?></p>
            <?php endif; ?>
        </div>
        <div class="section-header-aside">
            <span class="mono-meta" id="cert-summary"><?= e($initialSummary) ?></span>
        </div>
    </header>

    <div class="cert-featured-wrap" id="cert-featured-wrap" data-reveal>
        <h3 class="subblock-title"><?= e($sectionMeta['featuredTitle'] ?? '') ?></h3>
        <div class="cert-featured-grid" id="cert-featured-grid"></div>
    </div>

    <div class="cert-ledger-wrap" data-reveal>
        <div class="cert-toolbar">
            <div class="filter-bar" id="cert-filters" role="group" aria-label="<?= e($sectionMeta['filterAriaLabel'] ?? '') ?>"></div>

            <div class="cert-toolbar-right">
                <label class="cert-search-wrap">
                    <span class="sr-only"><?= e($sectionMeta['searchLabel'] ?? '') ?></span>
                    <svg class="cert-search-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
                        <circle cx="9" cy="9" r="5.5"/>
                        <path d="m13.5 13.5 3.5 3.5" stroke-linecap="round"/>
                    </svg>
                    <input
                        type="search"
                        id="cert-search"
                        class="cert-search"
                        placeholder="<?= e($sectionMeta['searchPlaceholder'] ?? '') ?>"
                        autocomplete="off"
                    >
                </label>

                <button type="button" class="pill" id="cert-sort-toggle" aria-pressed="true">
                    <?= e($sectionMeta['sortNewest'] ?? '') ?>
                </button>
            </div>
        </div>

        <div class="cert-ledger-head" aria-hidden="true">
            <span><?= e($columns['date'] ?? '') ?></span>
            <span><?= e($columns['title'] ?? '') ?></span>
            <span><?= e($columns['issuer'] ?? '') ?></span>
            <span><?= e($columns['track'] ?? '') ?></span>
            <span><?= e($columns['actions'] ?? '') ?></span>
        </div>

        <div class="cert-grid" id="cert-grid"></div>
        <p class="cert-empty" id="cert-empty" hidden><?= e($sectionMeta['emptyMessage'] ?? '') ?></p>

        <div class="disclosure-row" id="cert-disclosure-row" hidden>
            <button type="button" class="btn btn-ghost btn-sm" id="cert-expand-toggle" aria-expanded="false">
                <span></span>
            </button>
        </div>
    </div>

    <div class="cert-hover-preview" id="cert-preview" aria-hidden="true">
        <img src="" alt="" width="320" height="240">
    </div>
</section>
