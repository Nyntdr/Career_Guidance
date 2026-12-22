<script setup>
import Icon from '@/Components/Landing/Icon.vue';
import { useInView } from '@/composables/useInView';
import { computed, ref } from 'vue';

// Roadmap toward Frontend Developer for the same example profile.
const milestones = [
    { skill: 'JavaScript foundations', status: 'Completed', state: 'done', note: 'Already at the required level' },
    { skill: 'TypeScript fundamentals', status: 'In progress', state: 'active', note: 'Gap: level 2 of 3' },
    { skill: 'React with TypeScript', status: 'Up next', state: 'next', note: 'Full-Stack React with TypeScript · Udemy · 25 hrs' },
    { skill: 'Working with APIs', status: 'Not started', state: 'later', note: 'Gap: level 0 of 3' },
    { skill: 'Build a portfolio project', status: 'Not started', state: 'later', note: 'Show your work to employers' },
];

const activeIndex = milestones.findIndex((milestone) => milestone.state === 'active');

// One grid column per milestone; stops sit at each column's left edge.
const STEP = 100 / milestones.length;

const completedCount = milestones.filter((milestone) => milestone.state === 'done').length;

const root = ref(null);
const inView = useInView(root);

// Covered part of the path: from the first stop to the active one.
const progressWidth = computed(() => (inView.value ? `${activeIndex * STEP}%` : '0%'));

const trackRight = `calc(${STEP}% - 0.5rem)`;

function nodeClass(state) {
    return {
        done: 'border-indigo-600 bg-indigo-600',
        active: 'border-indigo-600 bg-white ring-4 ring-indigo-100',
        next: 'border-indigo-400 bg-white',
        later: 'border-slate-300 bg-white',
    }[state];
}

// The stretch after a stop is covered once that stop is completed.
function isCovered(index) {
    return milestones[index].state === 'done';
}
</script>

<template>
    <div ref="root" aria-hidden="true">
        <div class="flex flex-wrap items-end justify-between gap-3">
            <div>
                <p class="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Roadmap</p>
                <p class="mt-1 text-xl font-semibold tracking-tight text-slate-900">Roadmap to Frontend Developer</p>
            </div>
            <p class="text-sm text-slate-600">{{ completedCount }} of {{ milestones.length }} milestones completed</p>
        </div>

        <ol class="relative mt-10 space-y-8 lg:grid lg:grid-cols-5 lg:space-y-0">
            <!-- Wide screens: a single path running through every stop. -->
            <span class="absolute left-2 top-2 hidden h-px bg-slate-200 lg:block" :style="{ right: trackRight }" />
            <span
                class="absolute left-2 top-2 hidden h-px origin-left bg-indigo-600 transition-[width] duration-1000 ease-out lg:block"
                :style="{ width: progressWidth }"
            />

            <li
                v-for="(milestone, index) in milestones"
                :key="milestone.skill"
                class="relative pl-9 lg:pl-0 lg:pr-8"
            >
                <!-- Narrow screens: the path continues from this stop to the next. -->
                <span
                    v-if="index < milestones.length - 1"
                    class="absolute bottom-[-2rem] left-[7px] top-5 w-px lg:hidden"
                    :class="isCovered(index) ? 'bg-indigo-600' : 'bg-slate-200'"
                />

                <span
                    class="absolute left-0 top-0 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 lg:relative lg:left-auto lg:top-auto"
                    :class="nodeClass(milestone.state)"
                >
                    <Icon v-if="milestone.state === 'done'" name="check" class="h-2.5 w-2.5 text-white" :stroke="3.5" />
                    <span v-else-if="milestone.state === 'active'" class="h-1.5 w-1.5 rounded-full bg-indigo-600" />
                </span>

                <div class="lg:mt-5">
                    <p
                        class="text-xs font-semibold uppercase tracking-[0.14em]"
                        :class="milestone.state === 'active' ? 'text-indigo-600' : 'text-slate-500'"
                    >
                        {{ milestone.status }}
                    </p>

                    <p
                        class="mt-1.5 text-base font-semibold tracking-tight"
                        :class="milestone.state === 'later' ? 'text-slate-700' : 'text-slate-900'"
                    >
                        {{ milestone.skill }}
                    </p>

                    <p class="mt-1 text-sm leading-relaxed text-slate-500">{{ milestone.note }}</p>
                </div>
            </li>
        </ol>
    </div>
</template>
