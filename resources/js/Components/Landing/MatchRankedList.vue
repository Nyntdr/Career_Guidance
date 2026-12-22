<script setup>
import { useInView } from '@/composables/useInView';
import { ref } from 'vue';

// Example matches for the same student profile used across the landing page.
const roles = [
    { title: 'Frontend Developer', level: 'Entry to Senior', outlook: 'Steady demand', score: 84, best: true },
    { title: 'UI/UX Designer', level: 'Entry to Senior', outlook: 'Growing demand', score: 72, best: false },
    { title: 'Software Engineer', level: 'Entry to Senior', outlook: 'Strong demand', score: 64, best: false },
    { title: 'Backend Developer', level: 'Entry to Senior', outlook: 'Steady demand', score: 57, best: false },
];

const root = ref(null);
const inView = useInView(root);
</script>

<template>
    <div
        ref="root"
        class="rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_24px_48px_-20px_rgba(15,23,42,0.18)]"
        aria-hidden="true"
    >
        <div class="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-7">
            <p class="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Your matches</p>
            <p class="text-sm text-slate-500">Ranked by skill overlap</p>
        </div>

        <ol class="divide-y divide-slate-200">
            <li
                v-for="(role, index) in roles"
                :key="role.title"
                class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2.5 px-5 py-4 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_2.75rem] sm:px-7"
            >
                <div class="col-start-1 row-start-1 min-w-0 sm:col-auto sm:row-auto">
                    <p class="flex flex-wrap items-baseline gap-x-2 font-semibold text-slate-900">
                        {{ role.title }}
                        <span v-if="role.best" class="text-xs font-semibold text-indigo-600">Best match</span>
                    </p>
                    <p class="mt-0.5 text-xs text-slate-500">{{ role.level }} · {{ role.outlook }}</p>
                </div>

                <div class="col-span-2 col-start-1 row-start-2 h-1.5 overflow-hidden rounded-full bg-indigo-100 sm:col-span-1 sm:col-auto sm:row-auto">
                    <div
                        class="h-full rounded-full transition-[width] duration-1000 ease-out"
                        :class="role.best ? 'bg-indigo-600' : 'bg-indigo-300'"
                        :style="{ width: inView ? `${role.score}%` : '0%', transitionDelay: `${index * 90}ms` }"
                    />
                </div>

                <p class="col-start-2 row-start-1 text-right text-sm font-semibold tabular-nums text-slate-900 sm:col-auto sm:row-auto sm:text-base">
                    {{ role.score }}%
                </p>
            </li>
        </ol>
    </div>
</template>
