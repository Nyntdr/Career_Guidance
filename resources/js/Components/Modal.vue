<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';

const props = defineProps({
    show: { type: Boolean, default: false },
    maxWidth: { type: String, default: '2xl' },
    closeable: { type: Boolean, default: true },
    title: { type: String, default: '' },
});

const emit = defineEmits(['close']);
const dialog = ref();
const titleId = ref(`modal-title-${Math.random().toString(36).slice(2, 8)}`);
const showSlot = ref(props.show);

watch(
    () => props.show,
    (value) => {
        if (value) {
            document.body.style.overflow = 'hidden';
            showSlot.value = true;
            dialog.value?.showModal();
        } else {
            document.body.style.overflow = '';
            setTimeout(() => {
                dialog.value?.close();
                showSlot.value = false;
            }, 220);
        }
    },
    { immediate: true },
);

const close = () => {
    if (props.closeable) emit('close');
};

const closeOnEscape = (e) => {
    if (e.key === 'Escape' && props.show) {
        e.preventDefault();
        close();
    }
};

const onCancel = (e) => {
    e.preventDefault();
    if (props.closeable && props.show) close();
};

onMounted(() => {
    document.addEventListener('keydown', closeOnEscape);
    if (props.show) dialog.value?.showModal();
});

onUnmounted(() => {
    document.removeEventListener('keydown', closeOnEscape);
    document.body.style.overflow = '';
});

const maxWidthClass = computed(() => ({
    sm: 'sm:max-w-sm',
    md: 'sm:max-w-md',
    lg: 'sm:max-w-lg',
    xl: 'sm:max-w-xl',
    '2xl': 'sm:max-w-2xl',
    '4xl': 'sm:max-w-4xl',
}[props.maxWidth] ?? 'sm:max-w-2xl'));
</script>

<template>
    <dialog
        ref="dialog"
        class="z-50 m-0 min-h-full min-w-full overflow-y-auto bg-transparent backdrop:bg-transparent"
        aria-modal="true"
        :aria-labelledby="title ? titleId : undefined"
        @cancel="onCancel"
    >
        <div class="fixed inset-0 z-50 overflow-y-auto px-4 py-6 sm:px-6">
            <Transition
                enter-active-class="ease-out duration-300"
                enter-from-class="opacity-0"
                enter-to-class="opacity-100"
                leave-active-class="ease-in duration-200"
                leave-from-class="opacity-100"
                leave-to-class="opacity-0"
            >
                <div v-show="show" class="fixed inset-0 transform transition-all" @click="close">
                    <div class="absolute inset-0 bg-slate-900/45 backdrop-blur-[2px] dark:bg-gray-950/70" />
                </div>
            </Transition>

            <div class="flex min-h-full items-center justify-center">
                <Transition
                    enter-active-class="ease-out duration-300"
                    enter-from-class="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-[0.98]"
                    enter-to-class="opacity-100 translate-y-0 sm:scale-100"
                    leave-active-class="ease-in duration-200"
                    leave-from-class="opacity-100 translate-y-0 sm:scale-100"
                    leave-to-class="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-[0.98]"
                >
                    <div
                        v-show="show"
                        class="relative w-full transform overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl transition-all dark:border-gray-700 dark:bg-gray-800 sm:mx-auto"
                        :class="maxWidthClass"
                    >
                        <button
                            v-if="closeable"
                            type="button"
                            class="absolute right-4 top-4 ui-icon-btn"
                            aria-label="Close dialog"
                            @click="close"
                        >
                            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M6 6l12 12M18 6 6 18" />
                            </svg>
                        </button>

                        <template v-if="showSlot">
                            <div v-if="title" class="border-b border-slate-200 px-6 py-5 pr-14 dark:border-gray-700">
                                <h3 :id="titleId" class="text-lg font-semibold tracking-tight text-slate-900 dark:text-gray-100">
                                    {{ title }}
                                </h3>
                                <slot name="description" />
                            </div>
                            <slot />
                        </template>
                    </div>
                </Transition>
            </div>
        </div>
    </dialog>
</template>
