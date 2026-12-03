<?php
declare(strict_types=1);

$sectionMeta = $portfolioData['sections']['work'] ?? [];
$repositories = $portfolioData['repositories'] ?? [];
$githubUser = $portfolioData['site']['githubUsername'] ?? 'dasMeds';

$techFilters = [];
foreach ($repositories as $repo) {
    foreach ($repo['technologies'] ?? [] as $tech) {
        $techFilters[(string) $tech] = ($techFilters[(string) $tech] ?? 0) + 1;
    }
}
?>
<section id="github-projects" class="section container">
    <header class="section-header" data-reveal>
        <div class="section-header-main">
            <span class="eyebrow"><?= e($sectionMeta['label'] ?? '02 / SELECTED WORK') ?></span>
            <h2 class="section-title"><?= e($sectionMeta['title'] ?? 'Software & Repositories') ?></h2>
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
                <span>GitHub @<?= e($githubUser) ?></span>
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
                    <path d="M4 12 12 4M6 4h6v6" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            </a>
        </div>
    </header>

    <div class="card github-telemetry" id="github-live" data-github-user="<?= e($githubUser) ?>" data-reveal>
        <div class="github-telemetry-head">
            <div>
                <span class="eyebrow"><?= e($sectionMeta['githubTitle'] ?? 'GitHub Telemetry') ?></span>
                <h3>Recent Public Activity</h3>
            </div>
            <div class="github-profile-stats">
                <div class="github-mini-stat">
                    <strong id="gh-stat-repos">--</strong>
                    <span>Public Repos</span>
                </div>
                <div class="github-mini-stat">
                    <strong id="gh-stat-followers">--</strong>
                    <span>Followers</span>
                </div>
                <div class="github-mini-stat">
                    <strong id="gh-stat-following">--</strong>
                    <span>Following</span>
                </div>
            </div>
        </div>

        <div class="github-heatmap-scroll">
            <div
                class="github-heatmap"
                id="github-contribution-grid"
                role="img"
                aria-label="Heatmap of recent public GitHub activity"
            ></div>
        </div>

        <div class="github-telemetry-foot">
            <p class="mono-meta" id="github-live-status" role="status">Connecting to GitHub…</p>
            <div class="github-legend" aria-label="Activity levels: less to more">
                <span>Less</span>
                <i data-level="0"></i><i data-level="1"></i><i data-level="2"></i><i data-level="3"></i><i data-level="4"></i>
                <span>More</span>
            </div>
        </div>
    </div>

    <div class="work-controls" data-reveal>
        <div class="filter-bar" id="repo-filters" role="group" aria-label="Filter curated projects by technology">
            <button type="button" class="pill is-active" data-repo-filter="all" aria-pressed="true">
                <span>All</span>
                <span class="pill-count"><?= sprintf('%02d', count($repositories)) ?></span>
            </button>
            <?php foreach ($techFilters as $tech => $count): ?>
            <button type="button" class="pill" data-repo-filter="<?= e($tech) ?>" aria-pressed="false">
                <span><?= e($tech) ?></span>
                <span class="pill-count"><?= sprintf('%02d', $count) ?></span>
            </button>
            <?php endforeach; ?>
        </div>
        <span class="mono-meta" id="repo-count-status"><?= sprintf('%02d', count($repositories)) ?> FEATURED</span>
    </div>

    <div class="repo-grid" id="repo-grid">
        <?php foreach ($repositories as $index => $repo):
            $name = (string) ($repo['name'] ?? '');
            $callSign = (string) ($repo['callSign'] ?? '');
            $objective = (string) ($repo['objective'] ?? '');
            $technologies = is_array($repo['technologies'] ?? null) ? $repo['technologies'] : [];
            $repoUrl = 'https://github.com/' . rawurlencode($githubUser) . '/' . rawurlencode($name);
            $cloneCommand = 'git clone ' . $repoUrl . '.git';
        ?>
        <article
            class="card repo-card"
            data-repo="<?= e($name) ?>"
            data-techs="<?= e(implode('|', $technologies)) ?>"
            data-reveal
        >
            <div>
                <div class="repo-card-top">
                    <span class="repo-index"><?= sprintf('%02d', $index + 1) ?> / <?= e($callSign) ?></span>
                    <span class="repo-live-badge" data-repo-meta="<?= e($name) ?>"></span>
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
                        aria-label="Copy git clone command for <?= e($name) ?>"
                    >
                        <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
                            <rect x="5" y="5" width="9" height="9" rx="1"/>
                            <path d="M11 5V3H3v8h2"/>
                        </svg>
                        <span>Copy clone</span>
                    </button>

                    <a
                        href="<?= e($repoUrl) ?>"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="btn btn-ghost btn-sm"
                    >
                        <span>View Repo</span>
                        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
                            <path d="M4 12 12 4M6 4h6v6" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </a>
                </div>
            </div>
        </article>
        <?php endforeach; ?>
    </div>

    <div class="live-repos-block" id="live-repos-block" hidden>
        <div class="live-repos-heading">
            <h3><?= e($sectionMeta['liveReposTitle'] ?? 'Recent Public Repositories') ?></h3>
            <span class="mono-meta">LIVE FROM GITHUB API</span>
        </div>
        <div class="live-repos-grid" id="live-repos-grid"></div>
    </div>
</section>
