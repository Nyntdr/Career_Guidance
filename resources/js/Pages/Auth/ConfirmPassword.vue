<script setup>
import GuestLayout from '@/Layouts/GuestLayout.vue';
import InputError from '@/Components/InputError.vue';
import InputLabel from '@/Components/InputLabel.vue';
import TextInput from '@/Components/TextInput.vue';
import useFormValidation, { validation as rules } from '@/composables/useFormValidation';
import { Head, useForm } from '@inertiajs/vue3';

const { validate } = useFormValidation();

const form = useForm({
    password: '',
});

const submit = () => {
    if (!validate(form, {
        password: [rules.required()],
    })) {
        return;
    }

    form.post(route('password.confirm'), {
        onFinish: () => form.reset(),
    });
};
</script>

<template>
    <GuestLayout>
        <Head title="Confirm password" />

        <div class="mb-8">
            <p class="eyebrow dark:text-indigo-400">Secure area</p>
            <h1 class="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-gray-100">Confirm your password</h1>
            <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-gray-400">
                This is a secure area of the application. Please confirm your password before continuing.
            </p>
        </div>

        <form class="space-y-5" @submit.prevent="submit">
            <div>
                <InputLabel for="password" value="Password" />
                <TextInput
                    id="password"
                    v-model="form.password"
                    type="password"
                    class="mt-1.5 block w-full"
                    required
                    autocomplete="current-password"
                    autofocus
                    placeholder="Enter your password"
                />
                <InputError class="mt-2" :message="form.errors.password" />
            </div>

            <button
                type="submit"
                class="btn btn-primary w-full"
                :class="{ 'opacity-60 pointer-events-none': form.processing }"
                :disabled="form.processing"
            >
                Confirm
            </button>
        </form>
    </GuestLayout>
</template>
