<script setup>
import GuestLayout from '@/Layouts/GuestLayout.vue';
import InputError from '@/Components/InputError.vue';
import InputLabel from '@/Components/InputLabel.vue';
import TextInput from '@/Components/TextInput.vue';
import useFormValidation, { validation as rules } from '@/composables/useFormValidation';
import { Head, Link, useForm } from '@inertiajs/vue3';

const { validate } = useFormValidation();

const form = useForm({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
});

const submit = () => {
    if (!validate(form, {
        name: [
            rules.required(),
            rules.alphaSpaces('Name may only contain letters and spaces.'),
            rules.max(50),
        ],
        email: [rules.required(), rules.email(), rules.max(255)],
        password: [rules.required(), rules.strongPassword()],
        password_confirmation: [rules.required(), rules.confirmed('password')],
    })) {
        return;
    }

    form.post(route('register'), {
        onFinish: () => form.reset('password', 'password_confirmation'),
    });
};
</script>

<template>
    <GuestLayout>
        <Head title="Create account" />

        <div class="mb-8">
            <p class="eyebrow dark:text-indigo-400">Get started</p>
            <h1 class="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-gray-100">Create your account</h1>
            <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-gray-400">
                Build your profile and get career matches, skill gaps, and a roadmap built around you.
            </p>
        </div>

        <a
            :href="route('auth.google')"
            class="flex w-full items-center justify-center gap-3 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors duration-150 hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:border-gray-600 dark:bg-gray-900/60 dark:text-gray-200 dark:hover:border-gray-500 dark:hover:bg-gray-700 dark:focus-visible:ring-offset-gray-800"
        >
            <svg class="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            Continue with Google
        </a>

        <div class="relative my-6">
            <div class="absolute inset-0 flex items-center">
                <div class="w-full border-t border-slate-200 dark:border-gray-700" />
            </div>
            <div class="relative flex justify-center text-sm">
                <span class="bg-white px-3 text-slate-500 dark:bg-gray-800 dark:text-gray-400">or register with email</span>
            </div>
        </div>

        <form class="space-y-5" @submit.prevent="submit">
            <div>
                <InputLabel for="name" value="Full name" />
                <TextInput
                    id="name"
                    v-model="form.name"
                    type="text"
                    class="mt-1.5 block w-full"
                    required
                    autofocus
                    autocomplete="name"
                    placeholder="Your full name"
                    pattern="[a-zA-Z\s]+"
                    title="Name may only contain letters and spaces"
                />
                <InputError class="mt-2" :message="form.errors.name" />
            </div>

            <div>
                <InputLabel for="email" value="Email address" />
                <TextInput
                    id="email"
                    v-model="form.email"
                    type="email"
                    class="mt-1.5 block w-full"
                    required
                    autocomplete="username"
                    placeholder="you@example.com"
                />
                <InputError class="mt-2" :message="form.errors.email" />
            </div>

            <div>
                <InputLabel for="password" value="Password" />
                <TextInput
                    id="password"
                    v-model="form.password"
                    type="password"
                    class="mt-1.5 block w-full"
                    required
                    autocomplete="new-password"
                    placeholder="Create a strong password"
                />
                <InputError class="mt-2" :message="form.errors.password" />
            </div>

            <div>
                <InputLabel for="password_confirmation" value="Confirm password" />
                <TextInput
                    id="password_confirmation"
                    v-model="form.password_confirmation"
                    type="password"
                    class="mt-1.5 block w-full"
                    required
                    autocomplete="new-password"
                    placeholder="Re-enter your password"
                />
                <InputError class="mt-2" :message="form.errors.password_confirmation" />
            </div>

            <button
                type="submit"
                class="btn btn-primary w-full"
                :class="{ 'opacity-60 pointer-events-none': form.processing }"
                :disabled="form.processing"
            >
                Create account
            </button>
        </form>

        <p class="mt-8 text-center text-sm text-slate-600 dark:text-gray-400">
            Already have an account?
            <Link :href="route('login')" class="font-semibold text-indigo-600 transition-colors hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 rounded-sm dark:text-indigo-400 dark:hover:text-indigo-300 dark:focus-visible:ring-offset-gray-800">
                Log in
            </Link>
        </p>
    </GuestLayout>
</template>
