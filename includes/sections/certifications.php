<?php
declare(strict_types=1);

$sectionMeta = $portfolioData['sections']['certifications'] ?? [];
$certifications = $portfolioData['certifications'] ?? [];
?>
<section id="certifications" class="section container">
    <header class="section-header" data-reveal>
        <div class="section-header-main">
            <span class="eyebrow"><?= e($sectionMeta['label'] ?? '05 / CREDENTIALS') ?></span>
            <h2 class="section-title"><?= e($sectionMeta['title'] ?? 'Certifications & Flight Log') ?></h2>
            <?php if (!empty($sectionMeta['subtitle'])): ?>
            <p class="section-subtitle"><?= e($sectionMeta['subtitle']) ?></p>
            <?php endif; ?>
        </div>
        <div class="section-header-aside">
            <span class="mono-meta" id="cert-summary">
                <?= sprintf('%02d', count($certifications)) ?> CREDENTIALS LOGGED
            </span>
        </div>
    </header>

    <div class="cert-toolbar" data-reveal>
        <div class="filter-bar" id="cert-filters" role="group" aria-label="Filter certifications by track"></div>

        <div class="filter-bar">
            <label class="cert-search-wrap">
                <span class="sr-only">Search certifications</span>
                <svg class="cert-search-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
                    <circle cx="9" cy="9" r="5.5"/>
                    <path d="m13.5 13.5 3.5 3.5" stroke-linecap="round"/>
                </svg>
                <input
                    type="search"
                    id="cert-search"
                    class="cert-search"
                    placeholder="Search title, issuer, track…"
                    autocomplete="off"
                >
            </label>

            <button type="button" class="pill" id="cert-sort-toggle" aria-pressed="true">
                Newest first
            </button>
        </div>
    </div>

    <div class="cert-grid" id="cert-grid"></div>
    <p class="cert-empty" id="cert-empty" hidden>No matching certifications found.</p>

    <div class="cert-hover-preview" id="cert-preview" aria-hidden="true">
        <img src="" alt="" width="320" height="240">
    </div>
</section>
