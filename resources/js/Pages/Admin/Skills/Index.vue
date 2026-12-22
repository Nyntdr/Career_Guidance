<script setup>
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout.vue';
import { Head, Link, useForm, router } from '@inertiajs/vue3';
import { ref, watch } from 'vue';
import SearchInput from '@/Components/SearchInput.vue';
import TextInput from '@/Components/TextInput.vue';
import InputLabel from '@/Components/InputLabel.vue';
import InputError from '@/Components/InputError.vue';
import PrimaryButton from '@/Components/PrimaryButton.vue';
import SecondaryButton from '@/Components/SecondaryButton.vue';
import DangerButton from '@/Components/DangerButton.vue';
import Modal from '@/Components/Modal.vue';
import useFormValidation, { validation as rules } from '@/composables/useFormValidation';

const { validate } = useFormValidation();

const props = defineProps({
    skills: Object,
    categories: Array,
    filters: Object,
});

const search = ref(props.filters.search ?? '');
const categoryFilter = ref(props.filters.category ?? '');
const deletingSkill = ref(null);
const confirmDelete = ref(false);

const showCreateModal = ref(false);
const showEditModal = ref(false);
const showImportModal = ref(false);
const editingSkill = ref(null);

const createForm = useForm({ name: '', category_id: '' });
const editForm = useForm({ name: '', category_id: '' });
const importForm = useForm({ csv: null });

watch(search, (val) => {
    router.get(route('admin.skills.index'), { search: val || '', category: categoryFilter.value || '' }, { preserveState: true, replace: true });
});
watch(categoryFilter, (val) => {
    router.get(route('admin.skills.index'), { search: search.value || '', category: val || '' }, { preserveState: true, replace: true });
});

function openCreate() { createForm.reset(); createForm.clearErrors(); showCreateModal.value = true; }

const skillRules = {
    name: [rules.required(), rules.max(50), rules.regex(/^[a-zA-Z0-9\s\-\.\+#]+$/, 'The skill name contains invalid characters.')],
    category_id: [rules.required('Please select a category.')],
};

function submitCreate() {
    if (!validate(createForm, skillRules)) return;
    createForm.post(route('admin.skills.store'), { onSuccess: () => { showCreateModal.value = false; createForm.reset(); } });
}

function openEdit(skill) {
    editingSkill.value = skill;
    editForm.reset(); editForm.clearErrors();
    editForm.name = skill.name; editForm.category_id = skill.category_id;
    showEditModal.value = true;
}

function submitEdit() {
    if (!validate(editForm, skillRules)) return;
    editForm.put(route('admin.skills.update', editingSkill.value.id), { onSuccess: () => { showEditModal.value = false; editingSkill.value = null; } });
}

function openImport() { importForm.reset(); importForm.clearErrors(); importForm.csv = null; showImportModal.value = true; }
function submitImport() {
    if (!validate(importForm, { csv: [rules.required('Please choose a CSV file to import.')] })) return;
    importForm.post(route('admin.skills.import'), { onSuccess: () => { showImportModal.value = false; importForm.reset(); } });
}

function confirmDeleteSkill(skill) { deletingSkill.value = skill; confirmDelete.value = true; }
function destroySkill() {
    if (!deletingSkill.value) return;
    router.delete(route('admin.skills.destroy', deletingSkill.value.id), { onSuccess: () => { confirmDelete.value = false; deletingSkill.value = null; } });
}
</script>

<template>
    <Head title="Skills" />

    <AuthenticatedLayout>
        <template #header>
            <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p class="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600 dark:text-indigo-400">Catalog</p>
                    <h1 class="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-gray-100 sm:text-3xl">Skills</h1>
                    <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-gray-400">Manage the skill library used across roles, jobs, and recommendations.</p>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                    <button type="button" class="ui-btn-secondary" @click="openImport">
                        <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"/></svg>
                        Import CSV
                    </button>
                    <button type="button" class="ui-btn-primary" @click="openCreate">
                        <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M12 4v16m8-8H4"/></svg>
                        Add skill
                    </button>
                </div>
            </div>
        </template>

        <div class="bg-slate-50 py-8 dark:bg-gray-900 sm:py-10">
            <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div class="ui-card overflow-hidden">
                    <div class="flex flex-col gap-4 border-b border-slate-200 p-4 dark:border-gray-700 sm:flex-row sm:items-center">
                        <div class="min-w-0 flex-1">
                            <SearchInput v-model="search" placeholder="Search skills..." />
                        </div>
                        <div class="sm:w-56">
                            <label class="sr-only" for="skill-category-filter">Filter by category</label>
                            <select id="skill-category-filter" v-model="categoryFilter" class="ui-select">
                                <option value="">All categories</option>
                                <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
                            </select>
                        </div>
                    </div>

                    <div class="overflow-x-auto">
                        <table class="min-w-full divide-y divide-slate-200 dark:divide-gray-700">
                            <thead class="bg-slate-50 dark:bg-gray-800/60">
                                <tr>
                                    <th class="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-gray-400">Name</th>
                                    <th class="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-gray-400">Category</th>
                                    <th class="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-gray-400">Actions</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-200 dark:divide-gray-700">
                                <tr v-for="skill in skills.data" :key="skill.id" class="transition-colors duration-150 hover:bg-slate-50 dark:hover:bg-gray-700/40">
                                    <td class="whitespace-nowrap px-6 py-4 text-sm font-medium text-slate-900 dark:text-gray-100">{{ skill.name }}</td>
                                    <td class="whitespace-nowrap px-6 py-4">
                                        <span class="ui-badge bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">{{ skill.category?.name }}</span>
                                    </td>
                                    <td class="whitespace-nowrap px-6 py-4 text-right">
                                        <div class="flex items-center justify-end gap-1">
                                            <button type="button" class="ui-icon-btn" data-tooltip="Edit skill" aria-label="Edit skill" @click="openEdit(skill)">
                                                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zM19.5 7.125L16.862 4.487"/></svg>
                                            </button>
                                            <button type="button" class="ui-icon-btn ui-icon-btn-danger" data-tooltip="Delete skill" aria-label="Delete skill" @click="confirmDeleteSkill(skill)">
                                                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"/></svg>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                                <tr v-if="!skills.data.length">
                                    <td colspan="3" class="px-6 py-14 text-center">
                                        <p class="text-sm font-medium text-slate-900 dark:text-gray-100">No skills found</p>
                                        <p class="mt-1 text-sm text-slate-500 dark:text-gray-400">Try adjusting your search or filters.</p>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div v-if="skills.links && skills.links.length > 3" class="flex flex-col gap-3 border-t border-slate-200 px-4 py-4 dark:border-gray-700 sm:flex-row sm:items-center sm:justify-between">
                        <p class="text-sm text-slate-600 dark:text-gray-400">Showing {{ skills.from }} to {{ skills.to }} of {{ skills.total }} results</p>
                        <div class="flex flex-wrap gap-1">
                            <Link v-for="link in skills.links" :key="link.label" :href="link.url || '#'" v-html="link.label"
                                :class="['rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-150', link.active ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100 dark:text-gray-400 dark:hover:bg-gray-700', !link.url && 'pointer-events-none opacity-50']" />
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <Modal :show="showCreateModal" title="Create skill" max-width="md" @close="showCreateModal = false">
            <template #description><p class="mt-1 text-sm text-slate-600 dark:text-gray-400">Add a new skill to the library.</p></template>
            <form @submit.prevent="submitCreate">
                <div class="space-y-5 px-6 py-5">
                    <div>
                        <InputLabel for="create-name" value="Skill name" required />
                        <TextInput id="create-name" v-model="createForm.name" type="text" class="mt-1.5 block w-full" autofocus required />
                        <InputError :message="createForm.errors.name" />
                    </div>
                    <div>
                        <InputLabel for="create-category" value="Category" required />
                        <select id="create-category" v-model="createForm.category_id" class="ui-select mt-1.5" required>
                            <option value="">Select category</option>
                            <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
                        </select>
                        <InputError :message="createForm.errors.category_id" />
                    </div>
                </div>
                <div class="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 dark:border-gray-700 dark:bg-gray-800/60">
                    <SecondaryButton type="button" @click="showCreateModal = false">Cancel</SecondaryButton>
                    <PrimaryButton :disabled="createForm.processing">{{ createForm.processing ? 'Creating...' : 'Create skill' }}</PrimaryButton>
                </div>
            </form>
        </Modal>

        <Modal :show="showEditModal" title="Edit skill" max-width="md" @close="showEditModal = false">
            <template #description><p class="mt-1 text-sm text-slate-600 dark:text-gray-400">Update the skill name or category.</p></template>
            <form @submit.prevent="submitEdit">
                <div class="space-y-5 px-6 py-5">
                    <div>
                        <InputLabel for="edit-name" value="Skill name" required />
                        <TextInput id="edit-name" v-model="editForm.name" type="text" class="mt-1.5 block w-full" required />
                        <InputError :message="editForm.errors.name" />
                    </div>
                    <div>
                        <InputLabel for="edit-category" value="Category" required />
                        <select id="edit-category" v-model="editForm.category_id" class="ui-select mt-1.5" required>
                            <option value="">Select category</option>
                            <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
                        </select>
                        <InputError :message="editForm.errors.category_id" />
                    </div>
                </div>
                <div class="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 dark:border-gray-700 dark:bg-gray-800/60">
                    <SecondaryButton type="button" @click="showEditModal = false">Cancel</SecondaryButton>
                    <PrimaryButton :disabled="editForm.processing">{{ editForm.processing ? 'Saving...' : 'Save changes' }}</PrimaryButton>
                </div>
            </form>
        </Modal>

        <Modal :show="showImportModal" title="Import skills" max-width="lg" @close="showImportModal = false">
            <template #description><p class="mt-1 text-sm text-slate-600 dark:text-gray-400">Upload a CSV file to add skills in bulk.</p></template>
            <form @submit.prevent="submitImport">
                <div class="space-y-4 px-6 py-5">
                    <div class="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:border-gray-700 dark:bg-gray-900/40 dark:text-gray-400">
                        <p>Format: <code class="rounded bg-white px-1.5 py-0.5 text-xs text-slate-800 ring-1 ring-slate-200 dark:bg-gray-800 dark:text-gray-200 dark:ring-gray-700">name,category_name</code> (one skill per row).</p>
                        <a :href="route('admin.skills.import-template')" class="mt-2 inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300">
                            Download sample CSV
                        </a>
                    </div>
                    <div>
                        <InputLabel value="CSV file" required />
                        <input type="file" accept=".csv,.txt" @input="importForm.csv = $event.target.files[0]" class="mt-1.5 block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100 dark:text-gray-400 dark:file:bg-indigo-900/40 dark:file:text-indigo-300 dark:hover:file:bg-indigo-900/60" />
                        <InputError :message="importForm.errors.csv" />
                    </div>
                </div>
                <div class="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 dark:border-gray-700 dark:bg-gray-800/60">
                    <SecondaryButton type="button" @click="showImportModal = false">Cancel</SecondaryButton>
                    <PrimaryButton :disabled="importForm.processing">{{ importForm.processing ? 'Importing...' : 'Import skills' }}</PrimaryButton>
                </div>
            </form>
        </Modal>

        <Modal :show="confirmDelete" title="Delete skill" max-width="md" @close="confirmDelete = false">
            <template #description><p class="mt-1 text-sm text-slate-600 dark:text-gray-400">This action cannot be undone.</p></template>
            <div class="px-6 py-5">
                <p class="text-sm text-slate-600 dark:text-gray-400">
                    Are you sure you want to delete <span class="font-semibold text-slate-900 dark:text-gray-100">{{ deletingSkill?.name }}</span>?
                </p>
            </div>
            <div class="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 dark:border-gray-700 dark:bg-gray-800/60">
                <SecondaryButton @click="confirmDelete = false">Cancel</SecondaryButton>
                <DangerButton @click="destroySkill">Delete skill</DangerButton>
            </div>
        </Modal>
    </AuthenticatedLayout>
</template>
