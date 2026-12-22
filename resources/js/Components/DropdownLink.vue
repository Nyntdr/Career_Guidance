<script setup>
import { Link } from '@inertiajs/vue3';

defineProps({
    href: { type: String, required: true },
});
</script>

<template>
    <Link
        :href="href"
        class="block w-full px-4 py-2 text-start text-sm leading-5 text-slate-700 transition-colors duration-150 hover:bg-slate-50 hover:text-slate-900 focus:bg-slate-50 focus:outline-none dark:text-gray-300 dark:hover:bg-gray-700/70 dark:hover:text-gray-100"
    >
        <slot />
    </Link>
</template>
