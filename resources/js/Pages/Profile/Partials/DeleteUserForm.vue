<script setup>
import DangerButton from '@/Components/DangerButton.vue';
import InputError from '@/Components/InputError.vue';
import InputLabel from '@/Components/InputLabel.vue';
import Modal from '@/Components/Modal.vue';
import SecondaryButton from '@/Components/SecondaryButton.vue';
import TextInput from '@/Components/TextInput.vue';
import { useForm } from '@inertiajs/vue3';
import useFormValidation, { validation as rules } from '@/composables/useFormValidation';
import { nextTick, ref } from 'vue';

const { validate } = useFormValidation();

const confirmingUserDeletion = ref(false);
const passwordInput = ref(null);

const form = useForm({
    password: '',
});

const confirmUserDeletion = () => {
    confirmingUserDeletion.value = true;
    nextTick(() => passwordInput.value?.focus());
};

const deleteUser = () => {
    if (!validate(form, { password: [rules.required()] })) return;

    form.delete(route('profile.destroy'), {
        preserveScroll: true,
        onSuccess: () => closeModal(),
        onError: () => passwordInput.value?.focus(),
        onFinish: () => form.reset(),
    });
};

const closeModal = () => {
    confirmingUserDeletion.value = false;
    form.clearErrors();
    form.reset();
};
</script>

<template>
    <section class="space-y-6">
        <header>
            <p class="text-xs font-semibold uppercase tracking-[0.14em] text-red-600 dark:text-red-400">Danger zone</p>
            <h2 class="mt-2 text-lg font-semibold tracking-tight text-slate-900 dark:text-gray-100">Delete account</h2>
            <p class="mt-1 text-sm text-slate-600 dark:text-gray-400 max-w-2xl">
                Once your account is deleted, all of its data will be permanently removed. Please download any information you want to keep before continuing.
            </p>
        </header>

        <DangerButton @click="confirmUserDeletion">Delete account</DangerButton>

        <Modal :show="confirmingUserDeletion" title="Delete account" max-width="lg" @close="closeModal">
            <template #description>
                <p class="mt-1 text-sm text-slate-600 dark:text-gray-400">This action is permanent and cannot be undone.</p>
            </template>

            <div class="px-6 py-5">
                <p class="text-sm text-slate-600 dark:text-gray-400">
                    Enter your password to confirm you want to permanently delete your account.
                </p>

                <div class="mt-5">
                    <InputLabel for="delete-password" value="Password" required />
                    <TextInput
                        id="delete-password"
                        ref="passwordInput"
                        v-model="form.password"
                        type="password"
                        class="mt-1.5 block w-full"
                        placeholder="Enter your password"
                        autocomplete="current-password"
                        @keyup.enter="deleteUser"
                    />
                    <InputError :message="form.errors.password" class="mt-2" />
                </div>
            </div>

            <div class="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 dark:border-gray-700 dark:bg-gray-800/60">
                <SecondaryButton @click="closeModal">Cancel</SecondaryButton>
                <DangerButton :disabled="form.processing" @click="deleteUser">
                    {{ form.processing ? 'Deleting...' : 'Delete account' }}
                </DangerButton>
            </div>
        </Modal>
    </section>
</template>
