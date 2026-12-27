<script setup>
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout.vue';
import AiLoadingOverlay from '@/Components/AiLoadingOverlay.vue';
import SpinnerIcon from '@/Components/SpinnerIcon.vue';
import { useAsyncStatus } from '@/composables/useAsyncStatus';
import { Head, Link, router, usePage } from '@inertiajs/vue3';
import { formatMoney, growthColors, scoreColor, seniorityColors } from '@/lib/format';
import { ref } from 'vue';

const settings = usePage().props.settings ?? {};

const props = defineProps({
    role: Object,
    skillsByImportance: Object,
    skillCount: Number,
    relatedRoles: Array,
    outgoingPaths: Array,
    incomingPaths: Array,
    fit: Object,
});

const isRunningAssessment = ref(false);
const asyncStatus = useAsyncStatus();

function runAssessment() {
    if (isRunningAssessment.value) return;
    isRunningAssessment.value = true;
    asyncStatus.run(
        () => new Promise((resolve) => {
            router.post(route('assessment.run'), { target_role_id: props.role.id }, {
                preserveScroll: true,
                onFinish: () => {
                    isRunningAssessment.value = false;
                    resolve();
                },
            });
        }),
        {
            label: 'Running your skill-gap assessment',
            messages: [
                'Loading your skills…',
                'Comparing against the role requirements…',
                'Scoring each gap…',
                'Finding learning resources…',
                'Almost there…',
            ],
        }
    );
}

function formatSalary(range) {
    if (!range) return '—';
    const fmt = (n) => (n ? formatMoney(n, settings.currency_symbol, settings.currency_position) : '—');
    return `${fmt(range.min)}${range.max ? ` – ${fmt(range.max)}` : ''}`;
}

function proficiencyLabel(level) {
    const labels = { 1: 'Beginner', 2: 'Basic', 3: 'Intermediate', 4: 'Advanced', 5: 'Expert' };
    return labels[level] ?? `${level} / 5`;
}
</script>

<template>
    <Head :title="role.title" />

    <AuthenticatedLayout>
        <template #header>
            <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p class="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600 dark:text-indigo-400">Career discovery</p>
                    <h1 class="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-gray-100 sm:text-3xl">{{ role.title }}</h1>
                    <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-gray-400">Career role overview and skill requirements.</p>
                </div>
                <Link :href="route('careers.index')" class="ui-btn-secondary shrink-0">
                    <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Back to careers
                </Link>
            </div>
        </template>

        <div class="bg-slate-50 py-8 dark:bg-gray-900 sm:py-10">
            <div class="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
                <div class="grid gap-6 lg:grid-cols-3">
                    <div class="ui-card p-6 lg:col-span-2">
                        <div class="flex flex-wrap items-center gap-2">
                            <span
                                class="ui-badge px-3 py-1"
                                :class="seniorityColors[role.typical_seniority] ?? 'bg-slate-100 text-slate-600 dark:bg-gray-700 dark:text-gray-300'"
                            >
                                {{ role.typical_seniority }} seniority
                            </span>
                            <span
                                class="ui-badge px-3 py-1"
                                :class="growthColors[role.growth_outlook] ?? 'bg-slate-100 text-slate-600 dark:bg-gray-700 dark:text-gray-300'"
                            >
                                {{ role.growth_outlook }} outlook
                            </span>
                        </div>

                        <p class="mt-4 text-slate-600 dark:text-gray-300">{{ role.description }}</p>

                        <div class="mt-6 grid gap-4 sm:grid-cols-2">
                            <div class="rounded-xl border border-slate-200 p-4 dark:border-gray-700">
                                <p class="text-sm font-medium text-indigo-600 dark:text-indigo-400">Typical salary range</p>
                                <p class="mt-1 text-2xl font-bold text-slate-900 dark:text-gray-100">{{ formatSalary(role.avg_salary_range) }}</p>
                                <p class="mt-1 text-xs text-slate-500 dark:text-gray-400">Annual (approx.)</p>
                            </div>
                            <div class="rounded-xl border border-slate-200 p-4 dark:border-gray-700">
                                <p class="text-sm font-medium text-indigo-600 dark:text-indigo-400">Skills required</p>
                                <p class="mt-1 text-2xl font-bold text-slate-900 dark:text-gray-100">{{ skillCount }}</p>
                                <p class="mt-1 text-xs text-slate-500 dark:text-gray-400">Essential + preferred</p>
                            </div>
                        </div>
                    </div>

                    <div v-if="relatedRoles.length" class="ui-card p-6">
                        <h3 class="text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-gray-100">Explore other careers</h3>
                        <ul class="mt-4 space-y-3">
                            <li v-for="r in relatedRoles" :key="r.id">
                                <Link :href="route('careers.show', r.id)" class="group flex items-center justify-between rounded-lg p-2 transition-colors hover:bg-slate-50 dark:hover:bg-gray-700/50">
                                    <span class="text-sm font-medium text-slate-800 group-hover:text-indigo-600 dark:text-gray-200 dark:group-hover:text-indigo-400">
                                        {{ r.title }}
                                    </span>
                                    <span class="text-xs text-slate-400 dark:text-gray-500">{{ r.skills_count }} skills</span>
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>

                <div class="grid gap-6 lg:grid-cols-2">
                    <div v-if="skillsByImportance.essential.length" class="ui-card p-6">
                        <h3 class="text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-gray-100">Essential skills</h3>
                        <p class="mt-1 text-xs text-slate-500 dark:text-gray-400">Required to succeed in this role</p>
                        <ul class="mt-4 space-y-2">
                            <li v-for="skill in skillsByImportance.essential" :key="skill.id" class="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-4 py-3 dark:border-gray-700">
                                <span class="text-sm font-medium text-slate-800 dark:text-gray-200">{{ skill.name }}</span>
                                <span class="ui-badge shrink-0 bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300">
                                    Min {{ proficiencyLabel(skill.min_proficiency) }}
                                </span>
                            </li>
                        </ul>
                    </div>

                    <div v-if="skillsByImportance.preferred.length" class="ui-card p-6">
                        <h3 class="text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-gray-100">Preferred skills</h3>
                        <p class="mt-1 text-xs text-slate-500 dark:text-gray-400">Valuable differentiators</p>
                        <ul class="mt-4 space-y-2">
                            <li v-for="skill in skillsByImportance.preferred" :key="skill.id" class="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-4 py-3 dark:border-gray-700">
                                <span class="text-sm font-medium text-slate-800 dark:text-gray-200">{{ skill.name }}</span>
                                <span class="ui-badge shrink-0 bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                                    Min {{ proficiencyLabel(skill.min_proficiency) }}
                                </span>
                            </li>
                        </ul>
                    </div>
                </div>

                <div class="grid gap-6 lg:grid-cols-2">
                    <div v-if="outgoingPaths.length" class="ui-card p-6">
                        <h3 class="text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-gray-100">Pathways from this role</h3>
                        <p class="mt-1 text-xs text-slate-500 dark:text-gray-400">Typical next steps after {{ role.title }}</p>
                        <template v-if="outgoingPaths.length">
                            <ul class="mt-4 space-y-3">
                                <li v-for="path in outgoingPaths" :key="path.id" class="rounded-lg border border-slate-200 p-4 dark:border-gray-700">
                                    <div class="flex items-center justify-between gap-3">
                                        <Link :href="route('careers.show', path.to_role_id)" class="text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
                                            {{ path.to_role }}
                                        </Link>
                                        <span v-if="path.typical_years" class="ui-badge shrink-0 bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
                                            ~{{ path.typical_years }} yr{{ path.typical_years === 1 ? '' : 's' }}
                                        </span>
                                    </div>
                                    <p v-if="path.notes" class="mt-2 text-sm text-slate-500 dark:text-gray-400">{{ path.notes }}</p>
                                </li>
                            </ul>
                        </template>
                        <p v-else class="mt-4 text-sm text-slate-400 dark:text-gray-500">No defined pathways from this role yet.</p>
                    </div>

                    <div v-if="incomingPaths.length" class="ui-card p-6">
                        <h3 class="text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-gray-100">Roles leading to this role</h3>
                        <p class="mt-1 text-xs text-slate-500 dark:text-gray-400">How professionals typically reach {{ role.title }}</p>
                        <template v-if="incomingPaths.length">
                            <ul class="mt-4 space-y-3">
                                <li v-for="path in incomingPaths" :key="path.id" class="rounded-lg border border-slate-200 p-4 dark:border-gray-700">
                                    <div class="flex items-center justify-between gap-3">
                                        <Link :href="route('careers.show', path.from_role_id)" class="text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
                                            {{ path.from_role }}
                                        </Link>
                                        <span v-if="path.typical_years" class="ui-badge shrink-0 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                                            ~{{ path.typical_years }} yr{{ path.typical_years === 1 ? '' : 's' }}
                                        </span>
                                    </div>
                                    <p v-if="path.notes" class="mt-2 text-sm text-slate-500 dark:text-gray-400">{{ path.notes }}</p>
                                </li>
                            </ul>
                        </template>
                        <p v-else class="mt-4 text-sm text-slate-400 dark:text-gray-500">No defined pathways into this role yet.</p>
                    </div>
                </div>

                <!-- Your fit for this role -->
                <div class="ui-card p-6">
                    <div class="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h3 class="text-lg font-semibold text-slate-900 dark:text-gray-100">Your fit for this role</h3>
                            <p class="mt-1 text-sm text-slate-500 dark:text-gray-400">Personalized skill compatibility & assessment status</p>
                        </div>
                        <div v-if="fit?.hasSkills" class="flex items-center gap-3">
                            <span
                                class="ui-badge px-3 py-1 text-sm font-bold"
                                :class="scoreColor(fit?.matchScore ?? 0)"
                            >
                                {{ fit?.matchScore ?? 0 }}% Match
                            </span>
                            <span v-if="fit?.readiness !== null && fit?.readiness !== undefined" class="ui-badge bg-indigo-50 px-3 py-1 font-semibold text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
                                Readiness: {{ fit.readiness }}%
                            </span>
                        </div>
                    </div>

                    <div v-if="!fit?.hasSkills" class="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-700/50 dark:bg-amber-900/20 dark:text-amber-300">
                        <span>You haven't added any skills to your profile yet. Add skills to see your compatibility score and build a tailored roadmap.</span>
                        <Link :href="route('profile.edit')" class="shrink-0 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-amber-700">
                            Add skills
                        </Link>
                    </div>

                    <div v-else class="mt-4 space-y-4">
                        <div v-if="fit?.matchedSkills?.length" class="flex flex-wrap items-center gap-2">
                            <span class="mr-2 text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-gray-500">You match:</span>
                            <span v-for="skill in fit.matchedSkills" :key="skill" class="ui-badge bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                                {{ skill }}
                            </span>
                        </div>

                        <div v-if="fit?.missingSkills?.length" class="flex flex-wrap items-center gap-2">
                            <span class="mr-2 text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-gray-500">Growth areas:</span>
                            <span v-for="skill in fit.missingSkills" :key="skill" class="ui-badge bg-amber-50 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
                                {{ skill }}
                            </span>
                        </div>

                        <div class="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-gray-700/60">
                            <span class="text-xs text-slate-500 dark:text-gray-400">
                                {{ fit?.hasAssessment ? 'You have an active roadmap assessment for this role.' : 'Build a step-by-step roadmap to bridge your skill gaps.' }}
                            </span>
                            <div class="flex items-center gap-3">
                                <Link
                                    v-if="fit?.hasAssessment"
                                    :href="route('roadmap.index', { role: role.id })"
                                    class="ui-btn-primary"
                                >
                                    View your roadmap for this role →
                                </Link>
                                <button
                                    v-else
                                    type="button"
                                    @click="runAssessment"
                                    :disabled="isRunningAssessment"
                                    class="ui-btn-primary"
                                >
                                    <SpinnerIcon v-if="isRunningAssessment" size="h-4 w-4" />
                                    Build a roadmap for this role
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <AiLoadingOverlay
            :visible="asyncStatus.visible.value"
            :messages="asyncStatus.messages.value"
            :label="asyncStatus.label.value"
            :role="asyncStatus.role.value"
            @dismiss="asyncStatus.dismiss"
        />
    </AuthenticatedLayout>
</template>