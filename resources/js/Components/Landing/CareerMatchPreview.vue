<script setup>
import Icon from '@/Components/Landing/Icon.vue';
import { useInView } from '@/composables/useInView';
import { computed, ref } from 'vue';

// Example profile: a student who knows JavaScript, Git and HTML/CSS.
const match = 84;
const career = 'Frontend Developer';
const have = ['JavaScript', 'Git', 'HTML & CSS'];
const toDevelop = ['React', 'TypeScript', 'API Design'];

const steps = [
    { label: 'JavaScript foundations', status: 'Completed', done: true, active: false },
    { label: 'TypeScript fundamentals', status: 'In progress', done: false, active: true },
    { label: 'React with TypeScript', status: 'Up next', done: false, active: false },
];

const RADIUS = 44;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const root = ref(null);
const inView = useInView(root);

const ringOffset = computed(() => (
    inView.value ? CIRCUMFERENCE * (1 - match / 100) : CIRCUMFERENCE
));
</script>

<template>
    <div
        ref="root"
        class="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_24px_48px_-20px_rgba(15,23,42,0.18)] sm:p-8"
        aria-hidden="true"
    >
        <div class="flex items-center justify-between gap-4">
            <p class="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Career match</p>
            <p class="text-sm text-slate-500">Entry to Senior</p>
        </div>

        <div class="mt-6 flex items-center gap-5">
            <div class="relative h-24 w-24 shrink-0">
                <svg viewBox="0 0 100 100" class="h-24 w-24 -rotate-90">
                    <circle cx="50" cy="50" :r="RADIUS" fill="none" stroke="#E2E8F0" stroke-width="8" />
                    <circle
                        cx="50"
                        cy="50"
                        :r="RADIUS"
                        fill="none"
                        stroke="#4F46E5"
                        stroke-width="8"
                        stroke-linecap="round"
                        :stroke-dasharray="CIRCUMFERENCE"
                        :stroke-dashoffset="ringOffset"
                        class="transition-[stroke-dashoffset] duration-[1400ms] ease-out"
                    />
                </svg>

                <div class="absolute inset-0 flex flex-col items-center justify-center">
                    <span class="text-2xl font-semibold tabular-nums tracking-tight text-slate-900">{{ match }}%</span>
                    <span class="text-[11px] leading-none text-slate-500">match</span>
                </div>
            </div>

            <div class="min-w-0">
                <p class="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">{{ career }}</p>
                <p class="mt-1 text-sm leading-relaxed text-slate-500">
                    Steady demand · Most software houses in Nepal hire frontend developers regularly
                </p>
            </div>
        </div>

        <dl class="mt-7 grid gap-x-6 gap-y-3 sm:grid-cols-[8.5rem_minmax(0,1fr)]">
            <dt class="text-sm font-medium text-slate-700">You already have</dt>
            <dd class="flex flex-wrap gap-2">
                <span
                    v-for="skill in have"
                    :key="skill"
                    class="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700"
                >
                    <Icon name="check" class="h-3.5 w-3.5 text-indigo-600" />
                    {{ skill }}
                </span>
            </dd>

            <dt class="text-sm font-medium text-slate-700">To develop</dt>
            <dd class="flex flex-wrap gap-2">
                <span
                    v-for="skill in toDevelop"
                    :key="skill"
                    class="inline-flex items-center gap-1.5 rounded-md border border-indigo-100 bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-800"
                >
                    <Icon name="plus" class="h-3.5 w-3.5 text-indigo-600" />
                    {{ skill }}
                </span>
            </dd>
        </dl>

        <div class="mt-7 border-t border-slate-200 pt-6">
            <p class="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Next on your roadmap</p>

            <ol class="relative mt-4">
                <!-- The path: covered so far in indigo, what lies ahead in grey. -->
                <span class="absolute bottom-2 left-[7px] top-2 w-px bg-slate-200" />
                <span class="absolute left-[7px] top-2 h-8 w-px bg-indigo-600" />

                <li
                    v-for="(step, index) in steps"
                    :key="step.label"
                    class="relative flex h-4 items-center gap-3"
                    :class="index > 0 && 'mt-4'"
                >
                    <span
                        class="relative z-10 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2"
                        :class="step.done
                            ? 'border-indigo-600 bg-indigo-600'
                            : step.active
                                ? 'border-indigo-600 bg-white'
                                : 'border-slate-300 bg-white'"
                    >
                        <Icon v-if="step.done" name="check" class="h-2.5 w-2.5 text-white" :stroke="3.5" />
                        <span v-else-if="step.active" class="h-1.5 w-1.5 rounded-full bg-indigo-600" />
                    </span>

                    <span
                        class="truncate text-sm font-medium"
                        :class="step.active ? 'text-slate-900' : 'text-slate-600'"
                    >
                        {{ step.label }}
                    </span>

                    <span
                        class="ml-auto shrink-0 text-xs"
                        :class="step.active ? 'font-semibold text-indigo-600' : 'text-slate-500'"
                    >
                        {{ step.status }}
                    </span>
                </li>
            </ol>
        </div>
    </div>
</template>
