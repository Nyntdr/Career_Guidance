<script setup>
import InputError from '@/Components/InputError.vue';
import InputLabel from '@/Components/InputLabel.vue';
import PrimaryButton from '@/Components/PrimaryButton.vue';
import TextInput from '@/Components/TextInput.vue';
import { Link, useForm, usePage } from '@inertiajs/vue3';
import useFormValidation, { validation as rules } from '@/composables/useFormValidation';

const { validate } = useFormValidation();

defineProps({
    mustVerifyEmail: { type: Boolean },
    status: { type: String },
});

const user = usePage().props.auth.user;

const form = useForm({
    name: user.name,
    email: user.email,
});

const updateProfile = () => {
    if (!validate(form, {
        name: [rules.required(), rules.alphaSpaces('Name may only contain letters and spaces.'), rules.max(50)],
        email: [rules.required(), rules.email(), rules.max(255)],
    })) return;

    form.patch(route('profile.update'));
};
</script>

<template>
    <section>
        <header>
            <p class="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600 dark:text-indigo-400">Personal info</p>
            <h2 class="mt-2 text-lg font-semibold tracking-tight text-slate-900 dark:text-gray-100">Profile information</h2>
            <p class="mt-1 text-sm text-slate-600 dark:text-gray-400">
                Update your name and email address.
            </p>
        </header>

        <form class="mt-6 space-y-5" @submit.prevent="updateProfile">
            <div>
                <InputLabel for="name" value="Full name" required />
                <TextInput id="name" v-model="form.name" type="text" class="mt-1.5 block w-full" required autofocus autocomplete="name" />
                <InputError class="mt-2" :message="form.errors.name" />
            </div>

            <div>
                <InputLabel for="email" value="Email address" required />
                <TextInput id="email" v-model="form.email" type="email" class="mt-1.5 block w-full" required autocomplete="username" />
                <InputError class="mt-2" :message="form.errors.email" />
            </div>

            <div v-if="mustVerifyEmail && user.email_verified_at === null" class="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-800/50 dark:bg-amber-900/20 dark:text-amber-200">
                <p>
                    Your email address is unverified.
                    <Link
                        :href="route('verification.send')"
                        method="post"
                        as="button"
                        class="font-semibold underline underline-offset-2 hover:text-amber-900 dark:hover:text-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-sm"
                    >
                        Resend verification email
                    </Link>
                </p>
                <p v-show="status === 'verification-link-sent'" class="mt-2 font-medium text-emerald-700 dark:text-emerald-300">
                    A new verification link has been sent to your email address.
                </p>
            </div>

            <div class="flex items-center gap-4 pt-1">
                <PrimaryButton :disabled="form.processing">
                    {{ form.processing ? 'Saving...' : 'Save changes' }}
                </PrimaryButton>
                <Transition
                    enter-active-class="transition ease-out duration-200"
                    enter-from-class="opacity-0 translate-y-0.5"
                    enter-to-class="opacity-100 translate-y-0"
                    leave-active-class="transition ease-in duration-150"
                    leave-from-class="opacity-100"
                    leave-to-class="opacity-0"
                >
                    <p v-if="form.recentlySuccessful" class="text-sm font-medium text-emerald-600 dark:text-emerald-400">Saved.</p>
                </Transition>
            </div>
        </form>
    </section>
</template>
