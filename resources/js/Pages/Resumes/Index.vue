<script setup>
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout.vue';
import Modal from '@/Components/Modal.vue';
import PrimaryButton from '@/Components/PrimaryButton.vue';
import SecondaryButton from '@/Components/SecondaryButton.vue';
import DangerButton from '@/Components/DangerButton.vue';
import InputError from '@/Components/InputError.vue';
import InputLabel from '@/Components/InputLabel.vue';
import SpinnerIcon from '@/Components/SpinnerIcon.vue';
import { Head, Link, router, useForm, usePage } from '@inertiajs/vue3';
import useFormValidation, { validation as rules } from '@/composables/useFormValidation';
import { computed, nextTick, ref } from 'vue';

const { validate } = useFormValidation();

const props = defineProps({
    resumes: Array,
    jobs: Array,
});

const isAdmin = computed(() => usePage().props.auth?.user?.role === 'admin');

const scanningId = ref(null);
const deletingResume = ref(null);
const deleting = ref(false);
const scanFocusId = ref(null);

const unscanned = computed(() => props.resumes.find((resume) => !resume.latest_scan) ?? null);

async function focusScan(resume) {
    scanFocusId.value = resume.id;
    await nextTick();
    const el = document.getElementById(`scan-${resume.id}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el?.querySelector('select')?.focus();
    window.setTimeout(() => {
        scanFocusId.value = null;
    }, 2500);
}

const uploadForm = useForm({
    resume_file: null,
    content: '',
});

const scanForm = useForm({
    job_posting_id: '',
});

const sectionLabels = {
    summary: 'Summary',
    experience: 'Experience',
    education: 'Education',
    skills: 'Skills',
    projects: 'Projects',
    certifications: 'Certifications',
    awards: 'Awards',
    publications: 'Publications',
    volunteer: 'Volunteer',
    languages: 'Languages',
    interests: 'Interests',
    references: 'References',
    contact: 'Contact',
    other: 'Other',
};

function submitUpload() {
    if (!validate(uploadForm, {
        resume_file: [rules.eitherOr('content', 'Upload a file or paste your resume text.')],
        content: [rules.eitherOr('resume_file', 'Upload a file or paste your resume text.'), rules.max(50000)],
    })) {
        return;
    }

    uploadForm.post(route('resume.store'), {
        forceFormData: true,
        onSuccess: () => uploadForm.reset('resume_file', 'content'),
    });
}

function runScan(resume) {
    if (!validate(scanForm, {
        job_posting_id: [rules.required('Please select a job posting to scan against.')],
    })) {
        return;
    }

    if (scanningId.value !== null) return;
    scanningId.value = resume.id;
    scanForm.post(route('resume.scan', resume.id), {
        onSuccess: () => scanForm.reset('job_posting_id'),
        onFinish: () => {
            scanningId.value = null;
        },
    });
}

function fileSelected(event) {
    uploadForm.resume_file = event.target.files[0] ?? null;
}

function fileBadge(resume) {
    const types = {
        txt: '.txt file',
        pdf: '.pdf file',
        docx: '.docx file',
    };
    return (resume.file_url && types[resume.file_type]) || 'Pasted text';
}

function currentYear() {
    return new Date().getFullYear();
}
</script>

<template>
    <Head title="My Resumes" />

    <AuthenticatedLayout>
        <template #header>
            <div>
                <p class="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600 dark:text-indigo-400">Documents</p>
                <h1 class="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-gray-100 sm:text-3xl">My resumes</h1>
                <p class="mt-2 text-sm leading-relaxed text-slate-600 dark:text-gray-400">
                    Upload a resume, get it parsed into skills, and run ATS scans against job postings.
                </p>
            </div>
        </template>

        <div class="bg-slate-50 py-8 dark:bg-gray-900 sm:py-10">
            <div class="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
                <!-- Upload / paste -->
                <div class="ui-card p-6 sm:p-8">
                    <h3 class="text-lg font-semibold text-slate-900 dark:text-gray-100">Add a resume</h3>
                    <p class="mt-1 text-sm text-slate-500 dark:text-gray-400">
                        Upload a <span class="font-medium">.txt, .pdf, or .docx</span> file or paste raw text. We'll split it into sections and extract skills automatically.
                    </p>

                    <form @submit.prevent="submitUpload" class="mt-5 space-y-4">
                        <div class="grid gap-4 sm:grid-cols-2">
                            <div>
                                <InputLabel for="resume_file" value="Upload .txt, .pdf, or .docx" />
                                <input
                                    id="resume_file"
                                    type="file"
                                    accept=".txt,.pdf,.docx"
                                    @change="fileSelected"
                                    class="mt-1.5 block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100 dark:text-gray-300 dark:file:bg-indigo-900/40 dark:file:text-indigo-300 dark:hover:file:bg-indigo-900/60"
                                />
                                <InputError :message="uploadForm.errors.resume_file" class="mt-2" />
                            </div>

                            <div>
                                <InputLabel for="content" value="Or paste resume text" />
                                <textarea
                                    id="content"
                                    v-model="uploadForm.content"
                                    rows="4"
                                    class="ui-input mt-1.5"
                                    placeholder="Paste the full text of your resume here…"
                                />
                                <InputError :message="uploadForm.errors.content" class="mt-2" />
                            </div>
                        </div>

                        <PrimaryButton :disabled="uploadForm.processing">
                            {{ uploadForm.processing ? 'Parsing…' : 'Upload & parse' }}
                        </PrimaryButton>
                    </form>
                </div>

                <!-- Next-step prompt -->
                <div v-if="unscanned" class="rounded-2xl border border-indigo-200 bg-indigo-50 p-6 shadow-sm dark:border-indigo-700 dark:bg-indigo-900/30">
                    <div class="flex flex-wrap items-center justify-between gap-4">
                        <div class="flex items-start gap-3">
                            <svg class="mt-0.5 h-5 w-5 shrink-0 text-indigo-500 dark:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                            <div>
                                <h3 class="text-sm font-semibold text-indigo-900 dark:text-indigo-100">
                                    Resume v{{ unscanned.version }} is ready
                                </h3>
                                <p class="mt-1 text-sm text-indigo-700 dark:text-indigo-300">
                                    It parsed {{ unscanned.sections.length }} sections and {{ unscanned.skills.length }} skills.
                                    Run an ATS scan against a job posting, or see your updated career recommendations.
                                </p>
                            </div>
                        </div>
                        <div class="flex flex-wrap items-center gap-3">
                            <button
                                type="button"
                                @click="focusScan(unscanned)"
                                class="ui-btn-primary"
                            >
                                Run ATS scan
                            </button>
                            <Link
                                :href="route('recommendations.index')"
                                class="ui-btn-secondary"
                            >
                                View recommendations
                            </Link>
                        </div>
                    </div>
                </div>

                <!-- Resume list -->
                <div v-if="resumes.length" class="space-y-6">
                    <div
                        v-for="resume in resumes"
                        :key="resume.id"
                        class="ui-card p-6"
                    >
                        <div class="flex flex-wrap items-start justify-between gap-4">
                            <div>
                                <div class="flex flex-wrap items-center gap-2">
                                    <h3 class="text-lg font-semibold text-slate-900 dark:text-gray-100">
                                        Resume v{{ resume.version }}
                                    </h3>
                                    <span class="ui-badge bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
                                        {{ fileBadge(resume) }}
                                    </span>
                                    <span
                                        v-if="resume.is_primary"
                                        class="ui-badge bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                                    >
                                        Primary
                                    </span>
                                </div>
                                <p class="mt-1 text-xs text-slate-500 dark:text-gray-400">
                                    Uploaded {{ resume.uploaded_at }}
                                </p>
                            </div>

                            <div class="flex flex-wrap items-center gap-2">
                                <button
                                    v-if="!resume.is_primary"
                                    type="button"
                                    @click="router.patch(route('resume.primary', resume.id))"
                                    class="ui-btn-secondary px-3 py-1.5 text-xs"
                                >
                                    Make primary
                                </button>
                                <a
                                    v-if="resume.file_url && ['txt', 'pdf', 'docx'].includes(resume.file_type) && resume.file_url.startsWith('resumes/')"
                                    :href="route('resume.download', resume.id)"
                                    class="ui-btn-secondary px-3 py-1.5 text-xs"
                                >
                                    Download
                                </a>
                                <Link
                                    v-if="resume.latest_scan"
                                    :href="route('ats.show', resume.latest_scan)"
                                    class="ui-btn-primary px-3 py-1.5 text-xs"
                                >
                                    View latest scan
                                </Link>
                            </div>
                        </div>

                        <!-- Extracted skills -->
                        <div v-if="resume.skills.length" class="mt-5">
                            <p class="text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-gray-500">Extracted skills</p>
                            <div class="mt-2 flex flex-wrap gap-2">
                                <span
                                    v-for="skill in resume.skills"
                                    :key="skill.id"
                                    class="ui-badge bg-slate-100 text-slate-700 dark:bg-gray-700 dark:text-gray-300"
                                >
                                    {{ skill.name }}
                                </span>
                            </div>
                        </div>
                        <div v-else class="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-800 dark:bg-amber-900/20">
                            <p class="text-xs font-medium uppercase tracking-wider text-amber-700 dark:text-amber-400">No skills detected</p>
                            <p class="mt-1 text-xs text-amber-700 dark:text-amber-400">
                                Automatic skill extraction found nothing. Add a dedicated Skills section to your resume, or add skills manually from your profile.
                            </p>
                        </div>

                        <!-- Sections peek -->
                        <details class="mt-5">
                            <summary class="cursor-pointer text-xs font-medium uppercase tracking-wider text-slate-400 hover:text-slate-600 dark:text-gray-500 dark:hover:text-gray-200">
                                Parsed sections ({{ resume.sections.length }})
                            </summary>
                            <div class="mt-3 space-y-2">
                                <div
                                    v-for="section in resume.sections"
                                    :key="section.id"
                                    class="rounded-lg border border-slate-200 p-3 dark:border-gray-700"
                                >
                                    <p class="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                                        {{ sectionLabels[section.section_type] || section.section_type }}
                                    </p>
                                    <p class="mt-1 max-h-24 overflow-y-auto whitespace-pre-wrap text-xs text-slate-500 dark:text-gray-400">
                                        {{ section.content }}
                                    </p>
                                </div>
                            </div>
                        </details>

                        <!-- Scan against a job -->
                        <div
                            :id="`scan-${resume.id}`"
                            class="mt-5 rounded-xl border border-dashed p-4 transition-all"
                            :class="scanFocusId === resume.id
                                ? 'border-indigo-400 bg-indigo-50/60 ring-2 ring-indigo-300 dark:border-indigo-500 dark:bg-indigo-900/20 dark:ring-indigo-700'
                                : 'border-indigo-200 dark:border-indigo-800'"
                        >
                            <p class="text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-gray-500">Scan against a job posting</p>
                            <div v-if="jobs.length" class="mt-2 flex flex-wrap items-end gap-3">
                                <select
                                    v-model="scanForm.job_posting_id"
                                    :disabled="scanningId !== null"
                                    class="ui-select sm:w-80"
                                >
                                    <option value="">Select a job…</option>
                                    <option v-for="job in jobs" :key="job.id" :value="job.id">
                                        {{ job.title }} — {{ job.company }}
                                    </option>
                                </select>
                                <button
                                    type="button"
                                    @click="runScan(resume)"
                                    :disabled="!scanForm.job_posting_id || scanningId !== null"
                                    class="ui-btn-primary"
                                >
                                    <SpinnerIcon v-if="scanningId === resume.id" size="h-4 w-4" />
                                    {{ scanningId === resume.id ? 'Scanning…' : 'Run ATS scan' }}
                                </button>
                            </div>
                            <p v-else class="mt-2 text-sm text-slate-400 dark:text-gray-500">
                                No job postings available yet.
                                <Link v-if="isAdmin" :href="route('admin.job-postings.index')" class="text-indigo-600 hover:text-indigo-700 dark:text-indigo-400">
                                    Add one
                                </Link>.
                            </p>
                        </div>

                        <div class="mt-4 flex justify-end">
                            <button
                                type="button"
                                @click="deletingResume = resume"
                                class="text-xs font-medium text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                            >
                                Delete resume
                            </button>
                        </div>
                    </div>
                </div>

                <div v-else class="ui-card p-12 text-center">
                    <p class="text-sm text-slate-500 dark:text-gray-400">
                        No resumes yet. Upload your first one above to see parsed sections and skills, then run an ATS scan against a job posting.
                    </p>
                </div>
            </div>
        </div>

        <Modal :show="deletingResume !== null" title="Delete resume" max-width="md" @close="deletingResume = null">
            <template #description><p class="mt-1 text-sm text-slate-600 dark:text-gray-400">This action cannot be undone.</p></template>
            <div class="px-6 py-5">
                <p class="text-sm text-slate-600 dark:text-gray-400">
                    This permanently removes <span class="font-semibold text-slate-900 dark:text-gray-100">Resume v{{ deletingResume?.version }}</span> and all of its ATS scans.
                </p>
            </div>
            <div class="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 dark:border-gray-700 dark:bg-gray-800/60">
                <SecondaryButton type="button" @click="deletingResume = null">Cancel</SecondaryButton>
                <DangerButton
                    type="button"
                    :disabled="deleting"
                    @click="deleting = true; router.delete(route('resume.destroy', deletingResume.id), { onFinish: () => { deleting = false; deletingResume = null; } })"
                >
                    <SpinnerIcon v-if="deleting" size="h-4 w-4" />
                    {{ deleting ? 'Deleting…' : 'Delete resume' }}
                </DangerButton>
            </div>
        </Modal>
    </AuthenticatedLayout>
</template>