<script setup>
import DangerButton from '@/Components/DangerButton.vue';
import InputError from '@/Components/InputError.vue';
import InputLabel from '@/Components/InputLabel.vue';
import Modal from '@/Components/Modal.vue';
import PrimaryButton from '@/Components/PrimaryButton.vue';
import SecondaryButton from '@/Components/SecondaryButton.vue';
import TextInput from '@/Components/TextInput.vue';
import Checkbox from '@/Components/Checkbox.vue';
import { useForm } from '@inertiajs/vue3';
import useFormValidation, { validation as rules } from '@/composables/useFormValidation';
import { ref } from 'vue';

const { validate } = useFormValidation();

const props = defineProps({
    profile: Object,
});

const editing = ref(null);
const adding = ref(false);
const deletingId = ref(null);

const form = useForm({
    company: '',
    title: '',
    description: '',
    start_date: '',
    end_date: '',
    is_current: false,
});

const startAdd = () => { form.reset(); adding.value = true; editing.value = null; };
const startEdit = (work) => {
    form.reset();
    form.company = work.company;
    form.title = work.title;
    form.description = work.description ?? '';
    form.start_date = work.start_date ?? '';
    form.end_date = work.end_date ?? '';
    form.is_current = !!work.is_current;
    editing.value = work.id;
    adding.value = false;
};
const cancel = () => { form.reset(); editing.value = null; adding.value = false; };

const submit = () => {
    if (!validate(form, {
        company: [rules.required(), rules.max(255)],
        title: [rules.required(), rules.max(255)],
        description: [rules.max(10000)],
        start_date: [rules.date()],
        end_date: [rules.date(), rules.afterOrEqualField('start_date', 'End date must be on or after the start date.')],
    })) return;

    if (adding.value) form.post(route('profile.work-experience.store'), { preserveScroll: true, onSuccess: () => cancel() });
    else form.patch(route('profile.work-experience.update', editing.value), { preserveScroll: true, onSuccess: () => cancel() });
};

const destroy = (work) => { deletingId.value = work.id; };
const confirmDestroy = () => {
    form.delete(route('profile.work-experience.destroy', deletingId.value), { preserveScroll: true, onFinish: () => { deletingId.value = null; } });
};

const formatDate = (date) => {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
};
</script>

<template>
    <section>
        <header class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
                <p class="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600 dark:text-indigo-400">Background</p>
                <h2 class="mt-2 text-lg font-semibold tracking-tight text-slate-900 dark:text-gray-100">Work experience</h2>
                <p class="mt-1 text-sm text-slate-600 dark:text-gray-400">Add your work history.</p>
            </div>
            <button v-if="!adding && !editing" type="button" class="ui-btn-secondary shrink-0" @click="startAdd">
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M12 4v16m8-8H4"/></svg>
                Add experience
            </button>
        </header>

        <div v-if="adding || editing" class="mt-6 rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-gray-700 dark:bg-gray-900/30">
            <h3 class="text-sm font-semibold text-slate-900 dark:text-gray-100">{{ adding ? 'Add work experience' : 'Edit work experience' }}</h3>
            <form class="mt-4 space-y-4" @submit.prevent="submit">
                <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <InputLabel for="company" value="Company" required />
                        <TextInput id="company" v-model="form.company" type="text" class="mt-1.5 block w-full" required />
                        <InputError class="mt-2" :message="form.errors.company" />
                    </div>
                    <div>
                        <InputLabel for="title" value="Job title" required />
                        <TextInput id="title" v-model="form.title" type="text" class="mt-1.5 block w-full" required />
                        <InputError class="mt-2" :message="form.errors.title" />
                    </div>
                </div>

                <div>
                    <InputLabel for="description" value="Description" />
                    <textarea id="description" v-model="form.description" rows="3" class="ui-input mt-1.5" placeholder="What did you work on?" />
                    <InputError class="mt-2" :message="form.errors.description" />
                </div>

                <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <InputLabel for="work_start_date" value="Start date" />
                        <TextInput id="work_start_date" v-model="form.start_date" type="date" class="mt-1.5 block w-full" />
                        <InputError class="mt-2" :message="form.errors.start_date" />
                    </div>
                    <div>
                        <InputLabel for="work_end_date" value="End date" />
                        <TextInput id="work_end_date" v-model="form.end_date" type="date" class="mt-1.5 block w-full" :disabled="form.is_current" />
                        <InputError class="mt-2" :message="form.errors.end_date" />
                    </div>
                </div>

                <label class="flex items-center gap-2.5">
                    <Checkbox v-model:checked="form.is_current" name="is_current" />
                    <span class="text-sm text-slate-700 dark:text-gray-300">I currently work here</span>
                </label>

                <div class="flex items-center gap-3 pt-1">
                    <PrimaryButton :disabled="form.processing">{{ adding ? 'Add experience' : 'Save changes' }}</PrimaryButton>
                    <SecondaryButton type="button" @click="cancel">Cancel</SecondaryButton>
                </div>
            </form>
        </div>

        <div v-if="profile?.work_experience?.length" class="mt-5 space-y-3">
            <div v-for="work in profile.work_experience" :key="work.id" class="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 transition-colors duration-200 hover:border-slate-300 dark:border-gray-700 dark:hover:border-gray-600 sm:flex-row sm:items-start sm:justify-between">
                <div class="min-w-0">
                    <p class="font-medium text-slate-900 dark:text-gray-100">{{ work.title }}</p>
                    <p class="text-sm text-slate-600 dark:text-gray-400">{{ work.company }}</p>
                    <p v-if="work.start_date" class="mt-1 text-xs text-slate-500 dark:text-gray-500">
                        {{ formatDate(work.start_date) }} – {{ work.is_current ? 'Present' : formatDate(work.end_date) }}
                    </p>
                    <p v-if="work.description" class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-gray-400">{{ work.description }}</p>
                </div>
                <div class="flex items-center gap-1 shrink-0">
                    <button type="button" class="ui-icon-btn" data-tooltip="Edit experience" aria-label="Edit experience" @click="startEdit(work)">
                        <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zM19.5 7.125L16.862 4.487M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"/></svg>
                    </button>
                    <button type="button" class="ui-icon-btn ui-icon-btn-danger" data-tooltip="Delete experience" aria-label="Delete experience" @click="destroy(work)">
                        <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"/></svg>
                    </button>
                </div>
            </div>
        </div>
        <p v-else-if="!adding && !editing" class="mt-5 rounded-xl border border-dashed border-slate-300 px-4 py-6 text-center text-sm text-slate-500 dark:border-gray-700 dark:text-gray-400">
            No work experience entries yet.
        </p>

        <Modal :show="deletingId !== null" title="Delete work experience" max-width="md" @close="deletingId = null">
            <template #description>
                <p class="mt-1 text-sm text-slate-600 dark:text-gray-400">This action cannot be undone.</p>
            </template>
            <div class="px-6 py-5 text-sm text-slate-600 dark:text-gray-400">
                This will permanently remove this work experience entry from your profile.
            </div>
            <div class="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 dark:border-gray-700 dark:bg-gray-800/60">
                <SecondaryButton @click="deletingId = null">Cancel</SecondaryButton>
                <DangerButton :disabled="form.processing" @click="confirmDestroy">{{ form.processing ? 'Deleting...' : 'Delete entry' }}</DangerButton>
            </div>
        </Modal>
    </section>
</template>
