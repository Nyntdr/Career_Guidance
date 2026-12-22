import { ref } from 'vue';

const isDark = ref(false);
const STORAGE_KEY = 'career-guide-theme';

function applyDark(value) {
    isDark.value = value;
    document.documentElement.classList.toggle('dark', value);
}

function initTheme() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored !== null) {
        applyDark(stored === 'dark');
    } else {
        applyDark(window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
}

function toggleDark() {
    const root = document.documentElement;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

    if (!reduce) {
        root.classList.add('theme-transition');
    }

    applyDark(!isDark.value);
    localStorage.setItem(STORAGE_KEY, isDark.value ? 'dark' : 'light');

    if (!reduce) {
        window.setTimeout(() => root.classList.remove('theme-transition'), 350);
    }
}

initTheme();

export function useDarkMode() {
    return { isDark, toggleDark };
}
