// v-reveal — fades an element up the first time it scrolls into view.
//
// Usage: v-reveal, or v-reveal="{ delay: 120 }" to stagger (delay in ms).
// Content is shown immediately when the visitor prefers reduced motion.

let observer = null;

function prefersReducedMotion() {
    return window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;
}

function watch(el) {
    observer ??= new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) {
                    return;
                }

                entry.target.classList.add('is-revealed');
                observer.unobserve(entry.target);
            });
        },
        { threshold: 0.08, rootMargin: '0px 0px -5% 0px' },
    );

    observer.observe(el);
}

export default {
    mounted(el, binding) {
        el.classList.add('reveal');

        if (binding.value?.delay) {
            el.style.setProperty('--reveal-delay', `${binding.value.delay}ms`);
        }

        if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
            el.classList.add('is-revealed');
            return;
        }

        watch(el);
    },

    unmounted(el) {
        observer?.unobserve(el);
    },
};
