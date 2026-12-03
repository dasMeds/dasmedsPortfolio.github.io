<?php
declare(strict_types=1);

$sectionMeta = $portfolioData['sections']['contact'] ?? [];
$contact = $portfolioData['contact'] ?? [];
$form = $contact['form'] ?? [];
$email = (string) ($contact['email'] ?? '');
$socials = $contact['socials'] ?? [];
?>
<section id="contact" class="section container">
    <header class="section-header" data-reveal>
        <div class="section-header-main">
            <span class="eyebrow"><?= e($sectionMeta['label'] ?? '06 / CONTACT') ?></span>
            <h2 class="section-title"><?= e($sectionMeta['title'] ?? 'Have a project in mind?') ?></h2>
            <?php if (!empty($sectionMeta['subtitle'])): ?>
            <p class="section-subtitle"><?= e($sectionMeta['subtitle']) ?></p>
            <?php endif; ?>
        </div>
        <div class="section-header-aside">
            <span class="mono-meta"><?= e($contact['location'] ?? '') ?></span>
        </div>
    </header>

    <div class="contact-grid">
        <div class="contact-info" data-reveal>
            <div class="card contact-email-box">
                <span class="mono-meta">Direct Email</span>
                <div class="contact-email-row">
                    <a href="mailto:<?= e($email) ?>" class="contact-email-link"><?= e($email) ?></a>
                    <button
                        type="button"
                        class="btn btn-ghost btn-sm"
                        id="copy-email-btn"
                        data-copy-text="<?= e($email) ?>"
                        aria-label="Copy email address <?= e($email) ?>"
                    >
                        <span>Copy</span>
                    </button>
                </div>
            </div>

            <div>
                <p class="eyebrow">Social Channels</p>
                <div class="social-list">
                    <?php foreach ($socials as $social): ?>
                    <a
                        href="<?= e($social['url'] ?? '#') ?>"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="social-link"
                    >
                        <span class="social-link-left">
                            <?= social_icon_svg((string) ($social['icon'] ?? '')) ?>
                            <span>
                                <strong><?= e($social['name'] ?? '') ?></strong>
                                <span class="mono-meta"> · <?= e($social['handle'] ?? '') ?></span>
                            </span>
                        </span>
                        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
                            <path d="M4 12 12 4M6 4h6v6" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </a>
                    <?php endforeach; ?>
                </div>
            </div>
        </div>

        <div class="card contact-form-card" data-reveal>
            <form class="contact-form" id="contact-form" action="/api/contact" method="POST" novalidate>
                <div class="form-field">
                    <label for="contact-name"><?= e($form['nameLabel'] ?? 'Name') ?></label>
                    <input
                        type="text"
                        id="contact-name"
                        name="name"
                        required
                        maxlength="100"
                        autocomplete="name"
                        placeholder="<?= e($form['namePlaceholder'] ?? 'Your name') ?>"
                    >
                </div>

                <div class="form-field">
                    <label for="contact-email"><?= e($form['emailLabel'] ?? 'Email') ?></label>
                    <input
                        type="email"
                        id="contact-email"
                        name="email"
                        required
                        maxlength="254"
                        autocomplete="email"
                        placeholder="<?= e($form['emailPlaceholder'] ?? 'you@example.com') ?>"
                    >
                </div>

                <div class="form-field">
                    <label for="contact-message"><?= e($form['messageLabel'] ?? 'Message') ?></label>
                    <textarea
                        id="contact-message"
                        name="message"
                        required
                        maxlength="5000"
                        placeholder="<?= e($form['messagePlaceholder'] ?? 'How can I help?') ?>"
                    ></textarea>
                </div>

                <p class="form-feedback" id="contact-feedback" role="status" aria-live="polite"></p>

                <div>
                    <button type="submit" class="btn btn-primary" id="contact-submit">
                        <span><?= e($form['submitLabel'] ?? 'Send Message') ?></span>
                    </button>
                </div>
            </form>
        </div>
    </div>
</section>
