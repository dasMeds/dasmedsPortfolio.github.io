<?php
declare(strict_types=1);

$sectionMeta = $portfolioData['sections']['work'] ?? [];
$repositories = $portfolioData['repositories'] ?? [];
$githubUser = $portfolioData['site']['githubUsername'] ?? 'dasMeds';
$statsLabels = $sectionMeta['statsLabels'] ?? [];

$featuredRepos = [];
$archiveRepos = [];
$categoryCounts = [];

foreach ($repositories as $repo) {
    $cat = trim((string) ($repo['category'] ?? ''));
    if ($cat !== '') {
        $categoryCounts[$cat] = ($categoryCounts[$cat] ?? 0) + 1;
    }
    if (!empty($repo['featured'])) {
        $featuredRepos[] = $repo;
    } else {
        $archiveRepos[] = $repo;
    }
}

if ($featuredRepos === [] && $repositories !== []) {
    $featuredRepos = array_slice($repositories, 0, 4);
    $archiveRepos = array_slice($repositories, 4);
}

$validCategories = array_filter($categoryCounts, static fn (int $count): bool => $count >= 2);
$showFilterBar = count($validCategories) >= 2;
?>
<section id="github-projects" class="section container">
    <header class="section-header" data-reveal>
        <div class="section-header-main">
            <span class="eyebrow"><?= e($sectionMeta['label'] ?? '') ?></span>
            <h2 class="section-title"><?= e($sectionMeta['title'] ?? '') ?></h2>
            <?php if (!empty($sectionMeta['subtitle'])): ?>
            <p class="section-subtitle"><?= e($sectionMeta['subtitle']) ?></p>
            <?php endif; ?>
        </div>
        <div class="section-header-aside">
            <a
                class="btn btn-ghost btn-sm"
                href="https://github.com/<?= e(rawurlencode($githubUser)) ?>"
                target="_blank"
                rel="noopener noreferrer"
            >
                <span><?= e(($sectionMeta['githubProfilePrefix'] ?? '') . $githubUser) ?></span>
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
                    <path d="M4 12 12 4M6 4h6v6" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            </a>
        </div>
    </header>

    <?php if ($showFilterBar): ?>
    <div class="work-controls" data-reveal>
        <div class="filter-bar" id="repo-filters" role="group" aria-label="<?= e($sectionMeta['filterAriaLabel'] ?? '') ?>">
            <button type="button" class="pill is-active" data-repo-filter="all" aria-pressed="true">
                <span><?= e($sectionMeta['filterAllLabel'] ?? '') ?></span>
                <span class="pill-count"><?= sprintf('%02d', count($repositories)) ?></span>
            </button>
            <?php foreach ($validCategories as $cat => $count): ?>
            <button type="button" class="pill" data-repo-filter="<?= e($cat) ?>" aria-pressed="false">
                <span><?= e($cat) ?></span>
                <span class="pill-count"><?= sprintf('%02d', $count) ?></span>
            </button>
            <?php endforeach; ?>
        </div>
        <span class="mono-meta" id="repo-count-status" data-unit="<?= e($sectionMeta['featuredCountUnit'] ?? '') ?>">
            <?= sprintf('%02d', count($repositories)) ?> <?= e($sectionMeta['featuredCountUnit'] ?? '') ?>
        </span>
    </div>
    <?php endif; ?>

    <div class="repo-bento" id="repo-grid">
        <?php foreach ($featuredRepos as $index => $repo):
            $name = (string) ($repo['name'] ?? '');
            $callSign = (string) ($repo['callSign'] ?? '');
            $objective = (string) ($repo['objective'] ?? '');
            $category = (string) ($repo['category'] ?? '');
            $year = (string) ($repo['year'] ?? '');
            $liveUrl = (string) ($repo['liveUrl'] ?? '');
            $technologies = is_array($repo['technologies'] ?? null) ? $repo['technologies'] : [];
            $primaryTech = (string) ($technologies[0] ?? '');
            $repoUrl = 'https://github.com/' . rawurlencode($githubUser) . '/' . rawurlencode($name);
            $cloneCommand = 'git clone ' . $repoUrl . '.git';
            $spanClass = ($index === 0 || $index === 3) ? 'repo-bento-wide' : 'repo-bento-narrow';
        ?>
        <article
            class="card repo-card <?= e($spanClass) ?>"
            data-repo="<?= e($name) ?>"
            data-category="<?= e($category) ?>"
            data-reveal
        >
            <div>
                <div class="repo-card-top">
                    <span class="repo-index">
                        <?= sprintf('%02d', $index + 1) ?> · <?= e($callSign) ?><?= $year !== '' ? ' · ' . e($year) : '' ?>
                    </span>
                    <span class="repo-live-badge" data-repo-meta="<?= e($name) ?>" data-fallback-lang="<?= e($primaryTech) ?>">
                        <?= e($primaryTech) ?>
                    </span>
                </div>
                <h3 class="repo-title"><?= e($name) ?></h3>
                <p class="repo-desc"><?= e($objective) ?></p>
            </div>

            <div>
                <div class="repo-tags">
                    <?php foreach ($technologies as $tech): ?>
                    <span class="tag"><?= e($tech) ?></span>
                    <?php endforeach; ?>
                </div>

                <div class="repo-footer">
                    <button
                        type="button"
                        class="repo-clone"
                        data-copy-text="<?= e($cloneCommand) ?>"
                        data-label-default="<?= e($sectionMeta['copyCloneLabel'] ?? '') ?>"
                        data-label-copied="<?= e($sectionMeta['copiedLabel'] ?? '') ?>"
                        data-label-failed="<?= e($sectionMeta['copyFailedLabel'] ?? '') ?>"
                    >
                        <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
                            <rect x="5" y="5" width="9" height="9" rx="1"/>
                            <path d="M11 5V3H3v8h2"/>
                        </svg>
                        <span><?= e($sectionMeta['copyCloneLabel'] ?? '') ?></span>
                    </button>

                    <div class="repo-links">
                        <?php if ($liveUrl !== ''): ?>
                        <a href="<?= e($liveUrl) ?>" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">
                            <span><?= e($sectionMeta['liveDemoLabel'] ?? '') ?></span>
                        </a>
                        <?php endif; ?>
                        <a href="<?= e($repoUrl) ?>" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm">
                            <span><?= e($sectionMeta['viewRepoLabel'] ?? '') ?></span>
                        </a>
                    </div>
                </div>
            </div>
        </article>
        <?php endforeach; ?>
    </div>

    <?php if ($archiveRepos !== []): ?>
    <div class="repo-archive" id="repo-archive" data-reveal>
        <div class="subblock-head">
            <h3 class="subblock-title"><?= e($sectionMeta['moreHeading'] ?? '') ?></h3>
        </div>

        <div class="repo-archive-list" id="repo-archive-list">
            <?php foreach ($archiveRepos as $idx => $repo):
                $name = (string) ($repo['name'] ?? '');
                $callSign = (string) ($repo['callSign'] ?? '');
                $objective = (string) ($repo['objective'] ?? '');
                $category = (string) ($repo['category'] ?? '');
                $technologies = is_array($repo['technologies'] ?? null) ? $repo['technologies'] : [];
                $primaryTech = (string) ($technologies[0] ?? '');
                $repoUrl = 'https://github.com/' . rawurlencode($githubUser) . '/' . rawurlencode($name);
                $cloneCommand = 'git clone ' . $repoUrl . '.git';
                $isExtra = $idx >= 3;
            ?>
            <article
                class="repo-row<?= $isExtra ? ' is-collapsed-extra' : '' ?>"
                data-repo="<?= e($name) ?>"
                data-category="<?= e($category) ?>"
                <?php if ($isExtra): ?>data-archive-extra hidden<?php endif; ?>
            >
                <div class="repo-row-main">
                    <div class="repo-row-heading">
                        <h4 class="repo-row-name"><?= e($name) ?></h4>
                        <span class="mono-meta"><?= e($callSign) ?></span>
                    </div>
                    <?php if ($objective !== ''): ?>
                    <p class="repo-row-desc"><?= e($objective) ?></p>
                    <?php endif; ?>
                </div>

                <div class="repo-row-meta">
                    <span class="repo-live-badge" data-repo-meta="<?= e($name) ?>" data-fallback-lang="<?= e($primaryTech) ?>">
                        <?= e($primaryTech) ?>
                    </span>
                    <button
                        type="button"
                        class="repo-clone"
                        data-copy-text="<?= e($cloneCommand) ?>"
                        data-label-default="<?= e($sectionMeta['copyCloneLabel'] ?? '') ?>"
                        data-label-copied="<?= e($sectionMeta['copiedLabel'] ?? '') ?>"
                        data-label-failed="<?= e($sectionMeta['copyFailedLabel'] ?? '') ?>"
                    >
                        <span><?= e($sectionMeta['copyCloneLabel'] ?? '') ?></span>
                    </button>
                    <a href="<?= e($repoUrl) ?>" target="_blank" rel="noopener noreferrer" class="mono-meta repo-row-link">
                        <?= e($sectionMeta['viewRepoLabel'] ?? '') ?>
                    </a>
                </div>
            </article>
            <?php endforeach; ?>
        </div>

        <?php if (count($archiveRepos) > 3):
            $showAllText = str_replace('{count}', (string) count($archiveRepos), (string) ($sectionMeta['showAllTemplate'] ?? ''));
        ?>
        <div class="disclosure-row">
            <button
                type="button"
                class="btn btn-ghost btn-sm"
                id="repo-archive-toggle"
                aria-expanded="false"
                data-show-label="<?= e($showAllText) ?>"
                data-hide-label="<?= e($sectionMeta['showLessLabel'] ?? '') ?>"
            >
                <span><?= e($showAllText) ?></span>
            </button>
        </div>
        <?php endif; ?>
    </div>
    <?php endif; ?>

    <div
        class="card github-strip"
        id="github-live"
        data-github-user="<?= e($githubUser) ?>"
        data-connecting="<?= e($sectionMeta['activityConnecting'] ?? '') ?>"
        data-synced-prefix="<?= e($sectionMeta['activitySyncedPrefix'] ?? '') ?>"
        data-unavailable="<?= e($sectionMeta['activityUnavailable'] ?? '') ?>"
        data-unit-singular="<?= e($sectionMeta['activityCellUnitSingular'] ?? '') ?>"
        data-unit-plural="<?= e($sectionMeta['activityCellUnitPlural'] ?? '') ?>"
        data-view-label="<?= e($sectionMeta['viewRepoLabel'] ?? '') ?>"
        data-reveal
    >
        <div class="github-strip-main">
            <div>
                <span class="eyebrow"><?= e($sectionMeta['activityTitle'] ?? '') ?></span>
                <p class="mono-meta" id="github-live-status" role="status"><?= e($sectionMeta['activityConnecting'] ?? '') ?></p>
            </div>

            <div class="github-profile-stats">
                <div class="github-mini-stat">
                    <strong id="gh-stat-repos">--</strong>
                    <span><?= e($statsLabels['repos'] ?? '') ?></span>
                </div>
                <div class="github-mini-stat">
                    <strong id="gh-stat-followers">--</strong>
                    <span><?= e($statsLabels['followers'] ?? '') ?></span>
                </div>
                <div class="github-mini-stat">
                    <strong id="gh-stat-events">--</strong>
                    <span><?= e($statsLabels['events'] ?? '') ?></span>
                </div>
            </div>
        </div>

        <div class="github-strip-visual">
            <div
                class="github-heatmap-12w"
                id="github-contribution-grid"
                role="img"
                aria-label="<?= e($sectionMeta['activityTitle'] ?? '') ?>"
            ></div>
            <div class="github-legend" aria-hidden="true">
                <span><?= e($sectionMeta['activityLegendLess'] ?? '') ?></span>
                <i data-level="0"></i><i data-level="1"></i><i data-level="2"></i><i data-level="3"></i><i data-level="4"></i>
                <span><?= e($sectionMeta['activityLegendMore'] ?? '') ?></span>
            </div>
        </div>
    </div>
</section>
