<script setup>
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout.vue';
import { Head, Link, useForm, router } from '@inertiajs/vue3';
import { ref, watch } from 'vue';
import SearchInput from '@/Components/SearchInput.vue';
import InputLabel from '@/Components/InputLabel.vue';
import InputError from '@/Components/InputError.vue';
import PrimaryButton from '@/Components/PrimaryButton.vue';
import SecondaryButton from '@/Components/SecondaryButton.vue';
import DangerButton from '@/Components/DangerButton.vue';
import Modal from '@/Components/Modal.vue';
import TextInput from '@/Components/TextInput.vue';
import useFormValidation, { validation as rules } from '@/composables/useFormValidation';

const { validate } = useFormValidation();

const props = defineProps({
    categories: Object,
    filters: Object,
});

const search = ref(props.filters.search ?? '');
const showCreateModal = ref(false);
const showEditModal = ref(false);
const editingCategory = ref(null);
const deletingCategory = ref(null);
const confirmDelete = ref(false);

const createForm = useForm({ name: '' });
const editForm = useForm({ name: '' });

watch(search, (val) => {
    router.get(route('admin.skill-categories.index'), { search: val || '' }, { preserveState: true, replace: true });
});

function openCreate() { createForm.reset(); createForm.clearErrors(); showCreateModal.value = true; }

const categoryRules = {
    name: [rules.required(), rules.max(50), rules.regex(/^[a-zA-Z0-9\s\-]+$/, 'The category name may only contain letters, numbers, spaces, and hyphens.')],
};

function submitCreate() {
    if (!validate(createForm, categoryRules)) return;
    createForm.post(route('admin.skill-categories.store'), { onSuccess: () => { showCreateModal.value = false; createForm.reset(); } });
}

function openEdit(category) {
    editingCategory.value = category;
    editForm.reset(); editForm.clearErrors();
    editForm.name = category.name;
    showEditModal.value = true;
}

function submitEdit() {
    if (!validate(editForm, categoryRules)) return;
    editForm.put(route('admin.skill-categories.update', editingCategory.value.id), { onSuccess: () => { showEditModal.value = false; editingCategory.value = null; } });
}

function confirmDeleteCategory(category) { deletingCategory.value = category; confirmDelete.value = true; }
function destroyCategory() {
    if (!deletingCategory.value) return;
    router.delete(route('admin.skill-categories.destroy', deletingCategory.value.id), { onSuccess: () => { confirmDelete.value = false; deletingCategory.value = null; } });
}
</script>

<template>
    <Head title="Skill Categories" />

    <AuthenticatedLayout>
        <template #header>
            <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p class="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600 dark:text-indigo-400">Catalog</p>
                    <h1 class="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-gray-100 sm:text-3xl">Skill categories</h1>
                    <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-gray-400">Organize skills into clear categories.</p>
                </div>
                <button type="button" class="ui-btn-primary shrink-0" @click="openCreate">
                    <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M12 4v16m8-8H4"/></svg>
                    Add category
                </button>
            </div>
        </template>

        <div class="bg-slate-50 py-8 dark:bg-gray-900 sm:py-10">
            <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div class="ui-card overflow-hidden">
                    <div class="border-b border-slate-200 p-4 dark:border-gray-700">
                        <div class="max-w-md">
                            <SearchInput v-model="search" placeholder="Search categories..." />
                        </div>
                    </div>

                    <div class="overflow-x-auto">
                        <table class="min-w-full divide-y divide-slate-200 dark:divide-gray-700">
                            <thead class="bg-slate-50 dark:bg-gray-800/60">
                                <tr>
                                    <th class="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-gray-400">Name</th>
                                    <th class="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-gray-400">Slug</th>
                                    <th class="px-6 py-3.5 text-center text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-gray-400">Skills</th>
                                    <th class="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-gray-400">Actions</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-200 dark:divide-gray-700">
                                <tr v-for="category in categories.data" :key="category.id" class="transition-colors duration-150 hover:bg-slate-50 dark:hover:bg-gray-700/40">
                                    <td class="whitespace-nowrap px-6 py-4 text-sm font-medium text-slate-900 dark:text-gray-100">{{ category.name }}</td>
                                    <td class="whitespace-nowrap px-6 py-4 text-sm text-slate-500 dark:text-gray-400">{{ category.slug }}</td>
                                    <td class="whitespace-nowrap px-6 py-4 text-center">
                                        <span class="ui-badge bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">{{ category.skills_count }}</span>
                                    </td>
                                    <td class="whitespace-nowrap px-6 py-4 text-right">
                                        <div class="flex items-center justify-end gap-1">
                                            <button type="button" class="ui-icon-btn" data-tooltip="Edit category" aria-label="Edit category" @click="openEdit(category)">
                                                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zM19.5 7.125L16.862 4.487"/></svg>
                                            </button>
                                            <button type="button" class="ui-icon-btn ui-icon-btn-danger" data-tooltip="Delete category" aria-label="Delete category" @click="confirmDeleteCategory(category)">
                                                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"/></svg>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                                <tr v-if="!categories.data.length">
                                    <td colspan="4" class="px-6 py-14 text-center">
                                        <p class="text-sm font-medium text-slate-900 dark:text-gray-100">No categories found</p>
                                        <p class="mt-1 text-sm text-slate-500 dark:text-gray-400">Try a different search or add a new category.</p>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div v-if="categories.links && categories.links.length > 3" class="flex flex-col gap-3 border-t border-slate-200 px-4 py-4 dark:border-gray-700 sm:flex-row sm:items-center sm:justify-between">
                        <p class="text-sm text-slate-600 dark:text-gray-400">Showing {{ categories.from }} to {{ categories.to }} of {{ categories.total }} results</p>
                        <div class="flex flex-wrap gap-1">
                            <Link v-for="link in categories.links" :key="link.label" :href="link.url || '#'" v-html="link.label"
                                :class="['rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-150', link.active ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100 dark:text-gray-400 dark:hover:bg-gray-700', !link.url && 'pointer-events-none opacity-50']" />
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <Modal :show="showCreateModal" title="Create category" max-width="md" @close="showCreateModal = false">
            <template #description><p class="mt-1 text-sm text-slate-600 dark:text-gray-400">Add a new skill category.</p></template>
            <form @submit.prevent="submitCreate">
                <div class="px-6 py-5">
                    <InputLabel for="create-name" value="Category name" required />
                    <TextInput id="create-name" v-model="createForm.name" type="text" class="mt-1.5 block w-full" autofocus required />
                    <InputError :message="createForm.errors.name" />
                </div>
                <div class="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 dark:border-gray-700 dark:bg-gray-800/60">
                    <SecondaryButton type="button" @click="showCreateModal = false">Cancel</SecondaryButton>
                    <PrimaryButton :disabled="createForm.processing">{{ createForm.processing ? 'Creating...' : 'Create category' }}</PrimaryButton>
                </div>
            </form>
        </Modal>

        <Modal :show="showEditModal" title="Edit category" max-width="md" @close="showEditModal = false">
            <template #description><p class="mt-1 text-sm text-slate-600 dark:text-gray-400">Update the category name.</p></template>
            <form @submit.prevent="submitEdit">
                <div class="px-6 py-5">
                    <InputLabel for="edit-name" value="Category name" required />
                    <TextInput id="edit-name" v-model="editForm.name" type="text" class="mt-1.5 block w-full" required />
                    <InputError :message="editForm.errors.name" />
                </div>
                <div class="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 dark:border-gray-700 dark:bg-gray-800/60">
                    <SecondaryButton type="button" @click="showEditModal = false">Cancel</SecondaryButton>
                    <PrimaryButton :disabled="editForm.processing">{{ editForm.processing ? 'Saving...' : 'Save changes' }}</PrimaryButton>
                </div>
            </form>
        </Modal>

        <Modal :show="confirmDelete" title="Delete category" max-width="md" @close="confirmDelete = false">
            <template #description><p class="mt-1 text-sm text-slate-600 dark:text-gray-400">This action cannot be undone.</p></template>
            <div class="px-6 py-5">
                <p class="text-sm text-slate-600 dark:text-gray-400">
                    Are you sure you want to delete <span class="font-semibold text-slate-900 dark:text-gray-100">{{ deletingCategory?.name }}</span>?
                </p>
            </div>
            <div class="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 dark:border-gray-700 dark:bg-gray-800/60">
                <SecondaryButton @click="confirmDelete = false">Cancel</SecondaryButton>
                <DangerButton @click="destroyCategory">Delete category</DangerButton>
            </div>
        </Modal>
    </AuthenticatedLayout>
</template>
