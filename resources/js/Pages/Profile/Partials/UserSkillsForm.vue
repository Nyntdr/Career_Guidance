<script setup>
import DangerButton from '@/Components/DangerButton.vue';
import InputError from '@/Components/InputError.vue';
import InputLabel from '@/Components/InputLabel.vue';
import Modal from '@/Components/Modal.vue';
import PrimaryButton from '@/Components/PrimaryButton.vue';
import SecondaryButton from '@/Components/SecondaryButton.vue';
import TextInput from '@/Components/TextInput.vue';
import { useForm } from '@inertiajs/vue3';
import useFormValidation, { validation as rules } from '@/composables/useFormValidation';
import { ref } from 'vue';

const { validate } = useFormValidation();

const props = defineProps({
    profile: Object,
});

const proficiencyLabels = { 1: 'Beginner', 2: 'Elementary', 3: 'Intermediate', 4: 'Advanced', 5: 'Expert' };

const adding = ref(false);
const editingId = ref(null);
const editValue = ref(1);
const deletingId = ref(null);

const form = useForm({
    skill_name: '',
    proficiency_level: 1,
});

const startAdd = () => {
    form.reset();
    form.proficiency_level = 1;
    adding.value = true;
    editingId.value = null;
};

const cancel = () => {
    form.reset();
    adding.value = false;
    editingId.value = null;
};

const startEdit = (skill) => {
    editValue.value = skill.proficiency_level;
    editingId.value = skill.id;
    adding.value = false;
};

const submit = () => {
    if (!validate(form, {
        skill_name: [rules.required(), rules.max(255)],
        proficiency_level: [rules.minValue(1), rules.maxValue(5)],
    })) return;

    form.post(route('profile.skills.store'), {
        preserveScroll: true,
        onSuccess: () => cancel(),
    });
};

const updateLevel = (skill) => {
    form.patch(route('profile.skills.update', skill.id), {
        data: { proficiency_level: editValue.value },
        preserveScroll: true,
        onSuccess: () => { editingId.value = null; },
    });
};

const destroy = (skill) => { deletingId.value = skill.id; };
const confirmDestroy = () => {
    form.delete(route('profile.skills.destroy', deletingId.value), {
        preserveScroll: true,
        onFinish: () => { deletingId.value = null; },
    });
};
</script>

<template>
    <section>
        <header class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
                <p class="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600 dark:text-indigo-400">Skills</p>
                <h2 class="mt-2 text-lg font-semibold tracking-tight text-slate-900 dark:text-gray-100">Your skills</h2>
                <p class="mt-1 text-sm text-slate-600 dark:text-gray-400">Add skills and rate your proficiency to improve your career matches.</p>
            </div>
            <button v-if="!adding" type="button" class="ui-btn-secondary shrink-0" @click="startAdd">
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M12 4v16m8-8H4"/></svg>
                Add skill
            </button>
        </header>

        <div v-if="adding" class="mt-6 rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-gray-700 dark:bg-gray-900/30">
            <h3 class="text-sm font-semibold text-slate-900 dark:text-gray-100">Add a skill</h3>
            <form class="mt-4 space-y-4" @submit.prevent="submit">
                <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <InputLabel for="skill_name" value="Skill name" required />
                        <TextInput id="skill_name" v-model="form.skill_name" type="text" class="mt-1.5 block w-full" placeholder="e.g. Python, SQL, Project Management" required />
                        <InputError class="mt-2" :message="form.errors.skill_name" />
                    </div>
                    <div>
                        <InputLabel for="proficiency_level" value="Proficiency" />
                        <select id="proficiency_level" v-model="form.proficiency_level" class="ui-select mt-1.5">
                            <option v-for="i in 5" :key="i" :value="i">{{ i }} - {{ proficiencyLabels[i] }}</option>
                        </select>
                        <InputError class="mt-2" :message="form.errors.proficiency_level" />
                    </div>
                </div>
                <div class="flex items-center gap-3 pt-1">
                    <PrimaryButton :disabled="form.processing">{{ form.processing ? 'Adding...' : 'Add skill' }}</PrimaryButton>
                    <SecondaryButton type="button" @click="cancel">Cancel</SecondaryButton>
                </div>
            </form>
        </div>

        <div v-if="profile?.user_skills?.length" class="mt-5 space-y-3">
            <div v-for="skill in profile.user_skills" :key="skill.id" class="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 transition-colors duration-200 hover:border-slate-300 dark:border-gray-700 dark:hover:border-gray-600 sm:flex-row sm:items-center sm:justify-between">
                <div class="min-w-0">
                    <p class="font-medium text-slate-900 dark:text-gray-100">{{ skill.skill?.name ?? 'Unknown' }}</p>
                </div>

                <div v-if="editingId === skill.id" class="flex flex-wrap items-center gap-3">
                    <label class="sr-only" :for="`skill-level-${skill.id}`">Proficiency level</label>
                    <select :id="`skill-level-${skill.id}`" v-model="editValue" class="ui-select w-auto min-w-[11rem] py-2">
                        <option v-for="i in 5" :key="i" :value="i">{{ proficiencyLabels[i] }}</option>
                    </select>
                    <button type="button" class="ui-btn-primary px-3 py-2" @click="updateLevel(skill)">Save</button>
                    <button type="button" class="ui-btn-secondary px-3 py-2" @click="editingId = null">Cancel</button>
                </div>

                <div v-else class="flex items-center gap-2">
                    <span class="ui-badge bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
                        {{ proficiencyLabels[skill.proficiency_level] ?? skill.proficiency_level }}
                    </span>
                    <button type="button" class="ui-icon-btn" data-tooltip="Edit skill" :aria-label="`Edit ${skill.skill?.name ?? 'skill'}`" @click="startEdit(skill)">
                        <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zM19.5 7.125L16.862 4.487"/></svg>
                    </button>
                    <button type="button" class="ui-icon-btn ui-icon-btn-danger" data-tooltip="Remove skill" :aria-label="`Remove ${skill.skill?.name ?? 'skill'}`" @click="destroy(skill)">
                        <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M6 18 18 6M6 6l12 12"/></svg>
                    </button>
                </div>
            </div>
        </div>
        <p v-else-if="!adding" class="mt-5 rounded-xl border border-dashed border-slate-300 px-4 py-6 text-center text-sm text-slate-500 dark:border-gray-700 dark:text-gray-400">
            No skills added yet.
        </p>

        <Modal :show="deletingId !== null" title="Remove skill" max-width="md" @close="deletingId = null">
            <template #description><p class="mt-1 text-sm text-slate-600 dark:text-gray-400">You can add it back later.</p></template>
            <div class="px-6 py-5 text-sm text-slate-600 dark:text-gray-400">
                This will remove the skill from your profile.
            </div>
            <div class="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 dark:border-gray-700 dark:bg-gray-800/60">
                <SecondaryButton @click="deletingId = null">Cancel</SecondaryButton>
                <DangerButton :disabled="form.processing" @click="confirmDestroy">{{ form.processing ? 'Removing...' : 'Remove skill' }}</DangerButton>
            </div>
        </Modal>
    </section>
</template>
