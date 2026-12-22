<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';

const props = defineProps({
    align: { type: String, default: 'right' },
    width: { type: String, default: '48' },
    contentClasses: { type: String, default: 'py-1 bg-white dark:bg-gray-800' },
    up: { type: Boolean, default: false },
});

const open = ref(false);

const closeOnEscape = (e) => {
    if (open.value && e.key === 'Escape') open.value = false;
};

onMounted(() => document.addEventListener('keydown', closeOnEscape));
onUnmounted(() => document.removeEventListener('keydown', closeOnEscape));

const widthClass = computed(() => ({ 48: 'w-48', 56: 'w-56' }[props.width.toString()] ?? 'w-48'));

const alignmentClasses = computed(() => {
    if (props.align === 'left') {
        return props.up ? 'origin-bottom-left start-0' : 'origin-top-left start-0';
    }
    if (props.align === 'right') {
        return props.up ? 'origin-bottom-right end-0' : 'origin-top-right end-0';
    }
    return props.up ? 'origin-bottom' : 'origin-top';
});
</script>

<template>
    <div class="relative">
        <div @click="open = !open" @keydown.enter.prevent="open = !open" @keydown.space.prevent="open = !open">
            <slot name="trigger" />
        </div>

        <div v-show="open" class="fixed inset-0 z-40" @click="open = false"></div>

        <Transition
            enter-active-class="transition ease-out duration-200"
            enter-from-class="opacity-0 scale-95 translate-y-1"
            enter-to-class="opacity-100 scale-100 translate-y-0"
            leave-active-class="transition ease-in duration-150"
            leave-from-class="opacity-100 scale-100 translate-y-0"
            leave-to-class="opacity-0 scale-95 translate-y-1"
        >
            <div
                v-show="open"
                class="absolute z-50 rounded-xl shadow-lg"
                :class="[widthClass, alignmentClasses, up ? 'bottom-full mb-2' : 'mt-2']"
                style="display: none"
                @click="open = false"
            >
                <div class="rounded-xl border border-slate-200 bg-white ring-1 ring-black/5 dark:border-gray-700 dark:bg-gray-800 dark:ring-white/5" :class="contentClasses">
                    <slot name="content" />
                </div>
            </div>
        </Transition>
    </div>
</template>
