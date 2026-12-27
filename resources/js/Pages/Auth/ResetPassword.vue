<script setup>
import GuestLayout from '@/Layouts/GuestLayout.vue';
import InputError from '@/Components/InputError.vue';
import InputLabel from '@/Components/InputLabel.vue';
import TextInput from '@/Components/TextInput.vue';
import useFormValidation, { validation as rules } from '@/composables/useFormValidation';
import { Head, useForm } from '@inertiajs/vue3';

const { validate } = useFormValidation();

const props = defineProps({
    email: {
        type: String,
        required: true,
    },
    token: {
        type: String,
        required: true,
    },
});

const form = useForm({
    token: props.token,
    email: props.email,
    password: '',
    password_confirmation: '',
});

const submit = () => {
    if (!validate(form, {
        email: [rules.required(), rules.email()],
        password: [rules.required(), rules.strongPassword()],
        password_confirmation: [rules.required(), rules.confirmed('password')],
    })) {
        return;
    }

    form.post(route('password.store'), {
        onFinish: () => form.reset('password', 'password_confirmation'),
    });
};
</script>

<template>
    <GuestLayout>
        <Head title="Reset password" />

        <div class="mb-8">
            <p class="eyebrow dark:text-indigo-400">Password reset</p>
            <h1 class="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-gray-100">Choose a new password</h1>
            <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-gray-400">
                Enter your new password below to regain access to your account.
            </p>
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
                />
                <InputError class="mt-2" :message="form.errors.email" />
            </div>

            <div>
                <InputLabel for="password" value="New password" />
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
                <InputLabel for="password_confirmation" value="Confirm new password" />
                <TextInput
                    id="password_confirmation"
                    v-model="form.password_confirmation"
                    type="password"
                    class="mt-1.5 block w-full"
                    required
                    autocomplete="new-password"
                    placeholder="Re-enter your new password"
                />
                <InputError class="mt-2" :message="form.errors.password_confirmation" />
            </div>

            <button
                type="submit"
                class="btn btn-primary w-full"
                :class="{ 'opacity-60 pointer-events-none': form.processing }"
                :disabled="form.processing"
            >
                Reset password
            </button>
        </form>
    </GuestLayout>
</template>
