import { onBeforeUnmount, onMounted, ref, unref } from 'vue';

/**
 * Becomes true once the target element has entered the viewport (fires once).
 * Used to start the small in-component animations such as bars and rings.
 */
export function useInView(target, options = {}) {
    const inView = ref(false);
    let observer = null;

    onMounted(() => {
        const el = unref(target);

        if (
            !el
            || typeof IntersectionObserver === 'undefined'
            || window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
        ) {
            inView.value = true;
            return;
        }

        observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) {
                    return;
                }

                inView.value = true;
                observer.disconnect();
            },
            { threshold: 0.25, ...options },
        );

        observer.observe(el);
    });

    onBeforeUnmount(() => observer?.disconnect());

    return inView;
}
