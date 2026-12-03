<?php
declare(strict_types=1);

$site = $portfolioData['site'] ?? [];
?>
<footer class="site-footer">
    <div class="container footer-inner">
        <a href="#home" class="brand-logo">
            <?= e($site['brand'] ?? 'DASMEDS') ?><span><?= e($site['brandDot'] ?? '.') ?></span>
        </a>
        <p class="mono-meta">
            <?= e($site['copyright'] ?? '') ?> · <?= e($site['year'] ?? date('Y')) ?>
        </p>
        <a href="#home" class="btn btn-ghost btn-sm">Back to top</a>
    </div>
</footer>
</div>
<script src="/build/main.js"></script>
</body>
</html>
