<?php
declare(strict_types=1);

$about = $portfolioData['about'] ?? [];
$image = $about['image'] ?? [];
$principles = $about['principles'] ?? [];
$stacks = $about['stacks'] ?? [];
?>
<section id="about" class="section container">
    <header class="section-header" data-reveal>
        <div class="section-header-main">
            <span class="eyebrow"><?= e($about['label'] ?? '01 / PROFILE') ?></span>
            <h2 class="section-title"><?= e($about['title'] ?? 'About') ?></h2>
        </div>
        <div class="section-header-aside">
            <span class="mono-meta"><?= e($portfolioData['site']['monogram'] ?? 'PKM') ?> / DOSSIER</span>
        </div>
    </header>

    <div class="about-layout">
        <div class="about-content" data-reveal>
            <h3 class="about-headline"><?= e($about['headline'] ?? '') ?></h3>
            <div class="about-prose">
                <?php foreach ($about['paragraphs'] ?? [] as $paragraph): ?>
                <p><?= e($paragraph) ?></p>
                <?php endforeach; ?>
            </div>

            <div class="stack-grid">
                <?php foreach ($stacks as $group): ?>
                <div class="card stack-card">
                    <h4 class="stack-card-title"><?= e($group['category'] ?? '') ?></h4>
                    <ul class="stack-items">
                        <?php foreach ($group['items'] ?? [] as $item): ?>
                        <li class="stack-chip">
                            <?php if (!empty($item['icon'])): ?>
                            <img src="<?= e($item['icon']) ?>" alt="" width="16" height="16" loading="lazy" decoding="async">
                            <?php endif; ?>
                            <span><?= e($item['name'] ?? '') ?></span>
                        </li>
                        <?php endforeach; ?>
                    </ul>
                </div>
                <?php endforeach; ?>
            </div>
        </div>

        <aside class="about-portrait-col" data-reveal>
            <figure class="portrait-frame">
                <img
                    src="<?= e($image['src'] ?? '/images/profile-picture.jpg') ?>"
                    alt="<?= e($image['alt'] ?? 'Profile portrait') ?>"
                    width="800"
                    height="1000"
                    loading="lazy"
                    decoding="async"
                >
                <figcaption class="portrait-caption">
                    <span><?= e($image['caption'] ?? '') ?></span>
                    <span><?= e($image['tag'] ?? '') ?></span>
                </figcaption>
            </figure>
        </aside>
    </div>

    <?php if (!empty($principles)): ?>
    <div class="principles-marquee" aria-hidden="true">
        <div class="marquee-track">
            <?php for ($loop = 0; $loop < 2; $loop++): ?>
            <div class="marquee-segment">
                <?php foreach ($principles as $principle): ?>
                <span><?= e($principle) ?></span>
                <span class="marquee-sep">/</span>
                <?php endforeach; ?>
            </div>
            <?php endfor; ?>
        </div>
    </div>
    <?php endif; ?>
</section>
