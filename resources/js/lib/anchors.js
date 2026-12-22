export function prefersReducedMotion() {
    return window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;
}

/**
 * Smooth-scrolls to the section targeted by an in-page anchor link ("#id").
 * Leaves every other link to the browser.
 */
export function scrollToSection(event) {
    const href = event.currentTarget?.getAttribute('href') ?? '';

    if (!href.startsWith('#') || href.length < 2) {
        return;
    }

    const target = document.getElementById(href.slice(1));

    if (!target) {
        return;
    }

    event.preventDefault();

    target.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
    });

    // Keep Inertia's history state intact; only reflect the section in the URL.
    history.replaceState(history.state, '', href);
}

// "Home" on a single-page site: scroll back to the top instead of reloading.
export function scrollToTop(event) {
    event?.preventDefault();

    window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
}
