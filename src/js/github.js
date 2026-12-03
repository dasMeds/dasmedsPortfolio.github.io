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

const renderContributions = (grid, events) => {
    const today = new Date();
    const end = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));
    const start = new Date(end);
    start.setUTCDate(start.getUTCDate() - end.getUTCDay() - 52 * 7);
    const activityByDate = new Map();

    events.forEach(event => {
        if (!event.created_at) return;
        const key = event.created_at.slice(0, 10);
        activityByDate.set(key, (activityByDate.get(key) || 0) + 1);
    });

    const fragment = document.createDocumentFragment();
    for (let index = 0; index < 53 * 7; index += 1) {
        const date = new Date(start);
        date.setUTCDate(start.getUTCDate() + index);
        const count = activityByDate.get(dateKey(date)) || 0;
        const cell = document.createElement('span');
        cell.dataset.level = String(getActivityLevel(count));
        cell.title = `${count} public ${count === 1 ? 'activity' : 'activities'} on ${formatDate(date)}`;
        cell.setAttribute('aria-hidden', 'true');
        fragment.append(cell);
    }
    grid.replaceChildren(fragment);
};

const hydrateCuratedRepos = repos => {
    const byName = new Map(repos.map(repo => [repo.name.toLowerCase(), repo]));
    document.querySelectorAll('.repo-live-badge[data-repo-meta]').forEach(badge => {
        const name = (badge.dataset.repoMeta || '').toLowerCase();
        const match = byName.get(name);
        if (!match) return;
        const parts = [];
        if (match.language) parts.push(match.language);
        parts.push(`★ ${match.stargazers_count ?? 0}`);
        badge.textContent = parts.join(' · ');
    });
};

const renderLiveRepos = repos => {
    const block = document.querySelector('#live-repos-block');
    const grid = document.querySelector('#live-repos-grid');
    if (!block || !grid || !repos.length) return;

    const curatedNames = new Set(
        [...document.querySelectorAll('.repo-card[data-repo]')].map(card => (card.dataset.repo || '').toLowerCase())
    );

    const recent = repos
        .filter(repo => !repo.fork && !curatedNames.has(repo.name.toLowerCase()))
        .slice(0, 4);

    if (!recent.length) return;

    const fragment = document.createDocumentFragment();
    recent.forEach(repo => {
        const card = document.createElement('a');
        card.className = 'card live-repo-item';
        card.href = repo.html_url;
        card.target = '_blank';
        card.rel = 'noopener noreferrer';

        const top = document.createElement('div');
        const title = document.createElement('h4');
        title.textContent = repo.name;
        const desc = document.createElement('p');
        desc.textContent = repo.description || 'Public GitHub repository.';
        top.append(title, desc);

        const meta = document.createElement('div');
        meta.className = 'live-repo-meta';
        const lang = document.createElement('span');
        lang.textContent = repo.language || 'Code';
        const stars = document.createElement('span');
        stars.textContent = `★ ${repo.stargazers_count ?? 0}`;
        meta.append(lang, stars);

        card.append(top, meta);
        fragment.append(card);
    });

    grid.replaceChildren(fragment);
    block.hidden = false;
};

export function initLiveGithub() {
    const panel = document.querySelector('#github-live');
    if (!panel) return;

    const username = panel.dataset.githubUser;
    const status = panel.querySelector('#github-live-status');
    const grid = panel.querySelector('#github-contribution-grid');
    const reposStat = document.querySelector('#gh-stat-repos');
    const followersStat = document.querySelector('#gh-stat-followers');
    const followingStat = document.querySelector('#gh-stat-following');
    if (!username || !status || !grid) return;

    const headers = { Accept: 'application/vnd.github+json' };
    const encodedUser = encodeURIComponent(username);

    const update = async () => {
        status.textContent = 'Connecting to GitHub…';
        try {
            const [eventsRes, userRes, reposRes] = await Promise.all([
                fetch(`https://api.github.com/users/${encodedUser}/events/public?per_page=100`, { headers, cache: 'no-store' }),
                fetch(`https://api.github.com/users/${encodedUser}`, { headers, cache: 'no-store' }),
                fetch(`https://api.github.com/users/${encodedUser}/repos?sort=updated&per_page=12`, { headers, cache: 'no-store' })
            ]);

            if (userRes.ok) {
                const profile = await userRes.json();
                if (reposStat && Number.isFinite(profile.public_repos)) reposStat.textContent = String(profile.public_repos);
                if (followersStat && Number.isFinite(profile.followers)) followersStat.textContent = String(profile.followers);
                if (followingStat && Number.isFinite(profile.following)) followingStat.textContent = String(profile.following);
            }

            if (reposRes.ok) {
                const repos = await reposRes.json();
                if (Array.isArray(repos)) {
                    hydrateCuratedRepos(repos);
                    renderLiveRepos(repos);
                }
            }

            if (!eventsRes.ok) throw new Error(`GitHub returned HTTP ${eventsRes.status}.`);
            const events = await eventsRes.json();
            if (!Array.isArray(events)) throw new Error('Unexpected GitHub activity response.');

            renderContributions(grid, events);
            status.textContent = `Latest public activity · synced ${new Date().toLocaleTimeString()}`;
        } catch (error) {
            console.warn('GitHub live telemetry unavailable:', error);
            renderContributions(grid, []);
            status.textContent = `GitHub live sync unavailable (${error.message})`;
        }
    };

    update();
    window.setInterval(update, 5 * 60 * 1000);
}
