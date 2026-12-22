<script setup>
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout.vue';
import CareerProfileForm from './Partials/CareerProfileForm.vue';
import DeleteUserForm from './Partials/DeleteUserForm.vue';
import EducationForm from './Partials/EducationForm.vue';
import UpdatePasswordForm from './Partials/UpdatePasswordForm.vue';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm.vue';
import UserSkillsForm from './Partials/UserSkillsForm.vue';
import WorkExperienceForm from './Partials/WorkExperienceForm.vue';
import { Head, usePage } from '@inertiajs/vue3';
import { computed } from 'vue';

defineProps({
    mustVerifyEmail: { type: Boolean },
    status: { type: String },
    profile: { type: Object },
});

const user = computed(() => usePage().props.auth.user);
const initials = computed(() => (user.value?.name || '?').charAt(0).toUpperCase());
</script>

<template>
    <Head title="Profile" />

    <AuthenticatedLayout>
        <template #header>
            <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p class="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600 dark:text-indigo-400">Account</p>
                    <h1 class="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-gray-100 sm:text-3xl">Profile settings</h1>
                    <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-gray-400">
                        Manage your account details, career profile, and the information used to personalize your recommendations.
                    </p>
                </div>
                <div class="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-gray-700 dark:bg-gray-900/40">
                    <span class="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300">
                        {{ initials }}
                    </span>
                    <div class="min-w-0">
                        <p class="truncate text-sm font-semibold text-slate-900 dark:text-gray-100">{{ user?.name }}</p>
                        <p class="truncate text-xs text-slate-500 dark:text-gray-400">{{ user?.email }}</p>
                    </div>
                </div>
            </div>
        </template>

        <div class="bg-slate-50 py-8 dark:bg-gray-900 sm:py-10">
            <div class="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                <div class="ui-card p-6 sm:p-8">
                    <UpdateProfileInformationForm :must-verify-email="mustVerifyEmail" :status="status" class="max-w-2xl" />
                </div>

                <div class="ui-card p-6 sm:p-8">
                    <UpdatePasswordForm class="max-w-2xl" />
                </div>

                <div class="ui-card p-6 sm:p-8">
                    <CareerProfileForm :profile="profile" />
                </div>

                <div class="ui-card p-6 sm:p-8">
                    <EducationForm :profile="profile" />
                </div>

                <div class="ui-card p-6 sm:p-8">
                    <WorkExperienceForm :profile="profile" />
                </div>

                <div class="ui-card p-6 sm:p-8">
                    <UserSkillsForm :profile="profile" />
                </div>

                <div class="ui-card border-red-200/70 p-6 dark:border-red-900/40 sm:p-8">
                    <DeleteUserForm class="max-w-2xl" />
                </div>
            </div>
        </div>
    </AuthenticatedLayout>
</template>
