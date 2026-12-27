<script setup>
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout.vue';
import PrimaryButton from '@/Components/PrimaryButton.vue';
import InputError from '@/Components/InputError.vue';
import InputLabel from '@/Components/InputLabel.vue';
import AiLoadingOverlay from '@/Components/AiLoadingOverlay.vue';
import SpinnerIcon from '@/Components/SpinnerIcon.vue';
import { useAsyncStatus } from '@/composables/useAsyncStatus';
import useFormValidation, { validation as rules } from '@/composables/useFormValidation';
import { Head, Link, useForm, router, usePage } from '@inertiajs/vue3';
import { reactive, ref } from 'vue';
import { formatMoney } from '@/lib/format';

const settings = usePage().props.settings ?? {};

const props = defineProps({
    items: Array,
    roles: Array,
    assessments: {
        type: Array,
        default: () => [],
    },
    selectedAssessmentId: [Number, String],
    selectedRoleId: [Number, String],
    stats: Object,
    hasAssessment: Boolean,
    isStale: Boolean,
});

const runForm = useForm({
    target_role_id: props.stats?.targetRoleId ?? '',
});

const { validate } = useFormValidation();
const asyncStatus = useAsyncStatus();
const isRunning = ref(false);

const optimisticStatuses = reactive({});

const priorityColors = {
    High: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
    Medium: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
    Low: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
};

const statusOptions = ['not_started', 'in_progress', 'completed'];
const statusLabels = {
    not_started: 'Not started',
    in_progress: 'In progress',
    completed: 'Completed',
};

function switchRole(roleId) {
    router.get(
        route('roadmap.index'),
        { role: roleId },
        { preserveState: true, preserveScroll: true }
    );
}

function submitRun() {
    if (isRunning.value) return;

    if (!validate(runForm, { target_role_id: [rules.required('Please select a career role')] })) {
        return;
    }

    isRunning.value = true;
    asyncStatus.run(
        () => new Promise((resolve) => {
            runForm.post(route('assessment.run'), {
                preserveScroll: true,
                onFinish: () => {
                    isRunning.value = false;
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

function statusOf(item) {
    return optimisticStatuses[item.id] ?? item.status;
}

function setStatus(item, status) {
    if (!item.progress_id || statusOf(item) === status) return;

    optimisticStatuses[item.id] = status;

    router.patch(route('roadmap.progress.update', item.progress_id), { status }, {
        preserveScroll: true,
        onSuccess: () => delete optimisticStatuses[item.id],
        onError: () => delete optimisticStatuses[item.id],
    });
}

function formatCost(cost) {
    const n = Number(cost);
    if (!cost || n === 0) return 'Free';
    return formatMoney(n, settings.currency_symbol, settings.currency_position);
}
</script>

<template>
    <Head title="Skill Development Roadmap" />

    <AuthenticatedLayout>
        <template #header>
            <div>
                <p class="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600 dark:text-indigo-400">Your roadmap</p>
                <h1 class="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-gray-100 sm:text-3xl">Skill development roadmap</h1>
                <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-gray-400">
                    Turn your skill gaps into a step-by-step plan with resources and progress you can track.
                </p>
            </div>
        </template>

        <div class="bg-slate-50 py-8 dark:bg-gray-900 sm:py-10">
            <div class="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
                <!-- Role Switcher Tabs -->
                <div v-if="assessments.length" class="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-4 dark:border-gray-700">
                    <span class="mr-2 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-gray-500">Your roadmaps:</span>
                    <button
                        v-for="a in assessments"
                        :key="a.id"
                        type="button"
                        @click="switchRole(a.target_role_id)"
                        class="inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all"
                        :class="a.target_role_id === selectedRoleId
                            ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:border-indigo-600'"
                    >
                        <span>{{ a.role_title }}</span>
                        <span
                            class="rounded-full px-2 py-0.5 text-[10px] font-bold"
                            :class="a.target_role_id === selectedRoleId
                                ? 'bg-indigo-500 text-white'
                                : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300'"
                        >
                            {{ a.readiness }}%
                        </span>
                    </button>
                </div>

                <!-- Empty state: run an assessment -->
                <div v-if="!hasAssessment" class="ui-card mx-auto max-w-xl p-8 text-center">
                    <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 dark:bg-indigo-900/40">
                        <svg class="h-8 w-8 text-indigo-600 dark:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <h3 class="mt-4 text-lg font-semibold text-slate-900 dark:text-gray-100">No assessment yet</h3>
                    <p class="mt-2 text-sm text-slate-500 dark:text-gray-400">
                        Run a skill-gap assessment against a target career role to build your personalized learning roadmap.
                    </p>

                    <form @submit.prevent="submitRun" class="mt-6 space-y-4 text-left">
                        <div>
                            <InputLabel for="target_role" value="Target career role" />
                            <select
                                id="target_role"
                                v-model="runForm.target_role_id"
                                class="ui-select mt-1.5"
                            >
                                <option value="">Best match (based on your skills)</option>
                                <option v-for="role in roles" :key="role.id" :value="role.id">{{ role.title }}</option>
                            </select>
                            <InputError :message="runForm.errors.target_role_id" class="mt-2" />
                        </div>
                        <PrimaryButton :disabled="runForm.processing">
                            Run assessment
                        </PrimaryButton>
                    </form>
                </div>

                <!-- Assessment present -->
                <template v-else>
                    <!-- Stale assessment notice -->
                    <div v-if="isStale" class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-900/20">
                        <div class="flex items-start gap-3">
                            <svg class="mt-0.5 h-5 w-5 shrink-0 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                            <div>
                                <p class="text-sm font-medium text-amber-800 dark:text-amber-200">Your skills have changed since this assessment</p>
                                <p class="mt-0.5 text-xs text-amber-700 dark:text-amber-300">Re-run the assessment to refresh your gaps and recommendations.</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            @click="submitRun"
                            :disabled="runForm.processing"
                            class="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-amber-700 disabled:opacity-50"
                        >
                            {{ runForm.processing ? 'Re-running…' : 'Re-run now' }}
                        </button>
                    </div>

                    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                        <div class="ui-card p-5">
                            <p class="text-sm font-medium text-indigo-600 dark:text-indigo-400">Readiness</p>
                            <p class="mt-2 text-3xl font-bold text-slate-900 dark:text-gray-100">{{ stats.readiness }}%</p>
                            <p v-if="stats.targetRole" class="mt-1 truncate text-xs text-slate-500 dark:text-gray-400">for {{ stats.targetRole }}</p>
                        </div>
                        <div class="ui-card p-5">
                            <p class="text-sm font-medium text-indigo-600 dark:text-indigo-400">Open gaps</p>
                            <p class="mt-2 text-3xl font-bold text-slate-900 dark:text-gray-100">{{ stats.gapCount }}</p>
                        </div>
                        <div class="ui-card p-5">
                            <p class="text-sm font-medium text-indigo-600 dark:text-indigo-400">In progress</p>
                            <p class="mt-2 text-3xl font-bold text-slate-900 dark:text-gray-100">{{ stats.inProgress }}</p>
                        </div>
                        <div class="ui-card p-5">
                            <p class="text-sm font-medium text-indigo-600 dark:text-indigo-400">Completed</p>
                            <p class="mt-2 text-3xl font-bold text-slate-900 dark:text-gray-100">{{ stats.completed }}</p>
                        </div>
                        <div class="ui-card flex flex-col p-5">
                            <p class="flex-1 text-sm font-medium text-indigo-600 dark:text-indigo-400">Re-run assessment</p>
                            <label class="mt-2 block text-xs text-slate-500 dark:text-gray-400" for="rerun_target_role">
                                Target career role
                            </label>
                            <select
                                id="rerun_target_role"
                                v-model="runForm.target_role_id"
                                class="ui-select mt-1.5 py-1.5 text-sm"
                            >
                                <option value="">Auto (best match)</option>
                                <option v-for="role in roles" :key="role.id" :value="role.id">{{ role.title }}</option>
                            </select>
                            <button
                                type="button"
                                @click="submitRun"
                                :disabled="runForm.processing"
                                class="ui-btn-primary mt-2.5 w-fit px-3 py-1.5 text-xs"
                            >
                                {{ runForm.processing ? 'Running…' : 'Run against this role' }}
                            </button>
                        </div>
                    </div>

                    <div v-if="items.length" class="space-y-6">
                        <div
                            v-for="item in items"
                            :key="item.id"
                            class="ui-card p-6"
                            :class="{ 'opacity-60': statusOf(item) === 'completed' }"
                        >
                            <div class="flex flex-wrap items-start justify-between gap-4">
                                <div>
                                    <div class="flex flex-wrap items-center gap-3">
                                        <h3 class="text-lg font-semibold text-slate-900 dark:text-gray-100">{{ item.skill }}</h3>
                                        <span class="ui-badge" :class="priorityColors[item.priority] ?? 'bg-slate-100 text-slate-600 dark:bg-gray-700 dark:text-gray-300'">
                                            {{ item.priority }}
                                        </span>
                                        <Link v-if="selectedRoleId" :href="route('careers.show', selectedRoleId)" class="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400">
                                            View role →
                                        </Link>
                                    </div>
                                    <p class="mt-1 text-sm text-slate-500 dark:text-gray-400">
                                        Level {{ item.current_level }} / {{ item.required_level }} required
                                    </p>
                                </div>

                                <div class="flex overflow-hidden rounded-lg border border-slate-300 dark:border-gray-600">
                                    <button
                                        v-for="status in statusOptions"
                                        :key="status"
                                        type="button"
                                        @click="setStatus(item, status)"
                                        class="px-3 py-1.5 text-xs font-medium transition-colors"
                                        :class="statusOf(item) === status
                                            ? (status === 'completed' ? 'bg-emerald-600 text-white' : status === 'in_progress' ? 'bg-amber-500 text-white' : 'bg-slate-500 text-white')
                                            : 'bg-white text-slate-600 hover:bg-slate-50 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'"
                                    >
                                        {{ statusLabels[status] }}
                                    </button>
                                </div>
                            </div>

                            <div class="mt-4 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-gray-700">
                                <div
                                    class="h-full rounded-full bg-indigo-500 transition-all"
                                    :style="{ width: `${Math.min((item.current_level / Math.max(item.required_level, 1)) * 100, 100)}%` }"
                                />
                            </div>

                            <div v-if="item.recommendations.length" class="mt-5">
                                <p class="text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-gray-500">Recommended resources</p>
                                <div class="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                    <a
                                        v-for="rec in item.recommendations"
                                        :key="rec.title"
                                        :href="rec.url || '#'"
                                        :target="rec.url ? '_blank' : undefined"
                                        :rel="rec.url ? 'noopener noreferrer' : undefined"
                                        class="group rounded-xl border border-slate-200 p-4 transition hover:border-indigo-300 dark:border-gray-700 dark:hover:border-indigo-700"
                                    >
                                        <p class="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 dark:text-gray-100 dark:group-hover:text-indigo-400">
                                            {{ rec.title }}
                                        </p>
                                        <p v-if="rec.provider" class="mt-1 text-xs text-slate-500 dark:text-gray-400">{{ rec.provider }}</p>
                                        <p class="mt-2 text-xs text-slate-400 dark:text-gray-500">
                                            <span class="ui-badge bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">{{ formatCost(rec.cost) }}</span>
                                            <span v-if="rec.duration_hours" class="ml-2">{{ rec.duration_hours }} hrs</span>
                                        </p>
                                    </a>
                                </div>
                            </div>

                            <p v-else class="mt-5 text-sm text-slate-500 dark:text-gray-400">
                                No learning resources match this skill yet.
                            </p>
                        </div>
                    </div>

                    <div v-else class="ui-card p-12 text-center">
                        <p class="text-sm text-slate-500 dark:text-gray-400">No skill gaps found for your target. Great job!</p>
                        <Link :href="route('careers.index')" class="mt-3 inline-block text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400">
                            Explore other careers
                        </Link>
                    </div>
                </template>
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