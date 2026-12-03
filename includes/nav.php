<?php
declare(strict_types=1);

$site = $portfolioData['site'] ?? [];
$hud = $site['hud'] ?? [];
$nav = $portfolioData['navigation'] ?? [];
$links = $nav['links'] ?? [];
$cta = $nav['cta'] ?? [];
$resumeHref = $portfolioData['resume'] ?? '';
$defaultChannel = $hud['channels']['home'] ?? 'CH-01 // SIGNAL';
$playlist = $portfolioData['playlist'] ?? [];
$tracks = $playlist['tracks'] ?? [];
$firstTrack = $tracks[0] ?? [];
?>
<header class="site-nav tv-bezel-nav">
    <div class="container">
        <nav class="nav-bar tv-control-deck" aria-label="<?= e($nav['ariaPrimary'] ?? '') ?>">
            <div class="nav-left tv-tuner-cluster">
                <a href="#home" class="brand-logo" data-nav-section="home">
                    <?= e($site['brand'] ?? '') ?><span><?= e($site['brandDot'] ?? '') ?></span>
                </a>

                <button
                    type="button"
                    class="tv-rotary-knob"
                    id="tv-rotary-knob"
                    aria-label="<?= e($hud['tunerAria'] ?? 'Cycle television channel') ?>"
                    title="<?= e($hud['tunerLabel'] ?? 'CH TUNER') ?>"
                >
                    <span class="tv-knob-cap">
                        <span class="tv-knob-notch" id="tv-knob-notch"></span>
                    </span>
                </button>

                <span class="nav-channel-pill dot-matrix-led" id="hud-channel"><?= e($defaultChannel) ?></span>
            </div>

            <div class="nav-links tv-channel-strip" id="nav-links">
                <a
                    href="#home"
                    class="nav-link is-active"
                    data-nav-section="home"
                    data-channel-index="0"
                >
                    <span class="nav-ch">01</span>
                    <span>Signal</span>
                </a>
                <?php foreach ($links as $idx => $link): ?>
                <a
                    href="<?= e($link['href'] ?? '#home') ?>"
                    class="nav-link"
                    data-nav-section="<?= e($link['section'] ?? '') ?>"
                    data-channel-index="<?= e((string) ($idx + 1)) ?>"
                >
                    <span class="nav-ch"><?= e($link['channel'] ?? '') ?></span>
                    <span><?= e($link['label'] ?? '') ?></span>
                </a>
                <?php endforeach; ?>
                <a
                    href="<?= e($cta['href'] ?? '#contact') ?>"
                    class="nav-link nav-link-tx"
                    data-nav-section="contact"
                    data-channel-index="<?= e((string) (count($links) + 1)) ?>"
                >
                    <span class="nav-ch"><?= e($cta['channel'] ?? '07') ?></span>
                    <span><?= e($cta['label'] ?? 'Contact') ?></span>
                </a>
            </div>

            <div class="nav-actions tv-hardware-switches">
                <button
                    class="tv-switch-btn tv-deck-toggle"
                    id="tv-deck-toggle"
                    type="button"
                    aria-label="<?= e($hud['deckAria'] ?? 'Toggle VCR tape-deck music player') ?>"
                    aria-expanded="false"
                    aria-controls="vcr-deck"
                >
                    <span class="tv-led-dot tv-led-amber" aria-hidden="true"></span>
                    <span><?= e($hud['deckLabel'] ?? 'TAPE DECK') ?></span>
                </button>

                <button
                    class="tv-switch-btn tv-bw-btn"
                    id="tv-bw-btn"
                    type="button"
                    role="switch"
                    aria-checked="false"
                    aria-label="Toggle black and white CRT broadcast mode"
                >
                    <span>B&amp;W: OFF</span>
                </button>

                <button
                    class="tv-switch-btn tv-degauss-btn"
                    id="tv-degauss-btn"
                    type="button"
                    aria-label="<?= e($hud['degaussAria'] ?? 'Degauss CRT magnetic coil') ?>"
                    title="<?= e($hud['degaussLabel'] ?? 'DEGAUSS') ?>"
                >
                    <span><?= e($hud['degaussLabel'] ?? 'DEGAUSS') ?></span>
                </button>

                <button
                    class="fx-toggle"
                    type="button"
                    aria-label="<?= e($hud['fxAria'] ?? '') ?>"
                    aria-pressed="true"
                    data-label-on="<?= e($hud['fxLabelOn'] ?? '') ?>"
                    data-label-off="<?= e($hud['fxLabelOff'] ?? '') ?>"
                >
                    <span class="fx-dot" aria-hidden="true"></span>
                    <span class="fx-toggle-label"><?= e($hud['fxLabelOn'] ?? '') ?></span>
                </button>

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

                <button
                    class="tv-switch-btn tv-pwr-btn"
                    id="tv-power-btn"
                    type="button"
                    aria-label="<?= e($hud['pwrAria'] ?? 'Toggle CRT television power') ?>"
                    aria-pressed="true"
                >
                    <span class="tv-led-dot tv-led-pwr" aria-hidden="true"></span>
                    <span><?= e($hud['pwrLabel'] ?? 'PWR') ?></span>
                </button>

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

<!-- Integrated VCR / Tape-Deck Music Player -->
<aside class="vcr-deck" id="vcr-deck" aria-label="<?= e($playlist['title'] ?? 'ON REPEAT') ?>" data-open="false">
    <div class="vcr-deck-bar">
        <div class="vcr-deck-meta">
            <span class="vcr-cassette-badge dot-matrix-led" id="vcr-track-counter">01 / <?= e(str_pad((string) count($tracks), 2, '0', STR_PAD_LEFT)) ?></span>
            <div class="vcr-track-info">
                <strong class="vcr-track-title" id="vcr-track-title"><?= e($firstTrack['title'] ?? 'No Track') ?></strong>
                <span class="vcr-track-artist" id="vcr-track-artist"><?= e($firstTrack['artist'] ?? '') ?> · <?= e($firstTrack['album'] ?? '') ?></span>
            </div>
        </div>

        <div class="vcr-vu-meter" id="vcr-vu" aria-hidden="true">
            <span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span>
        </div>

        <span class="vcr-timecode" id="vcr-timecode">00:00 / 00:00</span>

        <div class="vcr-controls">
            <button type="button" class="vcr-btn" id="vcr-prev" aria-label="Previous track" title="Previous">◀◀</button>
            <button type="button" class="vcr-btn vcr-btn-play" id="vcr-play" aria-label="Play or pause" title="Play / Pause">▶</button>
            <button type="button" class="vcr-btn" id="vcr-next" aria-label="Next track" title="Next">▶▶</button>
            <button type="button" class="vcr-btn" id="vcr-shuffle" aria-label="Shuffle playlist" aria-pressed="false" title="Shuffle">SHF</button>
            <button type="button" class="vcr-btn" id="vcr-vintage-eq" aria-label="Toggle vintage CRT sound filter" aria-pressed="true" title="Vintage CRT Speaker Filter">EQ: CRT</button>
            <div class="vcr-vol-osd" id="vcr-vol-osd" role="slider" aria-label="Tape deck volume" aria-valuemin="0" aria-valuemax="100" aria-valuenow="45" tabindex="0">
                <span class="vcr-vol-label">VOL</span>
                <span class="vcr-vol-bars" id="vcr-vol-bars">
                    <?php for ($v = 1; $v <= 12; $v++): ?>
                    <button type="button" class="vcr-vol-seg<?= $v <= 5 ? ' is-lit' : '' ?>" data-vol-step="<?= e((string) $v) ?>" aria-label="Volume <?= e((string) round(($v / 12) * 100)) ?>%"></button>
                    <?php endfor; ?>
                </span>
            </div>
            <a
                href="<?= e($firstTrack['externalUrl'] ?? ($playlist['sourceUrl'] ?? '#')) ?>"
                target="_blank"
                rel="noopener noreferrer"
                class="vcr-btn vcr-external"
                id="vcr-external"
                title="Open track on Spotify"
            >↗</a>
            <button type="button" class="vcr-btn vcr-queue-btn" id="vcr-queue-toggle" aria-expanded="false" aria-controls="vcr-queue-drawer">
                LIST
            </button>
            <button type="button" class="vcr-btn vcr-close-btn" id="vcr-close" aria-label="Close tape deck">✕</button>
        </div>
    </div>

    <div class="vcr-yt-host" id="vcr-yt-host" aria-hidden="true"></div>
    <div class="vcr-progress-track">
        <div class="vcr-progress-fill" id="vcr-progress-fill"></div>
    </div>

    <div class="vcr-queue-drawer" id="vcr-queue-drawer" hidden>
        <div class="vcr-queue-header">
            <span class="mono-meta"><?= e($playlist['title'] ?? 'ON REPEAT') ?> // <?= e($playlist['subtitle'] ?? 'HEAVY ROTATION · @dasMeds') ?></span>
            <span class="mono-meta"><?= e($playlist['loopLabel'] ?? 'LOOPING') ?> · <?= e((string) count($tracks)) ?> TRACKS</span>
        </div>
        <ol class="vcr-queue-list" id="vcr-queue-list">
            <?php foreach ($tracks as $idx => $track): ?>
            <li>
                <button
                    type="button"
                    class="vcr-queue-item<?= $idx === 0 ? ' is-active' : '' ?>"
                    data-track-index="<?= e((string) $idx) ?>"
                >
                    <span class="vcr-q-num"><?= e(str_pad((string) ($idx + 1), 2, '0', STR_PAD_LEFT)) ?></span>
                    <span class="vcr-q-title"><?= e($track['title'] ?? '') ?></span>
                    <span class="vcr-q-artist"><?= e($track['artist'] ?? '') ?> · <?= e($track['album'] ?? '') ?></span>
                </button>
            </li>
            <?php endforeach; ?>
        </ol>
    </div>
</aside>

<div class="mobile-drawer" id="mobile-drawer" aria-hidden="true">
    <nav class="mobile-drawer-links" aria-label="<?= e($nav['ariaMobile'] ?? '') ?>">
        <a href="#home">
            <span class="mobile-ch">01</span>
            <span>Signal</span>
        </a>
        <?php foreach ($links as $link): ?>
        <a href="<?= e($link['href'] ?? '#home') ?>">
            <span class="mobile-ch"><?= e($link['channel'] ?? '') ?></span>
            <span><?= e($link['label'] ?? '') ?></span>
        </a>
        <?php endforeach; ?>
        <a href="<?= e($cta['href'] ?? '#contact') ?>">
            <span class="mobile-ch"><?= e($cta['channel'] ?? '') ?></span>
            <span><?= e($cta['label'] ?? '') ?></span>
        </a>
        <?php if ($resumeHref !== ''): ?>
        <a href="<?= e($resumeHref) ?>" download><?= e($nav['resumeLabel'] ?? '') ?></a>
        <?php endif; ?>
    </nav>
    <p class="mono-meta"><?= e($site['locationShort'] ?? '') ?></p>
</div>
