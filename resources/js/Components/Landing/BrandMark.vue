<script setup>
import { computed } from 'vue';
import { brandInitials } from '@/lib/format';

const props = defineProps({
    name: {
        type: String,
        default: '',
    },
});

const initials = computed(() => brandInitials(props.name));
</script>

<template>
    <span
        class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-sm font-semibold tracking-wide text-white"
        aria-hidden="true"
    >
        {{ initials }}
    </span>
</template>
