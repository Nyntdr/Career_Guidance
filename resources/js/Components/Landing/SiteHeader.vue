<script setup>
import BrandMark from '@/Components/Landing/BrandMark.vue';
import { scrollToSection, scrollToTop } from '@/lib/anchors';
import { Link } from '@inertiajs/vue3';
import { onBeforeUnmount, onMounted, ref } from 'vue';

defineProps({
    siteName: {
        type: String,
        required: true,
    },
    // In-page anchors: [{ label, href }]
    links: {
        type: Array,
        default: () => [],
    },
    loginHref: {
        type: String,
        default: null,
    },
    // Primary call to action: { href, label }
    primary: {
        type: Object,
        default: null,
    },
});

const mobileOpen = ref(false);
const scrolled = ref(false);

const desktop = window.matchMedia('(min-width: 1024px)');

function updateScrolled() {
    scrolled.value = window.scrollY > 8;
}

function onViewportChange(event) {
    if (event.matches) {
        mobileOpen.value = false;
    }
}

function onKeydown(event) {
    if (event.key === 'Escape') {
        mobileOpen.value = false;
    }
}

function onHomeClick(event) {
    mobileOpen.value = false;
    scrollToTop(event);
}

function onMobileLinkClick(event) {
    mobileOpen.value = false;
    scrollToSection(event);
}

onMounted(() => {
    updateScrolled();

    window.addEventListener('scroll', updateScrolled, { passive: true });
    desktop.addEventListener('change', onViewportChange);
    document.addEventListener('keydown', onKeydown);
});

onBeforeUnmount(() => {
    window.removeEventListener('scroll', updateScrolled);
    desktop.removeEventListener('change', onViewportChange);
    document.removeEventListener('keydown', onKeydown);
});
</script>

<template>
    <header
        class="sticky top-0 z-40 border-b bg-white/90 backdrop-blur-md transition-[border-color,box-shadow] duration-200"
        :class="scrolled || mobileOpen
            ? 'border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.04)]'
            : 'border-transparent'"
    >
        <div class="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-6 lg:h-[72px] lg:px-8">
            <a
                href="/"
                class="flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                :aria-label="`${siteName} home`"
                @click="onHomeClick"
            >
                <BrandMark :name="siteName" />
                <span class="text-[17px] font-semibold tracking-tight text-slate-900">{{ siteName }}</span>
            </a>

            <nav class="hidden items-center gap-1 lg:flex" aria-label="Main">
                <a
                    v-for="link in links"
                    :key="link.href"
                    :href="link.href"
                    class="rounded-md px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                    @click="scrollToSection"
                >
                    {{ link.label }}
                </a>
            </nav>

            <div class="hidden items-center gap-2 lg:flex">
                <Link
                    v-if="loginHref"
                    :href="loginHref"
                    class="rounded-md px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                    Log in
                </Link>

                <Link v-if="primary" :href="primary.href" class="btn btn-primary px-4 py-2 text-sm">
                    {{ primary.label }}
                </Link>
            </div>

            <button
                type="button"
                class="inline-flex h-10 w-10 items-center justify-center rounded-md text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 lg:hidden"
                :aria-expanded="mobileOpen"
                aria-controls="mobile-menu"
                :aria-label="mobileOpen ? 'Close menu' : 'Open menu'"
                @click="mobileOpen = !mobileOpen"
            >
                <svg v-if="!mobileOpen" class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M4 7h16M4 12h16M4 17h16" />
                </svg>
                <svg v-else class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M6 6l12 12M18 6L6 18" />
                </svg>
            </button>
        </div>

        <Transition
            enter-active-class="transition duration-200 ease-out"
            enter-from-class="-translate-y-2 opacity-0"
            enter-to-class="translate-y-0 opacity-100"
            leave-active-class="transition duration-150 ease-in"
            leave-from-class="opacity-100"
            leave-to-class="-translate-y-2 opacity-0"
        >
            <div v-show="mobileOpen" id="mobile-menu" class="border-t border-slate-200 lg:hidden">
                <nav class="mx-auto max-w-6xl px-5 py-4 sm:px-6" aria-label="Mobile">
                    <a
                        v-for="link in links"
                        :key="link.href"
                        :href="link.href"
                        class="-mx-3 block rounded-md px-3 py-3 text-base font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                        @click="onMobileLinkClick"
                    >
                        {{ link.label }}
                    </a>

                    <div
                        v-if="loginHref || primary"
                        class="mt-4 grid gap-3 border-t border-slate-200 pt-4 sm:grid-cols-2"
                    >
                        <Link
                            v-if="loginHref"
                            :href="loginHref"
                            class="btn btn-secondary"
                            @click="mobileOpen = false"
                        >
                            Log in
                        </Link>

                        <Link
                            v-if="primary"
                            :href="primary.href"
                            class="btn btn-primary"
                            @click="mobileOpen = false"
                        >
                            {{ primary.label }}
                        </Link>
                    </div>
                </nav>
            </div>
        </Transition>
    </header>
</template>
