<script setup>
import Icon from '@/Components/Landing/Icon.vue';
import { useInView } from '@/composables/useInView';
import { ref } from 'vue';

const MAX_LEVEL = 5;

// Gaps for the same student profile, measured against the Frontend Developer role.
const skills = [
    { name: 'JavaScript', current: 4, required: 4, priority: null },
    { name: 'Git', current: 3, required: 3, priority: null },
    { name: 'React', current: 1, required: 4, priority: 'High priority' },
    { name: 'TypeScript', current: 2, required: 3, priority: 'High priority' },
    { name: 'API Design', current: 0, required: 3, priority: 'Medium priority' },
];

const metCount = skills.filter((skill) => skill.current >= skill.required).length;

const root = ref(null);
const inView = useInView(root);

// Segment i (0-based): filled once your level reaches it, outlined while the
// role still needs it, and plain grey beyond what the role asks for.
function segmentClass(skill, index) {
    if (index < skill.current) {
        return inView.value ? 'border-indigo-600 bg-indigo-600' : 'border-indigo-200 bg-indigo-200';
    }

    if (index < skill.required) {
        return 'border-indigo-400 bg-white';
    }

    return 'border-slate-200 bg-slate-100';
}
</script>

<template>
    <div ref="root" aria-hidden="true">
        <div class="flex flex-wrap items-end justify-between gap-3">
            <div>
                <p class="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Skill gaps</p>
                <p class="mt-1 text-xl font-semibold tracking-tight text-slate-900">Frontend Developer</p>
            </div>
            <p class="text-sm text-slate-600">{{ metCount }} met · {{ skills.length - metCount }} to develop</p>
        </div>

        <div class="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
            <span class="inline-flex items-center gap-2">
                <span class="h-2.5 w-5 rounded-[3px] bg-indigo-600" />
                Your level
            </span>
            <span class="inline-flex items-center gap-2">
                <span class="h-2.5 w-5 rounded-[3px] border border-indigo-400 bg-white" />
                Still needed for the role
            </span>
        </div>

        <ol class="mt-5 divide-y divide-slate-200 border-y border-slate-200">
            <li
                v-for="skill in skills"
                :key="skill.name"
                class="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-2.5 py-4 sm:grid-cols-[7.5rem_minmax(0,1fr)_auto]"
            >
                <span class="col-start-1 row-start-1 text-sm font-semibold text-slate-900 sm:col-auto sm:row-auto">
                    {{ skill.name }}
                </span>

                <div class="col-span-2 col-start-1 row-start-2 flex max-w-[260px] gap-1 sm:col-span-1 sm:col-auto sm:row-auto">
                    <span
                        v-for="index in MAX_LEVEL"
                        :key="index"
                        class="h-2.5 flex-1 rounded-[3px] border transition-colors duration-500"
                        :class="segmentClass(skill, index - 1)"
                        :style="{ transitionDelay: `${(index - 1) * 60}ms` }"
                    />
                </div>

                <div class="col-start-2 row-start-1 text-right sm:col-auto sm:row-auto sm:text-left">
                    <p
                        class="text-sm font-medium"
                        :class="skill.priority ? 'text-slate-700' : 'text-indigo-600'"
                    >
                        <template v-if="skill.priority">{{ skill.priority }}</template>
                        <span v-else class="inline-flex items-center gap-1">
                            <Icon name="check" class="h-4 w-4" :stroke="2.5" />
                            Met
                        </span>
                    </p>
                    <p class="mt-0.5 text-xs text-slate-500">Level {{ skill.current }} of {{ skill.required }}</p>
                </div>
            </li>
        </ol>
    </div>
</template>
