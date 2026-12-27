<script setup>
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout.vue';
import { Head, Link } from '@inertiajs/vue3';

const props = defineProps({
    targetUser: Object,
});

const p = props.targetUser.profile;
</script>

<template>
    <Head :title="targetUser.name" />

    <AuthenticatedLayout>
        <template #header>
            <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p class="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600 dark:text-indigo-400">People</p>
                    <h1 class="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-gray-100 sm:text-3xl">{{ targetUser.name }}</h1>
                    <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-gray-400">{{ targetUser.email }} &middot; <span class="capitalize">{{ targetUser.role }}</span></p>
                </div>
                <Link :href="route('admin.users.index')" class="ui-btn-secondary shrink-0">Back to users</Link>
            </div>
        </template>

        <div class="bg-slate-50 py-8 dark:bg-gray-900 sm:py-10">
            <div class="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
                <!-- Career Profile -->
                <div class="ui-card p-6">
                    <h3 class="mb-4 text-base font-semibold text-slate-900 dark:text-gray-100">Career profile</h3>
                    <div v-if="p" class="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                        <div><span class="text-slate-500 dark:text-gray-400">Headline:</span> <span class="text-slate-900 dark:text-gray-100">{{ p.headline ?? '-' }}</span></div>
                        <div><span class="text-slate-500 dark:text-gray-400">Current title:</span> <span class="text-slate-900 dark:text-gray-100">{{ p.current_title ?? '-' }}</span></div>
                        <div><span class="text-slate-500 dark:text-gray-400">Years experience:</span> <span class="text-slate-900 dark:text-gray-100">{{ p.years_experience ?? '-' }}</span></div>
                        <div><span class="text-slate-500 dark:text-gray-400">Location:</span> <span class="text-slate-900 dark:text-gray-100">{{ p.location ?? '-' }}</span></div>
                        <div class="sm:col-span-2"><span class="text-slate-500 dark:text-gray-400">Bio:</span> <span class="text-slate-900 dark:text-gray-100">{{ p.bio ?? '-' }}</span></div>
                    </div>
                    <p v-else class="text-sm text-slate-500 dark:text-gray-400">No profile data.</p>
                </div>

                <!-- Skills -->
                <div class="ui-card p-6">
                    <h3 class="mb-4 text-base font-semibold text-slate-900 dark:text-gray-100">Skills ({{ p?.user_skills?.length ?? 0 }})</h3>
                    <div v-if="p?.user_skills?.length" class="flex flex-wrap gap-2">
                        <span v-for="us in p.user_skills" :key="us.id" class="ui-badge gap-1 bg-indigo-100 px-3 py-1 text-sm text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
                            {{ us.skill?.name ?? 'Unknown' }}
                            <span class="text-xs opacity-70">({{ us.proficiency_level }}/5)</span>
                        </span>
                    </div>
                    <p v-else class="text-sm text-slate-500 dark:text-gray-400">No skills added.</p>
                </div>

                <!-- Education -->
                <div class="ui-card p-6">
                    <h3 class="mb-4 text-base font-semibold text-slate-900 dark:text-gray-100">Education ({{ p?.education?.length ?? 0 }})</h3>
                    <div v-if="p?.education?.length" class="space-y-3">
                        <div v-for="edu in p.education" :key="edu.id" class="border-b border-slate-100 pb-3 last:border-0 last:pb-0 dark:border-gray-700">
                            <p class="font-medium text-slate-900 dark:text-gray-100">{{ edu.degree }} in {{ edu.field_of_study }}</p>
                            <p class="text-sm text-slate-600 dark:text-gray-400">{{ edu.institution }} &middot; {{ edu.start_date }} - {{ edu.end_date ?? 'Present' }}</p>
                        </div>
                    </div>
                    <p v-else class="text-sm text-slate-500 dark:text-gray-400">No education entries.</p>
                </div>

                <!-- Work Experience -->
                <div class="ui-card p-6">
                    <h3 class="mb-4 text-base font-semibold text-slate-900 dark:text-gray-100">Work experience ({{ p?.work_experience?.length ?? 0 }})</h3>
                    <div v-if="p?.work_experience?.length" class="space-y-3">
                        <div v-for="exp in p.work_experience" :key="exp.id" class="border-b border-slate-100 pb-3 last:border-0 last:pb-0 dark:border-gray-700">
                            <p class="font-medium text-slate-900 dark:text-gray-100">{{ exp.title }}</p>
                            <p class="text-sm text-slate-600 dark:text-gray-400">{{ exp.company }} &middot; {{ exp.start_date }} - {{ exp.end_date ?? 'Present' }}</p>
                            <p v-if="exp.description" class="mt-1 text-sm text-slate-500 dark:text-gray-400">{{ exp.description }}</p>
                        </div>
                    </div>
                    <p v-else class="text-sm text-slate-500 dark:text-gray-400">No work experience entries.</p>
                </div>
            </div>
        </div>
    </AuthenticatedLayout>
</template>
