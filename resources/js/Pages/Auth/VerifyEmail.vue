<script setup>
import { computed } from 'vue';
import GuestLayout from '@/Layouts/GuestLayout.vue';
import { Head, Link, useForm } from '@inertiajs/vue3';

const props = defineProps({
    status: {
        type: String,
    },
});

const form = useForm({});

const submit = () => {
    form.post(route('verification.send'));
};

const verificationLinkSent = computed(
    () => props.status === 'verification-link-sent',
);
</script>

<template>
    <GuestLayout>
        <Head title="Verify email" />

        <div class="mb-8">
            <p class="eyebrow dark:text-indigo-400">One more step</p>
            <h1 class="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-gray-100">Verify your email</h1>
            <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-gray-400">
                Thanks for signing up. Please verify your email by clicking the link we just sent you. If you didn't receive it, we can send another.
            </p>
        </div>

        <div
            v-if="verificationLinkSent"
            class="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300"
        >
            A new verification link has been sent to the email address you provided during registration.
        </div>

        <form @submit.prevent="submit">
            <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <button
                    type="submit"
                    class="btn btn-primary w-full sm:w-auto"
                    :class="{ 'opacity-60 pointer-events-none': form.processing }"
                    :disabled="form.processing"
                >
                    Resend verification email
                </button>

                <Link
                    :href="route('logout')"
                    method="post"
                    as="button"
                    class="text-sm font-semibold text-slate-600 underline underline-offset-2 transition-colors hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 rounded-sm dark:text-gray-400 dark:hover:text-gray-100 dark:focus-visible:ring-offset-gray-800"
                >
                    Log out
                </Link>
            </div>
        </form>
    </GuestLayout>
</template>
