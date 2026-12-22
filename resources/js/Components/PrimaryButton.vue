<script setup>
defineProps({
    type: { type: String, default: 'submit' },
});
</script>

<template>
    <button :type="type" class="ui-btn-primary">
        <slot />
    </button>
</template>
