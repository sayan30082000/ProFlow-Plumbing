/** Shared between the opening title (SiteIntro) and anything heavy that should wait until it has gone. */
export const INTRO_DONE = 'pf-intro-done';

/** True while the opening title panel still covers the page. */
export const introCovering = () => typeof document !== 'undefined' && document.documentElement.classList.contains('intro-busy');
