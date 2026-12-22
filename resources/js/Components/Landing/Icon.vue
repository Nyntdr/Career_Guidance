<script>
// Module scope so both the props validator and the template can use it.
const ICON_PATHS = {
    check: 'M5 13l4 4L19 7',
    plus: 'M12 5v14M5 12h14',
    'arrow-right': 'M5 12h14M13 6l6 6-6 6',
};
</script>

<script setup>
// Minimal stroke icon set shared by the landing page sections.
defineProps({
    name: {
        type: String,
        required: true,
        validator: (value) => value in ICON_PATHS,
    },
    stroke: {
        type: [Number, String],
        default: 2,
    },
});
</script>

<template>
    <svg
        class="shrink-0"
        fill="none"
        stroke="currentColor"
        :stroke-width="stroke"
        viewBox="0 0 24 24"
        aria-hidden="true"
    >
        <path stroke-linecap="round" stroke-linejoin="round" :d="ICON_PATHS[name]" />
    </svg>
</template>
