<script setup>
import GuestLayout from '@/Layouts/GuestLayout.vue';
import InputError from '@/Components/InputError.vue';
import InputLabel from '@/Components/InputLabel.vue';
import TextInput from '@/Components/TextInput.vue';
import useFormValidation, { validation as rules } from '@/composables/useFormValidation';
import { Head, Link, useForm } from '@inertiajs/vue3';

const { validate } = useFormValidation();

defineProps({
    status: {
        type: String,
    },
});

const form = useForm({
    email: '',
});

const submit = () => {
    if (!validate(form, {
        email: [rules.required(), rules.email()],
    })) {
        return;
    }

    form.post(route('password.email'));
};
</script>

<template>
    <GuestLayout>
        <Head title="Forgot password" />

        <div class="mb-8">
            <p class="eyebrow dark:text-indigo-400">Password reset</p>
            <h1 class="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-gray-100">Forgot your password?</h1>
            <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-gray-400">
                No problem. Enter your email and we'll send you a link to choose a new password.
            </p>
        </div>

        <div v-if="status" class="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300">
            {{ status }}
        </div>

        <form class="space-y-5" @submit.prevent="submit">
            <div>
                <InputLabel for="email" value="Email address" />
                <TextInput
                    id="email"
                    v-model="form.email"
                    type="email"
                    class="mt-1.5 block w-full"
                    required
                    autofocus
                    autocomplete="username"
                    placeholder="you@example.com"
                />
                <InputError class="mt-2" :message="form.errors.email" />
            </div>

            <button
                type="submit"
                class="btn btn-primary w-full"
                :class="{ 'opacity-60 pointer-events-none': form.processing }"
                :disabled="form.processing"
            >
                Email password reset link
            </button>
        </form>

        <p class="mt-8 text-center text-sm text-slate-600 dark:text-gray-400">
            <Link :href="route('login')" class="font-semibold text-indigo-600 transition-colors hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 rounded-sm dark:text-indigo-400 dark:hover:text-indigo-300 dark:focus-visible:ring-offset-gray-800">
                Back to log in
            </Link>
        </p>
    </GuestLayout>
</template>
