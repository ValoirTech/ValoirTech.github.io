/* ValoirTech — Pierre Telfort. Public demo URLs; no third-party embeds on load. */
(() => {
    'use strict';

    const config = window.ValoirTechDemos || {};
    const pageId = document.body.dataset.project;

    // Reject credentials, executable schemes, protocol-relative and traversing paths.
    function safeUrl(value, allowLocal = false) {
        if (typeof value !== 'string' || !value.trim()) return null;
        const text = value.trim();
        if (allowLocal && /^resources\/videos\/[a-zA-Z0-9_-]+\.mp4$/i.test(text)) {
            return pageId ? `../../${text}` : text;
        }
        try {
            const url = new URL(text);
            return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
        } catch {
            return null;
        }
    }

    document.querySelectorAll('[data-card-demo]').forEach((link) => {
        const entry = config[link.dataset.cardDemo] || {};
        const label = safeUrl(entry.liveUrl) ? 'View live demo' : safeUrl(entry.videoUrl, true) ? 'Watch demo' : 'View showcase';
        link.textContent = label;
        const title = link.closest('.project-card')?.querySelector('.project-title')?.textContent.trim();
        if (title) link.setAttribute('aria-label', `${label} — ${title}`);
    });

    if (!pageId || !Object.hasOwn(config, pageId)) return;
    const entry = config[pageId];
    const live = safeUrl(entry.liveUrl);
    const video = safeUrl(entry.videoUrl, true);
    const isLocalVideo = video?.startsWith('../../resources/videos/') || false;

    function configureLink(selector, url) {
        const link = document.querySelector(selector);
        if (!link) return;
        if (url) link.href = url;
        else link.removeAttribute('href');
        link.hidden = !url;
    }

    configureLink('[data-live-link]', live);
    configureLink('[data-video-link]', video);
    const player = document.querySelector('[data-local-video]');
    const preview = document.querySelector('[data-demo-preview]');
    const error = document.querySelector('[data-video-error]');
    if (player) {
        player.hidden = !isLocalVideo;
        if (isLocalVideo && player.getAttribute('src') !== video) player.src = video;
        if (!isLocalVideo) player.removeAttribute('src');
        player.addEventListener('error', () => { if (error && isLocalVideo) error.hidden = false; });
        player.addEventListener('playing', () => { if (error) error.hidden = true; });
    }
    if (preview) preview.hidden = isLocalVideo;
    const status = document.querySelector('[data-demo-status]');
    const message = document.querySelector('[data-demo-message]');
    if (status) status.textContent = live ? 'Live demo available' : video ? 'Recording available' : 'Demo not published';
    if (message) {
        message.textContent = live
            ? 'The hosted application opens in a separate tab. Any configured recording remains available.'
            : video
                ? 'This is a recorded demonstration, not a live interactive app. The walkthrough below describes the main features.'
                : 'Explore the feature walkthrough below. No demo is currently published.';
    }
})();
