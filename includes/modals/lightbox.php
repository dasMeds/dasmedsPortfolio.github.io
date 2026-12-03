<?php
declare(strict_types=1);
?>
<div id="poster-modal" class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" aria-hidden="true">
    <div class="modal-backdrop"></div>
    <div class="modal-dialog" tabindex="-1">
        <button class="modal-close close-modal" type="button" aria-label="Close modal">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                <path d="m18 6-12 12M6 6l12 12" stroke-linecap="round"/>
            </svg>
        </button>

        <div class="modal-media">
            <img id="modal-img" src="" alt="">
        </div>

        <div class="modal-aside">
            <div>
                <p class="eyebrow" id="modal-serial"></p>
                <h3 class="timeline-role" id="modal-title">Title</h3>
                <p class="section-subtitle" id="modal-desc"></p>

                <dl class="modal-specs">
                    <div>
                        <dt id="modal-spec-label-one">TOOLS</dt>
                        <dd id="modal-spec-value-one"></dd>
                    </div>
                    <div>
                        <dt id="modal-spec-label-two">CATEGORY</dt>
                        <dd id="modal-spec-value-two"></dd>
                    </div>
                </dl>
            </div>

            <div class="modal-actions">
                <div class="filter-bar">
                    <button class="btn btn-ghost btn-sm modal-previous" type="button" aria-label="Previous item">Prev</button>
                    <button class="btn btn-ghost btn-sm modal-next" type="button" aria-label="Next item">Next</button>
                </div>
                <a class="btn btn-primary btn-sm" id="modal-external-link" href="#" target="_blank" rel="noopener noreferrer" hidden>
                    <span>Verify / Open</span>
                </a>
            </div>
        </div>
    </div>
</div>
