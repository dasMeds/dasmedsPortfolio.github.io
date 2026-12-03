<?php
declare(strict_types=1);

$about = $portfolioData['about'] ?? [];
$site = $portfolioData['site'] ?? [];
$image = $about['image'] ?? [];
$stacks = $about['stacks'] ?? [];
?>
<section id="about" class="section container">
    <header class="section-header" data-reveal>
        <div class="section-header-main">
            <span class="eyebrow"><?= e($about['label'] ?? '') ?></span>
            <h2 class="section-title"><?= e($about['title'] ?? '') ?></h2>
        </div>
        <div class="section-header-aside">
            <span class="mono-meta"><?= e($site['monogram'] ?? '') ?> / <?= e($about['dossierTag'] ?? '') ?></span>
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

            <div class="stack-columns">
                <?php foreach ($stacks as $group): ?>
                <div class="stack-group">
                    <h4 class="stack-group-title"><?= e($group['category'] ?? '') ?></h4>
                    <ul class="stack-list">
                        <?php foreach ($group['items'] ?? [] as $item): ?>
                        <li class="stack-item">
                            <?php if (!empty($item['icon'])): ?>
                            <img
                                src="<?= e($item['icon']) ?>"
                                alt=""
                                width="16"
                                height="16"
                                loading="lazy"
                                decoding="async"
                                class="<?= !empty($item['monoIcon']) ? 'is-mono-icon' : '' ?>"
                            >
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
                    src="<?= e($image['src'] ?? '') ?>"
                    alt="<?= e($image['alt'] ?? '') ?>"
                    width="1080"
                    height="810"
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
</section>
