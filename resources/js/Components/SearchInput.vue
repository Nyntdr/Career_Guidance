<script setup>
const model = defineModel({ type: String, default: '' });

defineProps({
    placeholder: { type: String, default: 'Search...' },
    id: { type: String, default: undefined },
});
</script>

<template>
    <div class="relative">
        <span class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 dark:text-gray-500">
            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M21 21l-4.35-4.35m1.1-5.4a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0Z" />
            </svg>
        </span>
        <input
            :id="id"
            v-model="model"
            type="search"
            :placeholder="placeholder"
            class="ui-input pl-10"
        />
    </div>
</template>
