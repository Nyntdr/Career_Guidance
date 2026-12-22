<script setup>
import InputError from '@/Components/InputError.vue';
import InputLabel from '@/Components/InputLabel.vue';
import PrimaryButton from '@/Components/PrimaryButton.vue';
import TextInput from '@/Components/TextInput.vue';
import useFormValidation, { validation as rules } from '@/composables/useFormValidation';
import { useForm } from '@inertiajs/vue3';

const { validate } = useFormValidation();

const props = defineProps({
    profile: Object,
});

const form = useForm({
    headline: props.profile?.headline ?? '',
    current_title: props.profile?.current_title ?? '',
    years_experience: props.profile?.years_experience ?? '',
    location: props.profile?.location ?? '',
    bio: props.profile?.bio ?? '',
});

const submit = () => {
    if (!validate(form, {
        headline: [rules.max(255)],
        current_title: [rules.max(255)],
        years_experience: [rules.integer(), rules.minValue(0), rules.maxValue(70)],
        location: [rules.max(255)],
        bio: [rules.max(5000)],
    })) return;

    form.patch(route('profile.career.update'), { preserveScroll: true });
};
</script>

<template>
    <section>
        <header>
            <p class="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600 dark:text-indigo-400">Career profile</p>
            <h2 class="mt-2 text-lg font-semibold tracking-tight text-slate-900 dark:text-gray-100">Professional background</h2>
            <p class="mt-1 text-sm text-slate-600 dark:text-gray-400">This information helps personalize your career matches and recommendations.</p>
        </header>

        <form class="mt-6 space-y-5" @submit.prevent="submit">
            <div>
                <InputLabel for="headline" value="Headline" />
                <TextInput id="headline" v-model="form.headline" type="text" class="mt-1.5 block w-full" placeholder="e.g. Software Engineer with 5 years of experience" />
                <InputError class="mt-2" :message="form.errors.headline" />
            </div>

            <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                    <InputLabel for="current_title" value="Current title" />
                    <TextInput id="current_title" v-model="form.current_title" type="text" class="mt-1.5 block w-full" placeholder="e.g. Senior Developer" />
                    <InputError class="mt-2" :message="form.errors.current_title" />
                </div>
                <div>
                    <InputLabel for="years_experience" value="Years of experience" />
                    <TextInput id="years_experience" v-model="form.years_experience" type="number" class="mt-1.5 block w-full" min="0" max="70" />
                    <InputError class="mt-2" :message="form.errors.years_experience" />
                </div>
            </div>

            <div>
                <InputLabel for="location" value="Location" />
                <TextInput id="location" v-model="form.location" type="text" class="mt-1.5 block w-full" placeholder="e.g. Kathmandu, Nepal" />
                <InputError class="mt-2" :message="form.errors.location" />
            </div>

            <div>
                <InputLabel for="bio" value="Bio" />
                <textarea id="bio" v-model="form.bio" rows="4" class="ui-input mt-1.5" placeholder="Tell us about yourself..." />
                <InputError class="mt-2" :message="form.errors.bio" />
            </div>

            <div class="flex items-center gap-4 pt-1">
                <PrimaryButton :disabled="form.processing">{{ form.processing ? 'Saving...' : 'Save career profile' }}</PrimaryButton>
                <Transition enter-active-class="transition ease-out duration-200" enter-from-class="opacity-0 translate-y-0.5" enter-to-class="opacity-100 translate-y-0" leave-active-class="transition ease-in duration-150" leave-from-class="opacity-100" leave-to-class="opacity-0">
                    <p v-if="form.recentlySuccessful" class="text-sm font-medium text-emerald-600 dark:text-emerald-400">Saved.</p>
                </Transition>
            </div>
        </form>
    </section>
</template>
