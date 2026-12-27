<script setup>
import BrandMark from '@/Components/Landing/BrandMark.vue';
import FlashMessage from '@/Components/FlashMessage.vue';
import { Link, usePage } from '@inertiajs/vue3';

defineProps({
    maxWidth: { type: String, default: 'max-w-md' },
});

const siteName = usePage().props.settings?.site_name ?? 'Ujjwol Bato';
</script>

<template>
    <FlashMessage />
    <div class="landing flex min-h-screen flex-col bg-slate-50 text-slate-900 antialiased dark:bg-gray-900 dark:text-gray-100">
        <header class="px-5 py-5 sm:px-6">
            <div class="mx-auto flex max-w-6xl items-center justify-between">
                <Link href="/" class="flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-900">
                    <BrandMark :name="siteName" />
                    <span class="text-[17px] font-semibold tracking-tight text-slate-900 dark:text-gray-100">{{ siteName }}</span>
                </Link>
                <Link href="/" class="rounded-md px-2 py-1 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:text-gray-400 dark:hover:text-gray-100 dark:focus-visible:ring-offset-gray-900">
                    Back to home
                </Link>
            </div>
        </header>

        <main class="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
            <div :class="['w-full', maxWidth]">
                <div class="rounded-xl border border-slate-200 bg-white px-6 py-8 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_20px_40px_-20px_rgba(15,23,42,0.12)] dark:border-gray-700 dark:bg-gray-800 sm:px-8">
                    <slot />
                </div>
            </div>
        </main>

        <footer class="px-5 py-6 text-center text-sm text-slate-500 dark:text-gray-400">
            &copy; {{ new Date().getFullYear() }} {{ siteName }}
        </footer>
    </div>
</template>
