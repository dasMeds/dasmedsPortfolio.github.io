<?php
declare(strict_types=1);

$sectionMeta = $portfolioData['sections']['showcase'] ?? [];
$playerMeta = $sectionMeta['player'] ?? [];
$hud = $portfolioData['site']['hud'] ?? [];
$posters = $portfolioData['posters'] ?? [];
$videos = $portfolioData['videos'] ?? [];

$rawCategories = [];
foreach ($posters as $poster) {
    $cat = trim((string) ($poster['category'] ?? ''));
    if ($cat !== '') {
        $rawCategories[$cat] = ($rawCategories[$cat] ?? 0) + 1;
    }
}

$majorCategories = [];
$otherCount = 0;
foreach ($rawCategories as $cat => $count) {
    if ($count >= 2) {
        $majorCategories[$cat] = $count;
    } else {
        $otherCount += $count;
    }
}
$otherLabel = (string) ($sectionMeta['filterOtherLabel'] ?? '');
$showPosterFilters = count($majorCategories) + ($otherCount >= 2 ? 1 : 0) >= 2;

$featuredVideoIndex = 0;
foreach ($videos as $idx => $video) {
    if (!empty($video['featured'])) {
        $featuredVideoIndex = $idx;
        break;
    }
}
$firstVideo = $videos[$featuredVideoIndex] ?? ($videos[0] ?? null);
?>
<section id="posters" class="section container">
    <header class="section-header" data-reveal>
        <div class="section-header-main">
            <span class="eyebrow" data-scramble><?= e($sectionMeta['label'] ?? '') ?></span>
            <h2 class="section-title"><?= e($sectionMeta['title'] ?? '') ?></h2>
            <?php if (!empty($sectionMeta['subtitle'])): ?>
            <p class="section-subtitle"><?= e($sectionMeta['subtitle']) ?></p>
            <?php endif; ?>
        </div>
        <div class="section-header-aside">
            <span
                class="mono-meta"
                id="poster-position"
                data-posters-unit="<?= e($sectionMeta['postersUnit'] ?? '') ?>"
                data-videos-unit="<?= e($sectionMeta['videosUnit'] ?? '') ?>"
            >
                <?= sprintf('%02d', count($posters)) ?> <?= e($sectionMeta['postersUnit'] ?? '') ?> · <?= sprintf('%02d', count($videos)) ?> <?= e($sectionMeta['videosUnit'] ?? '') ?>
            </span>
        </div>
    </header>

    <div class="showcase-subhead" data-reveal>
        <h3 class="subblock-title"><?= e($sectionMeta['postersTitle'] ?? '') ?></h3>
        <?php if ($showPosterFilters): ?>
        <div class="filter-bar" id="poster-filters" role="group" aria-label="<?= e($sectionMeta['filterAriaLabel'] ?? '') ?>">
            <button type="button" class="pill is-active" data-poster-filter="all" aria-pressed="true">
                <span><?= e($sectionMeta['filterAllLabel'] ?? '') ?></span>
                <span class="pill-count"><?= sprintf('%02d', count($posters)) ?></span>
            </button>
            <?php foreach ($majorCategories as $category => $count): ?>
            <button type="button" class="pill" data-poster-filter="<?= e($category) ?>" aria-pressed="false">
                <span><?= e($category) ?></span>
                <span class="pill-count"><?= sprintf('%02d', $count) ?></span>
            </button>
            <?php endforeach; ?>
            <?php if ($otherCount >= 2): ?>
            <button type="button" class="pill" data-poster-filter="__other__" aria-pressed="false">
                <span><?= e($otherLabel) ?></span>
                <span class="pill-count"><?= sprintf('%02d', $otherCount) ?></span>
            </button>
            <?php endif; ?>
        </div>
        <?php endif; ?>
    </div>

    <div class="vhs-stage" id="vhs-stage" aria-roledescription="carousel" aria-label="<?= e($sectionMeta['postersTitle'] ?? 'Poster VHS Showcase') ?>">
        <div class="vhs-canvas-wrap">
            <canvas class="vhs-canvas" id="vhs-canvas"></canvas>
            <div class="vhs-hud-top">
                <span class="mono-meta">[SCROLL / DRAG · CLICK TAPE]</span>
                <div class="vhs-nav-btns">
                    <button type="button" class="vcr-btn" id="vhs-prev" aria-label="Previous tape">◀</button>
                    <button type="button" class="vcr-btn" id="vhs-next" aria-label="Next tape">▶</button>
                </div>
            </div>
        </div>
        <div class="vhs-caption" id="vhs-caption">
            <span class="vhs-caption-idx" id="vhs-caption-idx">01 · <?= e($posters[0]['category'] ?? '') ?></span>
            <h4 class="vhs-caption-title" id="vhs-caption-title"><?= e($posters[0]['title'] ?? '') ?></h4>
            <p class="vhs-caption-desc" id="vhs-caption-desc"><?= e($posters[0]['intent'] ?? ($posters[0]['note'] ?? '')) ?></p>
            <button type="button" class="vhs-center-cta" id="vhs-open" aria-label="Inspect active tape">
                <span>[PLAY / INSPECT TAPE]</span>
            </button>
        </div>
    </div>

    <div class="poster-grid sr-only" id="poster-grid">
        <?php foreach ($posters as $index => $poster):
            $title = (string) ($poster['title'] ?? '');
            $category = (string) ($poster['category'] ?? '');
            $filterBucket = isset($majorCategories[$category]) ? $category : '__other__';
            $tools = (string) ($poster['tools'] ?? '');
            $intent = (string) ($poster['intent'] ?? '');
            $note = (string) ($poster['note'] ?? '');
            $isExtra = $index >= 4;
        ?>
        <button
            type="button"
            class="card poster-card<?= $isExtra ? ' is-collapsed-extra' : '' ?>"
            data-category="<?= e($category) ?>"
            data-filter-bucket="<?= e($filterBucket) ?>"
            data-title="<?= e($title) ?>"
            data-image="<?= e($poster['image'] ?? '') ?>"
            data-tools="<?= e($tools) ?>"
            data-intent="<?= e($intent) ?>"
            data-note="<?= e($note) ?>"
            data-index="<?= e((string) ($index + 1)) ?>"
            <?php if ($isExtra): ?>data-poster-extra hidden<?php endif; ?>
            data-reveal
        >
            <span class="poster-media">
                <img
                    src="<?= e($poster['image'] ?? '') ?>"
                    alt="<?= e($title) ?>"
                    width="<?= (int) ($poster['width'] ?? 1200) ?>"
                    height="<?= (int) ($poster['height'] ?? 1600) ?>"
                    loading="lazy"
                    decoding="async"
                >
                <span class="poster-focus-frame" aria-hidden="true"></span>
            </span>
            <span class="poster-meta">
                <span class="poster-category"><?= sprintf('%02d', $index + 1) ?> · <?= e($category) ?></span>
                <span class="poster-title" title="<?= e($title) ?>"><?= e($title) ?></span>
            </span>
        </button>
        <?php endforeach; ?>
    </div>

    <?php if (false && count($posters) > 4):
        $showAllPostersText = str_replace('{total}', (string) count($posters), (string) ($sectionMeta['showAllPostersTemplate'] ?? ''));
    ?>
    <div class="disclosure-row" id="poster-disclosure-row">
        <button
            type="button"
            class="btn btn-ghost btn-sm"
            id="poster-expand-toggle"
            aria-expanded="false"
            data-show-label="<?= e($showAllPostersText) ?>"
            data-hide-label="<?= e($sectionMeta['showLessPostersLabel'] ?? '') ?>"
        >
            <span><?= e($showAllPostersText) ?></span>
        </button>
    </div>
    <?php endif; ?>

    <?php if ($firstVideo !== null): ?>
    <div
        id="videos"
        class="video-suite"
        data-label-play="<?= e($playerMeta['play'] ?? '') ?>"
        data-label-pause="<?= e($playerMeta['pause'] ?? '') ?>"
        data-label-muted="<?= e($playerMeta['muted'] ?? '') ?>"
        data-label-unmuted="<?= e($playerMeta['unmuted'] ?? '') ?>"
        data-label-ready="<?= e($playerMeta['ready'] ?? '') ?>"
        data-label-featured="<?= e($playerMeta['featuredBadge'] ?? '') ?>"
        data-label-clip="<?= e($playerMeta['clipBadge'] ?? '') ?>"
        data-label-unavailable="<?= e($playerMeta['unavailable'] ?? '') ?>"
    >
        <div class="showcase-subhead" data-reveal>
            <h3 class="subblock-title"><?= e($sectionMeta['videosTitle'] ?? '') ?></h3>
            <span class="mono-meta editor-status" aria-live="polite">
                <?= sprintf('%02d', $featuredVideoIndex + 1) ?> · <?= e($playerMeta['ready'] ?? '') ?>
            </span>
        </div>

        <div class="card crt-monitor-deck" id="demoreel-card" data-reveal>
            <div class="video-toolbar">
                <div class="crt-toolbar-left">
                    <span class="crt-power-led" aria-hidden="true"></span>
                    <span class="crt-rec-pill"><i class="vf-rec-dot" aria-hidden="true"></i><?= e($hud['recLabel'] ?? '') ?></span>
                    <span id="timeline-title"><?= e($firstVideo['title'] ?? '') ?></span>
                </div>
                <span>
                    <span class="video-software"><?= e(implode(', ', $firstVideo['software'] ?? [])) ?></span>
                    · <span id="video-duration">--:--</span>
                </span>
            </div>

            <div class="video-player-layout">
                <div class="video-player-primary">
                    <div class="video-stage crt-screen">
                        <video
                            id="timeline-player"
                            class="portfolio-video"
                            autoplay
                            muted
                            loop
                            playsinline
                            preload="metadata"
                            poster="<?= e($firstVideo['poster'] ?? '') ?>"
                            aria-label="<?= e($firstVideo['title'] ?? '') ?>"
                        >
                            <source src="<?= e($firstVideo['src'] ?? '') ?>" type="video/mp4">
                        </video>

                        <span class="crt-static-burst" aria-hidden="true"></span>
                        <span class="crt-screen-vignette" aria-hidden="true"></span>

                        <button class="video-tap-overlay" id="video-tap-to-play" type="button">
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                                <path d="m8 5 12 7-12 7z"/>
                            </svg>
                            <span><?= e($playerMeta['tapToPlay'] ?? '') ?></span>
                        </button>
                    </div>

                    <div class="video-controls-bar">
                        <div class="video-control-group" role="group" aria-label="<?= e($playerMeta['controlsAria'] ?? '') ?>">
                            <button class="btn btn-ghost btn-sm" id="player-play-toggle" type="button" aria-pressed="false">
                                <span><?= e($playerMeta['play'] ?? '') ?></span>
                            </button>
                            <button class="btn btn-ghost btn-sm" id="player-mute-toggle" type="button" aria-pressed="true">
                                <span><?= e($playerMeta['muted'] ?? '') ?></span>
                            </button>
                            <button class="btn btn-ghost btn-sm" type="button" data-clip-step="-1">
                                <?= e($playerMeta['prev'] ?? '') ?>
                            </button>
                            <button class="btn btn-ghost btn-sm" type="button" data-clip-step="1">
                                <?= e($playerMeta['next'] ?? '') ?>
                            </button>
                        </div>

                        <div
                            class="video-scrubber"
                            id="timeline-track"
                            role="slider"
                            tabindex="0"
                            aria-label="<?= e($playerMeta['seekAria'] ?? '') ?>"
                            aria-valuemin="0"
                            aria-valuemax="100"
                            aria-valuenow="0"
                        >
                            <div class="video-scrubber-track">
                                <div class="video-scrubber-fill" id="timeline-playhead"></div>
                            </div>
                        </div>

                        <div class="video-control-group">
                            <span class="mono-meta editor-timecode" aria-live="polite">00:00</span>
                            <button class="btn btn-ghost btn-sm" id="player-fullscreen-toggle" type="button">
                                <?= e($playerMeta['fullscreen'] ?? '') ?>
                            </button>
                        </div>
                    </div>
                </div>

                <div class="video-clips-rail" role="group" aria-label="<?= e($playerMeta['clipsAria'] ?? '') ?>">
                    <?php foreach ($videos as $index => $video):
                        $isActive = $index === $featuredVideoIndex;
                    ?>
                    <button
                        type="button"
                        class="timeline-clip<?= $isActive ? ' is-active' : '' ?>"
                        data-title="<?= e($video['title'] ?? '') ?>"
                        data-src="<?= e($video['src'] ?? '') ?>"
                        data-poster="<?= e($video['poster'] ?? '') ?>"
                        data-software="<?= e(implode(', ', $video['software'] ?? [])) ?>"
                        data-featured="<?= !empty($video['featured']) ? '1' : '0' ?>"
                        aria-pressed="<?= $isActive ? 'true' : 'false' ?>"
                    >
                        <img
                            src="<?= e($video['poster'] ?? '') ?>"
                            alt="<?= e($video['shortTitle'] ?? $video['title'] ?? '') ?>"
                            width="1280"
                            height="720"
                            loading="lazy"
                            decoding="async"
                        >
                        <span class="timeline-clip-info">
                            <span class="timeline-clip-name"><?= e($video['shortTitle'] ?? '') ?></span>
                            <span class="timeline-clip-meta">
                                CH-<?= sprintf('%02d', $index + 1) ?> · <?= e($video['channel'] ?? '') ?>
                            </span>
                        </span>
                    </button>
                    <?php endforeach; ?>
                </div>
            </div>
        </div>
    </div>
    <?php endif; ?>
</section>
