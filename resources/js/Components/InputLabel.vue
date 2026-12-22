<script setup>
defineProps({
    value: { type: String, default: '' },
    for: { type: String, default: undefined },
    required: { type: Boolean, default: false },
});
</script>

<template>
    <label :for="for" class="ui-label">
        <span v-if="value">{{ value }}<span v-if="required" class="ml-1 text-red-500">*</span></span>
        <span v-else><slot /><span v-if="required" class="ml-1 text-red-500">*</span></span>
    </label>
</template>
