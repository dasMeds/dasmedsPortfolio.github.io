<?php
declare(strict_types=1);

$sectionMeta = $portfolioData['sections']['certifications'] ?? [];
$columns = $sectionMeta['columns'] ?? [];
$certifications = $portfolioData['certifications'] ?? [];
$totalCount = count($certifications);
$initialLimit = (int) ($sectionMeta['initialLimit'] ?? 6);
$initialSummary = str_replace(
    ['{shown}', '{total}'],
    [sprintf('%02d', $totalCount), sprintf('%02d', $totalCount)],
    (string) ($sectionMeta['countTemplate'] ?? '')
);

$formatCertDate = static function (string $date): string {
    $dt = DateTimeImmutable::createFromFormat('!Y-m-d', $date, new DateTimeZone('UTC'));
    return $dt ? $dt->format('M d, Y') : $date;
};

$trackCounts = [];
foreach ($certifications as $cert) {
    $track = (string) ($cert['track'] ?? '');
    if ($track !== '') {
        $trackCounts[$track] = ($trackCounts[$track] ?? 0) + 1;
    }
}

$featuredCerts = array_values(array_filter(
    $certifications,
    static fn (array $cert): bool => !empty($cert['featured'])
));

$sortedCerts = $certifications;
usort(
    $sortedCerts,
    static fn (array $a, array $b): int => strcmp((string) ($b['date'] ?? ''), (string) ($a['date'] ?? ''))
);
$showAllCertsText = str_replace('{total}', (string) $totalCount, (string) ($sectionMeta['showAllTemplate'] ?? ''));
?>
<section id="certifications" class="section container">
    <header class="section-header" data-reveal>
        <div class="section-header-main">
            <span class="eyebrow" data-scramble><?= e($sectionMeta['label'] ?? '') ?></span>
            <h2 class="section-title"><?= e($sectionMeta['title'] ?? '') ?></h2>
            <?php if (!empty($sectionMeta['subtitle'])): ?>
            <p class="section-subtitle"><?= e($sectionMeta['subtitle']) ?></p>
            <?php endif; ?>
        </div>
        <div class="section-header-aside">
            <span class="mono-meta" id="cert-summary"><?= e($initialSummary) ?></span>
        </div>
    </header>

    <?php if ($featuredCerts !== []): ?>
    <div class="cert-featured-wrap" id="cert-featured-wrap" data-reveal>
        <h3 class="subblock-title"><?= e($sectionMeta['featuredTitle'] ?? '') ?></h3>
        <div class="cert-featured-grid" id="cert-featured-grid">
            <?php foreach ($featuredCerts as $cert):
                $formattedDate = $formatCertDate((string) ($cert['date'] ?? ''));
                $description = sprintf('%s · %s · %s', (string) ($cert['track'] ?? ''), (string) ($cert['issuer'] ?? ''), $formattedDate);
            ?>
            <button
                type="button"
                class="card cert-featured-card"
                data-id="<?= e($cert['id'] ?? '') ?>"
                data-title="<?= e($cert['title'] ?? '') ?>"
                data-image="<?= e($cert['image'] ?? '') ?>"
                data-issuer="<?= e($cert['issuer'] ?? '') ?>"
                data-date="<?= e($formattedDate) ?>"
                data-track="<?= e($cert['track'] ?? '') ?>"
                data-description="<?= e($description) ?>"
                <?php if (!empty($cert['verifyUrl'])): ?>data-verify-url="<?= e($cert['verifyUrl']) ?>"<?php endif; ?>
                <?php if (!empty($cert['document'])): ?>data-document="<?= e($cert['document']) ?>"<?php endif; ?>
            >
                <img
                    class="cert-featured-thumb"
                    src="<?= e($cert['image'] ?? '') ?>"
                    alt="<?= e($cert['title'] ?? '') ?>"
                    width="480"
                    height="300"
                    loading="lazy"
                    decoding="async"
                >
                <div>
                    <span class="cert-featured-title"><?= e($cert['title'] ?? '') ?></span>
                    <span class="cert-featured-meta"><?= e($cert['track'] ?? '') ?> · <?= e($formattedDate) ?></span>
                </div>
            </button>
            <?php endforeach; ?>
        </div>
    </div>
    <?php endif; ?>

    <div class="cert-ledger-wrap" data-reveal>
        <div class="cert-toolbar">
            <div class="filter-bar" id="cert-filters" role="group" aria-label="<?= e($sectionMeta['filterAriaLabel'] ?? '') ?>">
                <button type="button" class="pill is-active" data-cert-filter="all" aria-pressed="true">
                    <span><?= e($sectionMeta['filterAllLabel'] ?? '') ?></span>
                    <span class="pill-count"><?= sprintf('%02d', $totalCount) ?></span>
                </button>
                <?php foreach ($trackCounts as $track => $count): ?>
                <button type="button" class="pill" data-cert-filter="<?= e($track) ?>" aria-pressed="false">
                    <span><?= e($track) ?></span>
                    <span class="pill-count"><?= sprintf('%02d', $count) ?></span>
                </button>
                <?php endforeach; ?>
            </div>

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

        <div class="cert-grid" id="cert-grid">
            <?php foreach ($sortedCerts as $index => $cert):
                $formattedDate = $formatCertDate((string) ($cert['date'] ?? ''));
                $description = sprintf('%s · %s · %s', (string) ($cert['track'] ?? ''), (string) ($cert['issuer'] ?? ''), $formattedDate);
                $isExtra = $index >= $initialLimit;
            ?>
            <article
                class="cert-card"
                data-id="<?= e($cert['id'] ?? '') ?>"
                data-title="<?= e($cert['title'] ?? '') ?>"
                data-image="<?= e($cert['image'] ?? '') ?>"
                data-issuer="<?= e($cert['issuer'] ?? '') ?>"
                data-date="<?= e($formattedDate) ?>"
                data-track="<?= e($cert['track'] ?? '') ?>"
                data-description="<?= e($description) ?>"
                <?php if (!empty($cert['verifyUrl'])): ?>data-verify-url="<?= e($cert['verifyUrl']) ?>"<?php endif; ?>
                <?php if (!empty($cert['document'])): ?>data-document="<?= e($cert['document']) ?>"<?php endif; ?>
                <?php if ($isExtra): ?>hidden<?php endif; ?>
            >
                <time class="cert-date" datetime="<?= e($cert['date'] ?? '') ?>"><?= e($formattedDate) ?></time>
                <h4 class="cert-title" title="<?= e($cert['title'] ?? '') ?>"><?= e($cert['title'] ?? '') ?></h4>
                <p class="cert-issuer"><?= e($cert['issuer'] ?? '') ?></p>
                <span class="cert-track"><?= e($cert['track'] ?? '') ?></span>
                <div class="cert-actions">
                    <button type="button" class="cert-action-btn" data-cert-open="1">
                        <?= e($sectionMeta['actionPreview'] ?? '') ?>
                    </button>
                    <?php if (!empty($cert['verifyUrl'])): ?>
                    <a class="cert-action-link is-verified" href="<?= e($cert['verifyUrl']) ?>" target="_blank" rel="noopener noreferrer">
                        <?= e($sectionMeta['actionVerify'] ?? '') ?>
                    </a>
                    <?php endif; ?>
                    <?php if (!empty($cert['document'])): ?>
                    <a class="cert-action-link" href="<?= e($cert['document']) ?>" download>
                        <?= e($sectionMeta['actionPdf'] ?? '') ?>
                    </a>
                    <?php endif; ?>
                </div>
            </article>
            <?php endforeach; ?>
        </div>
        <p class="cert-empty" id="cert-empty" hidden><?= e($sectionMeta['emptyMessage'] ?? '') ?></p>

        <div class="disclosure-row" id="cert-disclosure-row" <?php if ($totalCount <= $initialLimit): ?>hidden<?php endif; ?>>
            <button type="button" class="btn btn-ghost btn-sm" id="cert-expand-toggle" aria-expanded="false">
                <span><?= e($showAllCertsText) ?></span>
            </button>
        </div>
    </div>

    <div class="cert-hover-preview" id="cert-preview" aria-hidden="true">
        <img src="" alt="" width="320" height="240">
    </div>
</section>
