const WEEKS_SHOWN = 12;

const formatDate = date => new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC'
}).format(date);

const dateKey = date => date.toISOString().slice(0, 10);

const getActivityLevel = count => {
    if (!count) return 0;
    if (count === 1) return 1;
    if (count <= 3) return 2;
    if (count <= 6) return 3;
    return 4;
};

const renderTwelveWeekStrip = (grid, events, singularUnit, pluralUnit) => {
    const today = new Date();
    const end = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));
    const start = new Date(end);
    start.setUTCDate(start.getUTCDate() - end.getUTCDay() - (WEEKS_SHOWN - 1) * 7);

    const activityByDate = new Map();
    events.forEach(event => {
        if (!event.created_at) return;
        const key = event.created_at.slice(0, 10);
        activityByDate.set(key, (activityByDate.get(key) || 0) + 1);
    });

    const totalCells = WEEKS_SHOWN * 7;
    const fragment = document.createDocumentFragment();
    for (let index = 0; index < totalCells; index += 1) {
        const date = new Date(start);
        date.setUTCDate(start.getUTCDate() + index);
        if (date > end) {
            const spacer = document.createElement('span');
            spacer.dataset.level = '0';
            spacer.setAttribute('aria-hidden', 'true');
            fragment.append(spacer);
            continue;
        }
        const count = activityByDate.get(dateKey(date)) || 0;
        const cell = document.createElement('span');
        cell.dataset.level = String(getActivityLevel(count));
        const unit = count === 1 ? singularUnit : pluralUnit;
        cell.title = `${count} ${unit} ${formatDate(date)}`;
        cell.setAttribute('aria-hidden', 'true');
        fragment.append(cell);
    }
    grid.replaceChildren(fragment);
};

const hydrateCuratedBadges = repos => {
    const byName = new Map(repos.map(repo => [repo.name.toLowerCase(), repo]));
    document.querySelectorAll('.repo-live-badge[data-repo-meta]').forEach(badge => {
        const name = (badge.dataset.repoMeta || '').toLowerCase();
        const fallbackLang = badge.dataset.fallbackLang || '';
        const match = byName.get(name);
        const lang = match?.language || fallbackLang;
        const stars = Number(match?.stargazers_count ?? 0);
        const parts = [];
        if (lang) parts.push(lang);
        parts.push(`★ ${stars}`);
        badge.textContent = parts.join(' · ');
    });
};

const appendUncataloguedRepos = (repos, excludedSet, viewLabel) => {
    const archiveList = document.querySelector('#repo-archive-list');
    if (!archiveList) return;

    const existingNames = new Set(
        [...document.querySelectorAll('[data-repo]')].map(el => (el.dataset.repo || '').toLowerCase())
    );

    const extras = repos.filter(repo => {
        if (!repo?.name || repo.fork) return false;
        const lower = repo.name.toLowerCase();
        return !excludedSet.has(lower) && !existingNames.has(lower);
    });

    extras.forEach(repo => {
        const row = document.createElement('article');
        row.className = 'repo-row';
        row.dataset.repo = repo.name;
        row.dataset.category = '';

        const main = document.createElement('div');
        main.className = 'repo-row-main';
        const heading = document.createElement('div');
        heading.className = 'repo-row-heading';
        const title = document.createElement('h4');
        title.className = 'repo-row-name';
        title.textContent = repo.name;
        heading.append(title);
        main.append(heading);

        const cleanDesc = (repo.description || '').trim();
        if (cleanDesc) {
            const desc = document.createElement('p');
            desc.className = 'repo-row-desc';
            desc.textContent = cleanDesc;
            main.append(desc);
        }

        const meta = document.createElement('div');
        meta.className = 'repo-row-meta';
        const badge = document.createElement('span');
        badge.className = 'repo-live-badge';
        const parts = [];
        if (repo.language) parts.push(repo.language);
        parts.push(`★ ${Number(repo.stargazers_count ?? 0)}`);
        badge.textContent = parts.join(' · ');

        const link = document.createElement('a');
        link.className = 'mono-meta repo-row-link';
        link.href = repo.html_url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = viewLabel;

        meta.append(badge, link);
        row.append(main, meta);
        archiveList.append(row);
    });
};

export function initLiveGithub() {
    const panel = document.querySelector('#github-live');
    if (!panel) return;

    const username = panel.dataset.githubUser;
    const status = panel.querySelector('#github-live-status');
    const grid = panel.querySelector('#github-contribution-grid');
    const reposStat = document.querySelector('#gh-stat-repos');
    const followersStat = document.querySelector('#gh-stat-followers');
    const eventsStat = document.querySelector('#gh-stat-events');
    if (!username || !status || !grid) return;

    const connectingText = panel.dataset.connecting || '';
    const syncedPrefix = panel.dataset.syncedPrefix || '';
    const unavailableText = panel.dataset.unavailable || '';
    const singularUnit = panel.dataset.unitSingular || '';
    const pluralUnit = panel.dataset.unitPlural || '';
    const viewLabel = panel.dataset.viewLabel || '';

    const rawExclude = window.portfolioData?.site?.githubExclude || [];
    const excludedSet = new Set(rawExclude.map(name => String(name).toLowerCase()));

    renderTwelveWeekStrip(grid, [], singularUnit, pluralUnit);
    hydrateCuratedBadges([]);

    const headers = { Accept: 'application/vnd.github+json' };
    const encodedUser = encodeURIComponent(username);

    const update = async () => {
        status.textContent = connectingText;
        try {
            const [eventsRes, userRes, reposRes] = await Promise.all([
                fetch(`https://api.github.com/users/${encodedUser}/events/public?per_page=100`, { headers, cache: 'no-store' }),
                fetch(`https://api.github.com/users/${encodedUser}`, { headers, cache: 'no-store' }),
                fetch(`https://api.github.com/users/${encodedUser}/repos?sort=updated&per_page=30`, { headers, cache: 'no-store' })
            ]);

            if (userRes.ok) {
                const profile = await userRes.json();
                if (reposStat && Number.isFinite(profile.public_repos)) reposStat.textContent = String(profile.public_repos);
                if (followersStat && Number.isFinite(profile.followers)) followersStat.textContent = String(profile.followers);
            }

            if (reposRes.ok) {
                const repos = await reposRes.json();
                if (Array.isArray(repos)) {
                    const cleanRepos = repos.filter(repo => !repo.fork && !excludedSet.has((repo.name || '').toLowerCase()));
                    hydrateCuratedBadges(cleanRepos);
                    appendUncataloguedRepos(cleanRepos, excludedSet, viewLabel);
                }
            }

            if (!eventsRes.ok) throw new Error(`HTTP ${eventsRes.status}`);
            const events = await eventsRes.json();
            if (!Array.isArray(events)) throw new Error('Invalid payload');

            if (eventsStat) eventsStat.textContent = String(events.length);
            renderTwelveWeekStrip(grid, events, singularUnit, pluralUnit);
            status.textContent = `${syncedPrefix} ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
        } catch {
            status.textContent = unavailableText;
        }
    };

    update();
    window.setInterval(update, 5 * 60 * 1000);
}
