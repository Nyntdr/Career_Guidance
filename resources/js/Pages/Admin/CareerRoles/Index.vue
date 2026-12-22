<script setup>
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout.vue';
import { Head, Link, useForm, router } from '@inertiajs/vue3';
import { ref, computed, watch } from 'vue';
import SearchInput from '@/Components/SearchInput.vue';
import TextInput from '@/Components/TextInput.vue';
import InputLabel from '@/Components/InputLabel.vue';
import InputError from '@/Components/InputError.vue';
import PrimaryButton from '@/Components/PrimaryButton.vue';
import DangerButton from '@/Components/DangerButton.vue';
import Modal from '@/Components/Modal.vue';
import useFormValidation, { validation as rules } from '@/composables/useFormValidation';

const { validate } = useFormValidation();

const props = defineProps({
    roles: Object,
    skills: Array,
    filters: Object,
});

const search = ref(props.filters.search ?? '');
const showCreateModal = ref(false);
const showEditModal = ref(false);
const editingRole = ref(null);
const deletingRole = ref(null);
const confirmDelete = ref(false);

const skillSearch = ref('');

const groupedSkills = computed(() => {
    const map = {};
    for (const s of props.skills) {
        const cat = s.category?.name ?? 'Uncategorized';
        if (!map[cat]) map[cat] = [];
        map[cat].push(s);
    }
    return map;
});

const filteredSkills = computed(() => {
    const q = skillSearch.value.toLowerCase();
    const map = {};
    for (const [cat, list] of Object.entries(groupedSkills.value)) {
        const f = list.filter(s => s.name.toLowerCase().includes(q));
        if (f.length) map[cat] = f;
    }
    return map;
});

function defaultFormData() {
    return {
        title: '', description: '', typical_seniority: '',
        salary_min: '', salary_max: '',
        growth_outlook: '',
        skills: [],
    };
}

const createForm = useForm(defaultFormData());
const editForm = useForm(defaultFormData());
const createSelectedSkills = ref([]);
const editSelectedSkills = ref([]);

watch(search, (val) => {
    router.get(route('admin.career-roles.index'), { search: val || '' }, { preserveState: true, replace: true });
});

function toggleSkill(arr, skill) {
    const i = arr.findIndex(s => s.id === skill.id);
    if (i > -1) { arr.splice(i, 1); }
    else { arr.push({ id: skill.id, name: skill.name, importance: 'essential', min_proficiency: 3 }); }
}

function isSkillSelected(arr, id) {
    return arr.some(s => s.id === id);
}

function openCreate() {
    createForm.reset();
    createForm.clearErrors();
    createSelectedSkills.value = [];
    skillSearch.value = '';
    showCreateModal.value = true;
}

function validateCareerRole(form) {
    const valid = validate(form, {
        title: [
            rules.required(),
            rules.alphaSpaces('Title may only contain letters and spaces.'),
            rules.max(50)
        ],
        description: [rules.required(), rules.maxWords(250)],
        typical_seniority: [rules.required()],
        growth_outlook: [rules.required(), rules.maxWords(250)],
        salary_min: [rules.required()],
        salary_max: [rules.required()],
    });

    const minRaw = form.salary_min;
    const maxRaw = form.salary_max;
    const min = (minRaw === '' || minRaw == null) ? null : Number(minRaw);
    const max = (maxRaw === '' || maxRaw == null) ? null : Number(maxRaw);

    let salaryOk = true;

    if (min !== null && (Number.isNaN(min) || !Number.isInteger(min) || min < 0)) {
        form.setError('salary_min', 'Minimum salary must be a whole number of at least 0.');
        salaryOk = false;
    }
    if (max !== null && (Number.isNaN(max) || !Number.isInteger(max) || max < 0)) {
        form.setError('salary_max', 'Maximum salary must be a whole number of at least 0.');
        salaryOk = false;
    }
    if (salaryOk && min !== null && max !== null && max < min) {
        form.setError('salary_max', 'Maximum salary must be at least the minimum.');
        salaryOk = false;
    }

    return valid && salaryOk;
}

function submitCreate() {
    if (!validateCareerRole(createForm)) {
        return;
    }

    createForm.transform((data) => ({
        ...data,
        avg_salary_range: { min: parseInt(data.salary_min) || 0, max: parseInt(data.salary_max) || 0 },
        skills: createSelectedSkills.value.map(s => ({ id: s.id, importance: s.importance, min_proficiency: s.min_proficiency }))
    })).post(route('admin.career-roles.store'), {
        onSuccess: () => { showCreateModal.value = false; createForm.reset(); },
    });
}

function openEdit(role) {
    editingRole.value = role;
    editForm.reset();
    editForm.clearErrors();
    editForm.title = role.title;
    editForm.description = role.description ?? '';
    editForm.typical_seniority = role.typical_seniority ?? '';
    editForm.salary_min = role.avg_salary_range?.min ?? '';
    editForm.salary_max = role.avg_salary_range?.max ?? '';
    editForm.growth_outlook = role.growth_outlook ?? '';
    editSelectedSkills.value = (role.required_skills ?? role.requiredSkills ?? []).map(s => ({
        id: s.id, name: s.name,
        importance: s.importance ?? s.pivot?.importance ?? 'essential',
        min_proficiency: s.min_proficiency ?? s.pivot?.min_proficiency ?? 3,
    }));
    skillSearch.value = '';
    showEditModal.value = true;
}

function submitEdit() {
    if (!validateCareerRole(editForm)) {
        return;
    }

    editForm.transform((data) => ({
        ...data,
        avg_salary_range: { min: parseInt(data.salary_min) || 0, max: parseInt(data.salary_max) || 0 },
        skills: editSelectedSkills.value.map(s => ({ id: s.id, importance: s.importance, min_proficiency: s.min_proficiency }))
    })).put(route('admin.career-roles.update', editingRole.value.id), {
        onSuccess: () => { showEditModal.value = false; editingRole.value = null; },
    });
}

function confirmDeleteRole(role) {
    deletingRole.value = role;
    confirmDelete.value = true;
}

function destroyRole() {
    if (!deletingRole.value) return;
    router.delete(route('admin.career-roles.destroy', deletingRole.value.id), {
        onSuccess: () => { confirmDelete.value = false; deletingRole.value = null; },
    });
}
</script>

<template>
    <Head title="Career Roles" />

    <AuthenticatedLayout>
        <template #header>
            <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p class="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600 dark:text-indigo-400">Catalog</p>
                    <h1 class="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-gray-100 sm:text-3xl">Career roles</h1>
                    <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-gray-400">Manage career roles and their skill requirements.</p>
                </div>
                <button type="button" class="ui-btn-primary shrink-0" @click="openCreate">
                    <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M12 4v16m8-8H4"/></svg>
                    Add role
                </button>
            </div>
        </template>

        <div class="bg-slate-50 py-8 dark:bg-gray-900 sm:py-10">
            <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div class="ui-card overflow-hidden">
                    <div class="border-b border-slate-200 dark:border-gray-700 p-4">
                        <TextInput v-model="search" type="search" placeholder="Search career roles..." class="w-full max-w-md" />
                    </div>

                    <div class="overflow-x-auto">
                        <table class="min-w-full divide-y divide-slate-200 dark:divide-gray-700">
                            <thead class="bg-slate-50 dark:bg-gray-800/60">
                                <tr>
                                    <th class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-gray-400">Title</th>
                                    <th class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-gray-400">Seniority</th>
                                    <th class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-gray-400">Skills Required</th>
                                    <th class="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-gray-400">Growth Outlook</th>
                                    <th class="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-gray-400">Actions</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-200 dark:divide-gray-700">
                                <tr v-for="role in roles.data" :key="role.id" class="hover:bg-slate-50 dark:hover:bg-gray-700/40 transition-colors">
                                    <td class="whitespace-nowrap px-6 py-4 text-sm font-medium text-slate-900 dark:text-gray-100">{{ role.title }}</td>
                                    <td class="whitespace-nowrap px-6 py-4 text-sm text-slate-600 dark:text-gray-400">{{ role.typical_seniority }}</td>
                                    <td class="whitespace-nowrap px-6 py-4 text-sm text-slate-600 dark:text-gray-400">
                                        <span class="inline-flex items-center rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300 px-2.5 py-0.5 text-xs font-medium">{{ role.skills_count }} skills</span>
                                    </td>
                                    <td class="whitespace-nowrap px-6 py-4 text-sm text-slate-600 dark:text-gray-400 max-w-xs truncate">{{ role.growth_outlook }}</td>
                                    <td class="whitespace-nowrap px-6 py-4 text-right text-sm">
                                        <div class="flex items-center justify-end gap-1">
                                            <button type="button" class="ui-icon-btn" data-tooltip="Edit role" aria-label="Edit role" @click="openEdit(role)">
                                                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zM19.5 7.125L16.862 4.487"/></svg>
                                            </button>
                                            <button type="button" class="ui-icon-btn ui-icon-btn-danger" data-tooltip="Delete role" aria-label="Delete role" @click="confirmDeleteRole(role)">
                                                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"/></svg>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                                <tr v-if="!roles.data.length">
                                    <td colspan="5" class="px-6 py-12 text-center text-sm text-slate-500 dark:text-gray-400">No career roles found.</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div v-if="roles.links && roles.links.length > 3" class="flex items-center justify-between border-t border-gray-200 dark:border-gray-700 px-4 py-3">
                        <p class="text-sm text-slate-600 dark:text-gray-400">Showing {{ roles.from }} to {{ roles.to }} of {{ roles.total }} results</p>
                        <div class="flex gap-1">
                            <Link v-for="link in roles.links" :key="link.label"
                                :href="link.url || '#'"
                                v-html="link.label"
                                :class="{ 'bg-indigo-600 text-white': link.active, 'text-slate-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700': !link.active, 'opacity-50 cursor-not-allowed': !link.url }"
                                class="rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-150" />
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Create Modal -->
        <Modal :show="showCreateModal" @close="showCreateModal = false">
            <div class="p-6 max-h-[80vh] overflow-y-auto">
                <h3 class="text-lg font-medium text-slate-900 dark:text-gray-100">Create Career Role</h3>
                <form @submit.prevent="submitCreate" class="mt-4 space-y-4">
                    <div>
                        <InputLabel for="c-title" value="Title" required />
                        <TextInput id="c-title" v-model="createForm.title" type="text" class="mt-1 block w-full" autofocus required />
                        <InputError :message="createForm.errors.title" />
                    </div>
                    <div>
                        <InputLabel for="c-desc" value="Description" required />
                        <textarea id="c-desc" v-model="createForm.description" rows="3" class="ui-select mt-1.5" required />
                        <InputError :message="createForm.errors.description" />
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <InputLabel for="c-seniority" value="Typical Seniority" required />
                            <select id="c-seniority" v-model="createForm.typical_seniority" class="ui-select mt-1.5" required>
                                <option value="">Select...</option>
                                <option value="Entry">Entry</option>
                                <option value="Mid">Mid</option>
                                <option value="Senior">Senior</option>
                                <option value="Lead">Lead</option>
                            </select>
                            <InputError :message="createForm.errors.typical_seniority" />
                        </div>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div>
                                <InputLabel for="c-salary-min" :value="`Min Salary (${$page.props.settings?.currency_symbol ?? '$'})`" />
                                <TextInput id="c-salary-min" v-model="createForm.salary_min" type="number" min="0" placeholder="50000" class="mt-1 block w-full" required />
                                <InputError :message="createForm.errors.salary_min || createForm.errors['avg_salary_range.min']" />
                            </div>
                            <div>
                                <InputLabel for="c-salary-max" :value="`Max Salary (${$page.props.settings?.currency_symbol ?? '$'})`" />
                                <TextInput id="c-salary-max" v-model="createForm.salary_max" type="number" min="0" placeholder="80000" class="mt-1 block w-full" required />
                                <InputError :message="createForm.errors.salary_max || createForm.errors['avg_salary_range.max']" />
                            </div>
                        </div>
                    </div>
                    <div>
                        <InputLabel for="c-outlook" value="Growth Outlook" required />
                        <TextInput id="c-outlook" v-model="createForm.growth_outlook" type="text" class="mt-1 block w-full" required />
                        <InputError :message="createForm.errors.growth_outlook" />
                    </div>

                    <div>
                        <InputLabel value="Required Skills" />
                        <TextInput v-model="skillSearch" type="search" placeholder="Search skills..." class="mt-1 w-full" />
                        <div class="mt-2 max-h-48 overflow-y-auto border border-gray-200 dark:border-gray-600 rounded-lg p-2 space-y-1">
                            <template v-for="(slist, cat) in filteredSkills" :key="cat">
                                <p class="text-xs font-medium text-slate-500 dark:text-gray-400 mt-2 first:mt-0">{{ cat }}</p>
                                <label v-for="skill in slist" :key="skill.id" class="flex items-center gap-2 px-2 py-1 rounded hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer">
                                    <input type="checkbox" :checked="isSkillSelected(createSelectedSkills, skill.id)" @change="toggleSkill(createSelectedSkills, skill)" class="rounded border-gray-300 dark:border-gray-600 text-indigo-600 focus:ring-indigo-500" />
                                    <span class="text-sm text-gray-800 dark:text-gray-200">{{ skill.name }}</span>
                                </label>
                            </template>
                            <p v-if="!Object.keys(filteredSkills).length" class="text-sm text-gray-400 py-2 text-center">No skills match</p>
                        </div>
                        <div v-if="createSelectedSkills.length" class="mt-2 flex flex-wrap gap-1">
                            <span v-for="s in createSelectedSkills" :key="s.id" class="inline-flex items-center gap-1 rounded-full bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-300 px-2 py-0.5 text-xs">
                                {{ s.name }}
                                <select v-model="s.importance" class="bg-transparent text-[10px] border-none outline-none">
                                    <option value="essential">ess</option>
                                    <option value="preferred">pref</option>
                                </select>
                                <select v-model="s.min_proficiency" class="bg-transparent text-[10px] border-none outline-none">
                                    <option :value="1">1</option><option :value="2">2</option><option :value="3">3</option><option :value="4">4</option><option :value="5">5</option>
                                </select>
                            </span>
                        </div>
                    </div>

                    <div class="flex justify-end gap-3 pt-2">
                        <button type="button" @click="showCreateModal = false" class="rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2 text-sm font-medium text-slate-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">Cancel</button>
                        <PrimaryButton :disabled="createForm.processing">Create</PrimaryButton>
                    </div>
                </form>
            </div>
        </Modal>

        <!-- Edit Modal -->
        <Modal :show="showEditModal" @close="showEditModal = false">
            <div class="p-6 max-h-[80vh] overflow-y-auto">
                <h3 class="text-lg font-medium text-slate-900 dark:text-gray-100">Edit Career Role</h3>
                <form @submit.prevent="submitEdit" class="mt-4 space-y-4">
                    <div>
                        <InputLabel for="e-title" value="Title" required />
                        <TextInput id="e-title" v-model="editForm.title" type="text" class="mt-1 block w-full" required />
                        <InputError :message="editForm.errors.title" />
                    </div>
                    <div>
                        <InputLabel for="e-desc" value="Description" required />
                        <textarea id="e-desc" v-model="editForm.description" rows="3" class="ui-select mt-1.5" required />
                        <InputError :message="editForm.errors.description" />
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <InputLabel for="e-seniority" value="Typical Seniority" required />
                            <select id="e-seniority" v-model="editForm.typical_seniority" class="ui-select mt-1.5" required>
                                <option value="">Select...</option>
                                <option value="Entry">Entry</option>
                                <option value="Mid">Mid</option>
                                <option value="Senior">Senior</option>
                                <option value="Lead">Lead</option>
                            </select>
                            <InputError :message="editForm.errors.typical_seniority" />
                        </div>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div>
                                <InputLabel for="e-salary-min" :value="`Min Salary (${$page.props.settings?.currency_symbol ?? '$'})`" />
                                <TextInput id="e-salary-min" v-model="editForm.salary_min" type="number" min="0" placeholder="50000" class="mt-1 block w-full" required />
                                <InputError :message="editForm.errors.salary_min || editForm.errors['avg_salary_range.min']" />
                            </div>
                            <div>
                                <InputLabel for="e-salary-max" :value="`Max Salary (${$page.props.settings?.currency_symbol ?? '$'})`" />
                                <TextInput id="e-salary-max" v-model="editForm.salary_max" type="number" min="0" placeholder="80000" class="mt-1 block w-full" required />
                                <InputError :message="editForm.errors.salary_max || editForm.errors['avg_salary_range.max']" />
                            </div>
                        </div>
                    </div>
                    <div>
                        <InputLabel for="e-outlook" value="Growth Outlook" required />
                        <TextInput id="e-outlook" v-model="editForm.growth_outlook" type="text" class="mt-1 block w-full" required />
                        <InputError :message="editForm.errors.growth_outlook" />
                    </div>

                    <div>
                        <InputLabel value="Required Skills" />
                        <TextInput v-model="skillSearch" type="search" placeholder="Search skills..." class="mt-1 w-full" />
                        <div class="mt-2 max-h-48 overflow-y-auto border border-gray-200 dark:border-gray-600 rounded-lg p-2 space-y-1">
                            <template v-for="(slist, cat) in filteredSkills" :key="cat">
                                <p class="text-xs font-medium text-slate-500 dark:text-gray-400 mt-2 first:mt-0">{{ cat }}</p>
                                <label v-for="skill in slist" :key="skill.id" class="flex items-center gap-2 px-2 py-1 rounded hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer">
                                    <input type="checkbox" :checked="isSkillSelected(editSelectedSkills, skill.id)" @change="toggleSkill(editSelectedSkills, skill)" class="rounded border-gray-300 dark:border-gray-600 text-indigo-600 focus:ring-indigo-500" />
                                    <span class="text-sm text-gray-800 dark:text-gray-200">{{ skill.name }}</span>
                                </label>
                            </template>
                            <p v-if="!Object.keys(filteredSkills).length" class="text-sm text-gray-400 py-2 text-center">No skills match</p>
                        </div>
                        <div v-if="editSelectedSkills.length" class="mt-2 flex flex-wrap gap-1">
                            <span v-for="s in editSelectedSkills" :key="s.id" class="inline-flex items-center gap-1 rounded-full bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-300 px-2 py-0.5 text-xs">
                                {{ s.name }}
                                <select v-model="s.importance" class="bg-transparent text-[10px] border-none outline-none">
                                    <option value="essential">ess</option>
                                    <option value="preferred">pref</option>
                                </select>
                                <select v-model="s.min_proficiency" class="bg-transparent text-[10px] border-none outline-none">
                                    <option :value="1">1</option><option :value="2">2</option><option :value="3">3</option><option :value="4">4</option><option :value="5">5</option>
                                </select>
                            </span>
                        </div>
                    </div>

                    <div class="flex justify-end gap-3 pt-2">
                        <button type="button" @click="showEditModal = false" class="rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2 text-sm font-medium text-slate-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">Cancel</button>
                        <PrimaryButton :disabled="editForm.processing">Update</PrimaryButton>
                    </div>
                </form>
            </div>
        </Modal>

        <!-- Delete Confirmation -->
        <Modal :show="confirmDelete" @close="confirmDelete = false">
            <div class="p-6">
                <h3 class="text-lg font-medium text-slate-900 dark:text-gray-100">Delete Career Role</h3>
                <p class="mt-2 text-sm text-slate-600 dark:text-gray-400">
                    Are you sure you want to delete <strong>{{ deletingRole?.title }}</strong>? This will also remove all skill requirements and recommendations for this role.
                </p>
                <div class="mt-6 flex justify-end gap-3">
                    <button @click="confirmDelete = false" class="rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2 text-sm font-medium text-slate-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">Cancel</button>
                    <DangerButton @click="destroyRole">Delete</DangerButton>
                </div>
            </div>
        </Modal>
    </AuthenticatedLayout>
</template>
