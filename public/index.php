<?php
declare(strict_types=1);

$requestPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';

if ($requestPath === '/admin') {
    require __DIR__ . '/admin.php';
    exit;
}
if (str_starts_with($requestPath, '/api/admin/')) {
    require __DIR__ . '/../includes/admin-handler.php';
    exit;
}
if ($requestPath === '/api/contact') {
    require __DIR__ . '/../includes/contact-handler.php';
    exit;
}
if ($requestPath === '/health') {
    header('Content-Type: application/json');
    echo '{"status":"ok"}';
    exit;
}

$sectionRedirects = [
    '/about' => '/#about',
    '/experience' => '/#experience',
    '/portfolio' => '/#github-projects',
    '/contact' => '/#contact',
];
if (isset($sectionRedirects[$requestPath])) {
    header('Location: ' . $sectionRedirects[$requestPath], true, 302);
    exit;
}

if ($requestPath !== '/' && $requestPath !== '/index.php') {
    http_response_code(404);
    echo 'Not found';
    exit;
}

require __DIR__ . '/../includes/header.php';
require __DIR__ . '/../includes/nav.php';
require __DIR__ . '/../includes/orb.php';
?>
<div class="site-shell" id="page-wrapper">
    <main id="main-content">
        <?php
        require __DIR__ . '/../includes/sections/hero.php';
        require __DIR__ . '/../includes/sections/work.php';
        require __DIR__ . '/../includes/sections/about.php';
        require __DIR__ . '/../includes/sections/experience.php';
        require __DIR__ . '/../includes/sections/showcase.php';
        require __DIR__ . '/../includes/sections/certifications.php';
        require __DIR__ . '/../includes/sections/contact.php';
        ?>
    </main>
    <?php require __DIR__ . '/../includes/modals/lightbox.php'; ?>
<?php require __DIR__ . '/../includes/footer.php'; ?>
