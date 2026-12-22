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
    users: Object,
    filters: Object,
});

const search = ref(props.filters.search ?? '');
const roleFilter = ref(props.filters.role ?? '');

const showCreateModal = ref(false);
const showEditModal = ref(false);
const editingUser = ref(null);

const createForm = useForm({ name: '', email: '', password: '', password_confirmation: '', role: 'user' });
const editForm = useForm({ name: '', email: '', password: '', password_confirmation: '', role: 'user' });

const deletingUser = ref(null);
const confirmDelete = ref(false);

watch(search, (val) => {
    router.get(route('admin.users.index'), { search: val || '', role: roleFilter.value || '' }, { preserveState: true, replace: true });
});
watch(roleFilter, (val) => {
    router.get(route('admin.users.index'), { search: search.value || '', role: val || '' }, { preserveState: true, replace: true });
});

function openCreate() { createForm.reset(); createForm.clearErrors(); showCreateModal.value = true; }

const baseUserRules = {
    name: [rules.required(), rules.alphaSpaces('Name may only contain letters and spaces.'), rules.max(50)],
    email: [rules.required(), rules.email(), rules.max(255)],
    role: [rules.oneOf(['user', 'admin'])],
};

function submitCreate() {
    if (!validate(createForm, { ...baseUserRules, password: [rules.required(), rules.strongPassword()], password_confirmation: [rules.required(), rules.confirmed('password')] })) return;
    createForm.post(route('admin.users.store'), { onSuccess: () => { showCreateModal.value = false; createForm.reset('password', 'password_confirmation'); } });
}

function openEdit(user) {
    editingUser.value = user;
    editForm.reset(); editForm.clearErrors();
    editForm.name = user.name; editForm.email = user.email; editForm.role = user.role;
    showEditModal.value = true;
}

function submitEdit() {
    if (!validate(editForm, { ...baseUserRules, password: [rules.strongPassword()], password_confirmation: [rules.confirmed('password')] })) return;
    editForm.put(route('admin.users.update', editingUser.value.id), { onSuccess: () => { showEditModal.value = false; editingUser.value = null; editForm.reset('password', 'password_confirmation'); } });
}

function confirmDeleteUser(user) { deletingUser.value = user; confirmDelete.value = true; }
function destroyUser() {
    if (!deletingUser.value) return;
    router.delete(route('admin.users.destroy', deletingUser.value.id), { onSuccess: () => { confirmDelete.value = false; deletingUser.value = null; } });
}
</script>

<template>
    <Head title="Users" />

    <AuthenticatedLayout>
        <template #header>
            <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p class="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600 dark:text-indigo-400">People</p>
                    <h1 class="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-gray-100 sm:text-3xl">Users</h1>
                    <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-gray-400">Manage user accounts, roles, and access.</p>
                </div>
                <button type="button" class="ui-btn-primary shrink-0" @click="openCreate">
                    <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M12 4v16m8-8H4"/></svg>
                    Add user
                </button>
            </div>
        </template>

        <div class="bg-slate-50 py-8 dark:bg-gray-900 sm:py-10">
            <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div class="ui-card overflow-hidden">
                    <div class="flex flex-col gap-4 border-b border-slate-200 p-4 dark:border-gray-700 sm:flex-row sm:items-center">
                        <div class="min-w-0 flex-1">
                            <SearchInput v-model="search" placeholder="Search by name or email..." />
                        </div>
                        <div class="sm:w-44">
                            <label class="sr-only" for="user-role-filter">Filter by role</label>
                            <select id="user-role-filter" v-model="roleFilter" class="ui-select">
                                <option value="">All roles</option>
                                <option value="user">User</option>
                                <option value="admin">Admin</option>
                            </select>
                        </div>
                    </div>

                    <div class="overflow-x-auto">
                        <table class="min-w-full divide-y divide-slate-200 dark:divide-gray-700">
                            <thead class="bg-slate-50 dark:bg-gray-800/60">
                                <tr>
                                    <th class="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-gray-400">Name</th>
                                    <th class="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-gray-400">Email</th>
                                    <th class="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-gray-400">Role</th>
                                    <th class="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-gray-400">Joined</th>
                                    <th class="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-gray-400">Actions</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-200 dark:divide-gray-700">
                                <tr v-for="user in users.data" :key="user.id" class="transition-colors duration-150 hover:bg-slate-50 dark:hover:bg-gray-700/40">
                                    <td class="whitespace-nowrap px-6 py-4 text-sm font-medium text-slate-900 dark:text-gray-100">{{ user.name }}</td>
                                    <td class="whitespace-nowrap px-6 py-4 text-sm text-slate-600 dark:text-gray-400">{{ user.email }}</td>
                                    <td class="whitespace-nowrap px-6 py-4">
                                        <span :class="user.role === 'admin' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'" class="ui-badge capitalize">
                                            {{ user.role }}
                                        </span>
                                    </td>
                                    <td class="whitespace-nowrap px-6 py-4 text-sm text-slate-600 dark:text-gray-400">{{ new Date(user.created_at).toLocaleDateString() }}</td>
                                    <td class="whitespace-nowrap px-6 py-4 text-right">
                                        <div class="flex items-center justify-end gap-1">
                                            <Link :href="route('admin.users.profile', user.id)" class="ui-icon-btn" data-tooltip="View profile" aria-label="View profile">
                                                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.5 20.118a7.5 7.5 0 0115 0A17.933 17.933 0 0112 21.75c-2.68 0-5.216-.584-7.5-1.632z"/></svg>
                                            </Link>
                                            <button type="button" class="ui-icon-btn" data-tooltip="Edit user" aria-label="Edit user" @click="openEdit(user)">
                                                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zM19.5 7.125L16.862 4.487"/></svg>
                                            </button>
                                            <button type="button" class="ui-icon-btn ui-icon-btn-danger" data-tooltip="Delete user" aria-label="Delete user" @click="confirmDeleteUser(user)">
                                                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"/></svg>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                                <tr v-if="!users.data.length">
                                    <td colspan="5" class="px-6 py-14 text-center">
                                        <p class="text-sm font-medium text-slate-900 dark:text-gray-100">No users found</p>
                                        <p class="mt-1 text-sm text-slate-500 dark:text-gray-400">Try adjusting your search or filters.</p>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div v-if="users.links && users.links.length > 3" class="flex flex-col gap-3 border-t border-slate-200 px-4 py-4 dark:border-gray-700 sm:flex-row sm:items-center sm:justify-between">
                        <p class="text-sm text-slate-600 dark:text-gray-400">Showing {{ users.from }} to {{ users.to }} of {{ users.total }} results</p>
                        <div class="flex flex-wrap gap-1">
                            <Link v-for="link in users.links" :key="link.label" :href="link.url || '#'" v-html="link.label"
                                :class="[
                                    'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-150',
                                    link.active ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100 dark:text-gray-400 dark:hover:bg-gray-700',
                                    !link.url && 'pointer-events-none opacity-50',
                                ]" />
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <Modal :show="showCreateModal" title="Create user" max-width="lg" @close="showCreateModal = false">
            <template #description><p class="mt-1 text-sm text-slate-600 dark:text-gray-400">Add a new user account and assign a role.</p></template>
            <form @submit.prevent="submitCreate">
                <div class="space-y-5 px-6 py-5">
                    <div>
                        <InputLabel for="create-name" value="Full name" required />
                        <TextInput id="create-name" v-model="createForm.name" type="text" class="mt-1.5 block w-full" autofocus required />
                        <InputError :message="createForm.errors.name" />
                    </div>
                    <div>
                        <InputLabel for="create-email" value="Email address" required />
                        <TextInput id="create-email" v-model="createForm.email" type="email" class="mt-1.5 block w-full" required />
                        <InputError :message="createForm.errors.email" />
                    </div>
                    <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div>
                            <InputLabel for="create-password" value="Password" required />
                            <TextInput id="create-password" v-model="createForm.password" type="password" class="mt-1.5 block w-full" required />
                            <InputError :message="createForm.errors.password" />
                        </div>
                        <div>
                            <InputLabel for="create-password-confirmation" value="Confirm password" required />
                            <TextInput id="create-password-confirmation" v-model="createForm.password_confirmation" type="password" class="mt-1.5 block w-full" required />
                            <InputError :message="createForm.errors.password_confirmation" />
                        </div>
                    </div>
                    <div>
                        <InputLabel for="create-role" value="Role" />
                        <select id="create-role" v-model="createForm.role" class="ui-select mt-1.5">
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                        </select>
                        <InputError :message="createForm.errors.role" />
                    </div>
                </div>
                <div class="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 dark:border-gray-700 dark:bg-gray-800/60">
                    <SecondaryButton type="button" @click="showCreateModal = false">Cancel</SecondaryButton>
                    <PrimaryButton :disabled="createForm.processing">{{ createForm.processing ? 'Creating...' : 'Create user' }}</PrimaryButton>
                </div>
            </form>
        </Modal>

        <Modal :show="showEditModal" title="Edit user" max-width="lg" @close="showEditModal = false">
            <template #description><p class="mt-1 text-sm text-slate-600 dark:text-gray-400">Update account details and role.</p></template>
            <form @submit.prevent="submitEdit">
                <div class="space-y-5 px-6 py-5">
                    <div>
                        <InputLabel for="edit-name" value="Full name" required />
                        <TextInput id="edit-name" v-model="editForm.name" type="text" class="mt-1.5 block w-full" required />
                        <InputError :message="editForm.errors.name" />
                    </div>
                    <div>
                        <InputLabel for="edit-email" value="Email address" required />
                        <TextInput id="edit-email" v-model="editForm.email" type="email" class="mt-1.5 block w-full" required />
                        <InputError :message="editForm.errors.email" />
                    </div>
                    <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div>
                            <InputLabel for="edit-password" value="New password" />
                            <TextInput id="edit-password" v-model="editForm.password" type="password" class="mt-1.5 block w-full" placeholder="Leave blank to keep current" />
                            <InputError :message="editForm.errors.password" />
                        </div>
                        <div>
                            <InputLabel for="edit-password-confirmation" value="Confirm new password" />
                            <TextInput id="edit-password-confirmation" v-model="editForm.password_confirmation" type="password" class="mt-1.5 block w-full" />
                            <InputError :message="editForm.errors.password_confirmation" />
                        </div>
                    </div>
                    <div>
                        <InputLabel for="edit-role" value="Role" />
                        <select id="edit-role" v-model="editForm.role" class="ui-select mt-1.5">
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                        </select>
                        <InputError :message="editForm.errors.role" />
                    </div>
                </div>
                <div class="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 dark:border-gray-700 dark:bg-gray-800/60">
                    <SecondaryButton type="button" @click="showEditModal = false">Cancel</SecondaryButton>
                    <PrimaryButton :disabled="editForm.processing">{{ editForm.processing ? 'Saving...' : 'Save changes' }}</PrimaryButton>
                </div>
            </form>
        </Modal>

        <Modal :show="confirmDelete" title="Delete user" max-width="md" @close="confirmDelete = false">
            <template #description><p class="mt-1 text-sm text-slate-600 dark:text-gray-400">This action cannot be undone.</p></template>
            <div class="px-6 py-5">
                <p class="text-sm text-slate-600 dark:text-gray-400">
                    Are you sure you want to delete <span class="font-semibold text-slate-900 dark:text-gray-100">{{ deletingUser?.name }}</span>? Their account and associated data will be permanently removed.
                </p>
            </div>
            <div class="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 dark:border-gray-700 dark:bg-gray-800/60">
                <SecondaryButton @click="confirmDelete = false">Cancel</SecondaryButton>
                <DangerButton @click="destroyUser">Delete user</DangerButton>
            </div>
        </Modal>
    </AuthenticatedLayout>
</template>
