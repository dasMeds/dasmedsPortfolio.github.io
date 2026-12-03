<?php
declare(strict_types=1);

$sectionMeta = $portfolioData['sections']['showcase'] ?? [];
$posters = $portfolioData['posters'] ?? [];
$videos = $portfolioData['videos'] ?? [];

$posterCategories = [];
foreach ($posters as $poster) {
    $cat = (string) ($poster['category'] ?? '');
    if ($cat !== '') {
        $posterCategories[$cat] = ($posterCategories[$cat] ?? 0) + 1;
    }
}
$firstVideo = $videos[0] ?? null;
?>
<section id="posters" class="section container">
    <header class="section-header" data-reveal>
        <div class="section-header-main">
            <span class="eyebrow"><?= e($sectionMeta['label'] ?? '04 / CREATIVE SHOWCASE') ?></span>
            <h2 class="section-title"><?= e($sectionMeta['title'] ?? 'Posters & Motion') ?></h2>
            <?php if (!empty($sectionMeta['subtitle'])): ?>
            <p class="section-subtitle"><?= e($sectionMeta['subtitle']) ?></p>
            <?php endif; ?>
        </div>
        <div class="section-header-aside">
            <span class="mono-meta" id="poster-position">
                <?= sprintf('%02d', count($posters)) ?> POSTERS · <?= sprintf('%02d', count($videos)) ?> REELS
            </span>
        </div>
    </header>

    <div class="showcase-subhead" data-reveal>
        <h3><?= e($sectionMeta['postersTitle'] ?? 'Graphic Posters') ?></h3>
        <div class="filter-bar" id="poster-filters" role="group" aria-label="Filter posters by category">
            <button type="button" class="pill is-active" data-poster-filter="all" aria-pressed="true">
                <span>All</span>
                <span class="pill-count"><?= sprintf('%02d', count($posters)) ?></span>
            </button>
            <?php foreach ($posterCategories as $category => $count): ?>
            <button type="button" class="pill" data-poster-filter="<?= e($category) ?>" aria-pressed="false">
                <span><?= e($category) ?></span>
                <span class="pill-count"><?= sprintf('%02d', $count) ?></span>
            </button>
            <?php endforeach; ?>
        </div>
    </div>

    <div class="poster-grid" id="poster-grid">
        <?php foreach ($posters as $index => $poster):
            $title = (string) ($poster['title'] ?? '');
            $category = (string) ($poster['category'] ?? '');
            $tools = (string) ($poster['tools'] ?? '');
            $intent = (string) ($poster['intent'] ?? '');
            $note = (string) ($poster['note'] ?? '');
        ?>
        <button
            type="button"
            class="card poster-card"
            data-category="<?= e($category) ?>"
            data-title="<?= e($title) ?>"
            data-image="<?= e($poster['image'] ?? '') ?>"
            data-tools="<?= e($tools) ?>"
            data-intent="<?= e($intent) ?>"
            data-note="<?= e($note) ?>"
            data-index="<?= e((string) ($index + 1)) ?>"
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
            </span>
            <span class="poster-meta">
                <span class="poster-category"><?= sprintf('%02d', $index + 1) ?> / <?= e($category) ?></span>
                <span class="poster-title"><?= e($title) ?></span>
            </span>
        </button>
        <?php endforeach; ?>
    </div>

    <?php if ($firstVideo !== null): ?>
    <div id="videos" class="video-suite">
        <div class="showcase-subhead" data-reveal>
            <h3><?= e($sectionMeta['videosTitle'] ?? 'Motion & Edits') ?></h3>
            <span class="mono-meta editor-status" aria-live="polite">SOURCE / 01 — READY</span>
        </div>

        <div class="card video-player-card" id="demoreel-card" data-reveal>
            <div class="video-toolbar">
                <span id="timeline-title"><?= e($firstVideo['title'] ?? 'Demoreel') ?></span>
                <span>
                    <span class="video-software"><?= e(implode(', ', $firstVideo['software'] ?? [])) ?></span>
                    · <span id="video-duration">--:--</span>
                </span>
            </div>

            <div class="video-stage">
                <video
                    id="timeline-player"
                    class="portfolio-video"
                    autoplay
                    muted
                    loop
                    playsinline
                    preload="metadata"
                    poster="<?= e($firstVideo['poster'] ?? '') ?>"
                >
                    <source src="<?= e($firstVideo['src'] ?? '') ?>" type="video/mp4">
                    Your browser does not support HTML5 video playback.
                </video>

                <button class="video-tap-overlay" id="video-tap-to-play" type="button" hidden>
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                        <path d="m8 5 12 7-12 7z"/>
                    </svg>
                    <span>Tap to play</span>
                </button>
            </div>

            <div class="video-controls-bar">
                <div class="video-control-group" role="group" aria-label="Video playback controls">
                    <button class="btn btn-ghost btn-sm" id="player-play-toggle" type="button" aria-label="Pause video" aria-pressed="true">
                        <span>Pause</span>
                    </button>
                    <button class="btn btn-ghost btn-sm" id="player-mute-toggle" type="button" aria-label="Unmute video" aria-pressed="true">
                        <span>Muted</span>
                    </button>
                    <button class="btn btn-ghost btn-sm" type="button" data-clip-step="-1" aria-label="Previous video">Prev</button>
                    <button class="btn btn-ghost btn-sm" type="button" data-clip-step="1" aria-label="Next video">Next</button>
                </div>

                <div
                    class="video-scrubber"
                    id="timeline-track"
                    role="slider"
                    tabindex="0"
                    aria-label="Seek within selected video"
                    aria-valuemin="0"
                    aria-valuemax="100"
                    aria-valuenow="0"
                    aria-valuetext="0 seconds"
                >
                    <div class="video-scrubber-track">
                        <div class="video-scrubber-fill" id="timeline-playhead"></div>
                    </div>
                </div>

                <div class="video-control-group">
                    <span class="mono-meta editor-timecode" aria-live="polite">00:00</span>
                    <button class="btn btn-ghost btn-sm" id="player-fullscreen-toggle" type="button" aria-label="Enter fullscreen">
                        Fullscreen
                    </button>
                </div>
            </div>

            <div class="video-clips-grid" role="group" aria-label="Choose a portfolio video">
                <?php foreach ($videos as $index => $video): ?>
                <button
                    type="button"
                    class="timeline-clip<?= $index === 0 ? ' is-active' : '' ?>"
                    data-title="<?= e($video['title'] ?? '') ?>"
                    data-src="<?= e($video['src'] ?? '') ?>"
                    data-poster="<?= e($video['poster'] ?? '') ?>"
                    data-software="<?= e(implode(', ', $video['software'] ?? [])) ?>"
                    aria-pressed="<?= $index === 0 ? 'true' : 'false' ?>"
                >
                    <img
                        src="<?= e($video['poster'] ?? '') ?>"
                        alt="<?= e($video['shortTitle'] ?? $video['title'] ?? '') ?>"
                        width="1280"
                        height="720"
                        loading="lazy"
                        decoding="async"
                    >
                    <span class="timeline-clip-name"><?= e($video['shortTitle'] ?? '') ?></span>
                    <span class="timeline-clip-meta">
                        <?= sprintf('%02d', $index + 1) ?> / <?= e($video['channel'] ?? '') ?>
                    </span>
                </button>
                <?php endforeach; ?>
            </div>
        </div>
    </div>
    <?php endif; ?>
</section>
