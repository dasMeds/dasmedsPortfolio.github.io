<?php
declare(strict_types=1);

$site = $portfolioData['site'] ?? [];
$nav = $portfolioData['navigation'] ?? [];
$links = $nav['links'] ?? [];
$socials = $portfolioData['contact']['socials'] ?? [];
$resumeHref = $portfolioData['resume'] ?? '';
$jsPath = __DIR__ . '/../public/build/main.js';
$jsVersion = is_file($jsPath) ? (string) filemtime($jsPath) : '1';
?>
<footer class="site-footer">
    <div class="container">
        <div class="footer-top">
            <div class="footer-brand-block">
                <a href="#home" class="brand-logo">
                    <?= e($site['brand'] ?? '') ?><span><?= e($site['brandDot'] ?? '') ?></span>
                </a>
                <p class="footer-closing"><?= e($site['closingLine'] ?? '') ?></p>
            </div>

            <div class="footer-nav-columns">
                <ul class="footer-links">
                    <?php foreach ($links as $link): ?>
                    <li><a href="<?= e($link['href'] ?? '#home') ?>"><?= e($link['label'] ?? '') ?></a></li>
                    <?php endforeach; ?>
                    <?php if ($resumeHref !== ''): ?>
                    <li><a href="<?= e($resumeHref) ?>" download><?= e($nav['resumeLabel'] ?? '') ?></a></li>
                    <?php endif; ?>
                </ul>

                <ul class="footer-links">
                    <?php foreach ($socials as $social): ?>
                    <li>
                        <a href="<?= e($social['url'] ?? '#') ?>" target="_blank" rel="noopener noreferrer">
                            <?= e($social['name'] ?? '') ?> ↗
                        </a>
                    </li>
                    <?php endforeach; ?>
                </ul>
            </div>
        </div>

        <div class="footer-bottom">
            <p class="mono-meta">
                © <?= e($site['year'] ?? date('Y')) ?> <?= e($site['copyright'] ?? '') ?> · <?= e($site['locationShort'] ?? '') ?>
            </p>
            <a href="#home" class="mono-meta footer-top-link"><?= e($site['backToTop'] ?? '') ?></a>
        </div>
    </div>
</footer>
</div>
<script src="/build/main.js?v=<?= e($jsVersion) ?>"></script>
</body>
</html>
