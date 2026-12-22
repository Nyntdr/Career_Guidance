<script setup>
defineProps({
    as: { type: String, default: 'button' },
    href: { type: String, default: undefined },
    label: { type: String, required: true },
    variant: { type: String, default: 'default' }, // default | danger | primary
    size: { type: String, default: 'md' },
});
</script>

<template>
    <component
        :is="as"
        :href="href"
        :type="as === 'button' ? 'button' : undefined"
        :aria-label="label"
        :data-tooltip="label"
        class="ui-tooltip group relative"
        :class="[
            size === 'sm' ? 'inline-flex h-8 w-8 items-center justify-center rounded-lg' : 'ui-icon-btn',
            variant === 'danger' ? 'ui-icon-btn-danger' : '',
            variant === 'primary' ? 'text-indigo-600 hover:bg-indigo-50 hover:text-indigo-700 dark:text-indigo-400 dark:hover:bg-indigo-900/30 dark:hover:text-indigo-300' : '',
        ]"
    >
        <slot />
    </component>
</template>
