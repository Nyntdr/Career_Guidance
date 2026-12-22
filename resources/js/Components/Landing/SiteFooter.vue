<script setup>
import BrandMark from '@/Components/Landing/BrandMark.vue';
import { scrollToSection, scrollToTop } from '@/lib/anchors';
import { Link } from '@inertiajs/vue3';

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
    year: {
        type: Number,
        default: () => new Date().getFullYear(),
    },
});
</script>

<template>
    <footer class="border-t border-slate-200 bg-white">
        <div class="mx-auto max-w-6xl px-5 pb-10 pt-14 sm:px-6 lg:px-8 lg:pt-16">
            <div class="grid gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
                <div class="sm:col-span-2 lg:col-span-6">
                    <a
                        href="/"
                        class="inline-flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                        :aria-label="`${siteName} home`"
                        @click="scrollToTop"
                    >
                        <BrandMark :name="siteName" />
                        <span class="text-[17px] font-semibold tracking-tight text-slate-900">{{ siteName }}</span>
                    </a>

                    <p class="mt-4 max-w-sm text-sm leading-relaxed text-slate-600">
                        Helping students, graduates and job seekers in Nepal understand their
                        strengths, close skill gaps and build a practical path to the right career.
                    </p>
                </div>

                <nav class="lg:col-span-3" aria-label="Explore">
                    <h3 class="text-sm font-semibold text-slate-900">Explore</h3>
                    <ul class="mt-4 space-y-3">
                        <li v-for="link in links" :key="link.href">
                            <a
                                :href="link.href"
                                class="rounded-sm text-sm text-slate-600 transition-colors hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                                @click="scrollToSection"
                            >
                                {{ link.label }}
                            </a>
                        </li>
                    </ul>
                </nav>

                <nav v-if="primary || loginHref" class="lg:col-span-3" aria-label="Account">
                    <h3 class="text-sm font-semibold text-slate-900">Account</h3>
                    <ul class="mt-4 space-y-3">
                        <li v-if="primary">
                            <Link
                                :href="primary.href"
                                class="rounded-sm text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                            >
                                {{ primary.label }}
                            </Link>
                        </li>
                        <li v-if="loginHref">
                            <Link
                                :href="loginHref"
                                class="rounded-sm text-sm text-slate-600 transition-colors hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                            >
                                Log in
                            </Link>
                        </li>
                    </ul>
                </nav>
            </div>

            <div class="mt-12 flex flex-col gap-2 border-t border-slate-200 pt-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
                <p>&copy; {{ year }} {{ siteName }}. All rights reserved.</p>
                <a
                    href="/"
                    class="inline-flex w-fit items-center gap-1.5 rounded-sm transition-colors hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                    @click="scrollToTop"
                >
                    Back to top
                </a>
            </div>
        </div>
    </footer>
</template>
