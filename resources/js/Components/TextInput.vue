<script setup>
import { onMounted, ref } from 'vue';

const props = defineProps({
    id: { type: String, default: undefined },
    type: { type: String, default: 'text' },
    modelValue: { type: [String, Number], default: '' },
});

const emit = defineEmits(['update:modelValue']);
const input = ref(null);

onMounted(() => {
    if (input.value?.hasAttribute('autofocus')) {
        input.value.focus();
    }
});

defineExpose({ focus: () => input.value?.focus() });
</script>

<template>
    <input
        :id="id"
        ref="input"
        :type="type"
        :value="modelValue"
        class="ui-input"
        @input="emit('update:modelValue', $event.target.value)"
    />
</template>
