<script setup>
import CareerMatchPreview from '@/Components/Landing/CareerMatchPreview.vue';
import Icon from '@/Components/Landing/Icon.vue';
import MatchRankedList from '@/Components/Landing/MatchRankedList.vue';
import RoadmapTimeline from '@/Components/Landing/RoadmapTimeline.vue';
import SiteFooter from '@/Components/Landing/SiteFooter.vue';
import SiteHeader from '@/Components/Landing/SiteHeader.vue';
import SkillGapComparison from '@/Components/Landing/SkillGapComparison.vue';
import { useInView } from '@/composables/useInView';
import vReveal from '@/directives/reveal';
import { scrollToSection } from '@/lib/anchors';
import { Head, Link, usePage } from '@inertiajs/vue3';
import { computed, ref } from 'vue';

const props = defineProps({
    canLogin: {
        type: Boolean,
    },
    canRegister: {
        type: Boolean,
    },
});

const page = usePage();

const siteName = computed(() => page.props.settings?.site_name ?? 'Ujjwol Bato');
const user = computed(() => page.props.auth?.user);

// Signed-in visitors go straight to their dashboard. New visitors are sent to
// registration when it is available, with login as the fallback.
const primary = computed(() => {
    if (user.value) {
        return { href: route('dashboard'), label: 'Go to dashboard' };
    }

    if (!props.canLogin) {
        return null;
    }

    return {
        href: props.canRegister ? route('register') : route('login'),
        label: 'Get started',
    };
});

const loginHref = computed(() => (props.canLogin && !user.value ? route('login') : null));

const navLinks = [
    { label: 'How it works', href: '#how-it-works' },
    { label: 'Explore careers', href: '#discovery' },
    { label: 'Roadmap', href: '#roadmap' },
];

const footerLinks = [
    { label: 'How it works', href: '#how-it-works' },
    { label: 'Career discovery', href: '#discovery' },
    { label: 'Skill gap analysis', href: '#skill-gaps' },
    { label: 'Roadmap', href: '#roadmap' },
];

const steps = [
    {
        title: 'Build your profile',
        text: 'Share your educational background, skills, interests, and career goals.',
        example: 'BSc. CSIT · JavaScript, Git · Goal: web development',
    },
    {
        title: 'Discover your career matches',
        text: 'Our recommendation system analyzes your profile and identifies suitable career opportunities.',
        example: 'Frontend Developer · 84% match',
    },
    {
        title: 'Build your roadmap',
        text: 'Understand your skill gaps and receive actionable recommendations to move towards your chosen career.',
        example: 'TypeScript → React → portfolio project',
    },
];

const discoveryPoints = [
    'A match score for every role, based on the skills you already have',
    'Salary ranges and growth outlook for the Nepali job market',
    'Related paths that show where a role can take you next',
];

const gapPoints = [
    'Your level shown next to the level each role requires',
    'Gaps ranked high, medium or low so the important ones come first',
    'Strengths recognised, not just weaknesses',
];

const audiences = [
    {
        title: 'Students',
        text: 'Exploring career options while you study, so you graduate with a direction.',
    },
    {
        title: 'Fresh graduates',
        text: 'Entering the job market with a clear picture of what employers need.',
    },
    {
        title: 'Job seekers',
        text: 'Planning a move into a new field without starting from zero.',
    },
    {
        title: 'Working professionals',
        text: 'Building the skills to grow in your role or move into a new one.',
    },
];

const stepsList = ref(null);
const stepsInView = useInView(stepsList);
</script>

<template>
    <Head :title="siteName">
        <meta
            name="description"
            content="Understand your strengths, discover career opportunities, identify skill gaps, and build a practical roadmap towards your professional goals."
        />
    </Head>

    <div id="top" class="landing min-h-screen overflow-x-clip bg-white text-slate-900 antialiased">
        <SiteHeader :site-name="siteName" :links="navLinks" :login-href="loginHref" :primary="primary" />

        <main>
            <!-- Hero: the headline leads, the product preview sits beneath it. -->
            <section
                class="mx-auto max-w-6xl px-5 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:px-8 lg:pb-24 lg:pt-20"
                aria-labelledby="hero-title"
            >
                <p v-reveal class="eyebrow">Career guidance built for Nepal</p>

                <h1
                    id="hero-title"
                    v-reveal="{ delay: 80 }"
                    class="mt-5 text-[2.5rem] font-bold leading-[1.04] tracking-[-0.035em] text-slate-900 sm:text-5xl md:text-6xl xl:text-7xl"
                >
                    <span class="block text-balance">Your next career move</span>
                    <span class="block text-balance text-indigo-600">starts here.</span>
                </h1>

                <div class="mt-8 grid items-start gap-10 lg:mt-12 lg:grid-cols-12 lg:gap-12">
                    <div v-reveal="{ delay: 160 }" class="lg:col-span-5">
                        <p class="text-lg leading-relaxed text-slate-600">
                            Understand your strengths, discover career opportunities, identify
                            skill gaps, and build a practical roadmap towards your professional
                            goals.
                        </p>

                        <div class="mt-8 flex flex-col gap-3 sm:flex-row">
                            <Link v-if="primary" :href="primary.href" class="btn btn-primary">
                                {{ primary.label }}
                            </Link>

                            <a href="#how-it-works" class="btn btn-secondary group" @click="scrollToSection">
                                Explore how it works
                                <Icon
                                    name="arrow-right"
                                    class="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                                />
                            </a>
                        </div>
                    </div>

                    <div v-reveal="{ delay: 240 }" class="lg:col-span-7">
                        <CareerMatchPreview />
                        <p class="mt-3 text-xs text-slate-500">
                            Example recommendation for a profile with JavaScript, Git and HTML/CSS skills.
                        </p>
                    </div>
                </div>
            </section>

            <!-- How it works: three stops on one path. -->
            <section
                id="how-it-works"
                class="scroll-mt-16 bg-slate-50 py-20 sm:py-24 lg:scroll-mt-[72px] lg:py-28"
                aria-labelledby="how-title"
            >
                <div class="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
                    <div v-reveal class="max-w-2xl">
                        <p class="eyebrow">How it works</p>
                        <h2
                            id="how-title"
                            class="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
                        >
                            A clear path, in three steps
                        </h2>
                        <p class="mt-4 text-lg leading-relaxed text-slate-600">
                            Tell us about yourself, see which careers fit, and leave with a plan
                            you can act on.
                        </p>
                    </div>

                    <ol ref="stepsList" class="relative mt-14 grid gap-12 sm:grid-cols-3 sm:gap-0 lg:mt-16">
                        <span
                            class="absolute left-5 right-[calc(33.333%_-_1.25rem)] top-5 hidden h-px origin-left bg-indigo-600 transition-transform duration-1000 ease-out sm:block"
                            :class="stepsInView ? 'scale-x-100' : 'scale-x-0'"
                        />

                        <li
                            v-for="(step, index) in steps"
                            :key="step.title"
                            v-reveal="{ delay: index * 100 }"
                            class="relative pl-14 sm:pl-0 sm:pr-8"
                        >
                            <span
                                v-if="index < steps.length - 1"
                                class="absolute bottom-[-3rem] left-5 top-10 w-px bg-indigo-600 sm:hidden"
                            />

                            <span
                                class="relative flex h-10 w-10 items-center justify-center rounded-full border-2 border-indigo-600 bg-white text-sm font-semibold tabular-nums text-indigo-700 sm:mb-6"
                            >
                                {{ index + 1 }}
                            </span>

                            <h3 class="text-xl font-semibold tracking-tight text-slate-900">{{ step.title }}</h3>
                            <p class="mt-2 leading-relaxed text-slate-600">{{ step.text }}</p>

                            <p class="mt-4 border-l-2 border-indigo-200 pl-3 text-sm font-medium text-indigo-700">
                                <span class="block text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                                    For example
                                </span>
                                <span class="mt-1 block">{{ step.example }}</span>
                            </p>
                        </li>
                    </ol>
                </div>
            </section>

            <!-- Career discovery -->
            <section
                id="discovery"
                class="mx-auto grid max-w-6xl scroll-mt-16 items-center gap-12 px-5 py-20 sm:px-6 sm:py-24 lg:grid-cols-12 lg:scroll-mt-[72px] lg:gap-16 lg:px-8 lg:py-28"
                aria-labelledby="discovery-title"
            >
                <div v-reveal class="lg:col-span-5">
                    <p class="eyebrow">Career discovery</p>
                    <h2
                        id="discovery-title"
                        class="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
                    >
                        Explore careers that fit who you are
                    </h2>
                    <p class="mt-4 text-lg leading-relaxed text-slate-600">
                        Browse career paths across Nepal's growing industries and see how your
                        skills, interests, education and goals overlap with each one, so you can
                        choose a direction with confidence.
                    </p>

                    <ul class="mt-8 divide-y divide-slate-200 border-y border-slate-200">
                        <li
                            v-for="point in discoveryPoints"
                            :key="point"
                            class="flex items-start gap-3 py-3 text-[15px] text-slate-700"
                        >
                            <Icon name="check" class="mt-1 h-4 w-4 text-indigo-600" :stroke="2.5" />
                            {{ point }}
                        </li>
                    </ul>

                    <Link :href="route('careers.index')" class="text-link mt-8">
                        Explore all careers
                        <Icon name="arrow-right" class="h-4 w-4" />
                    </Link>
                </div>

                <div v-reveal="{ delay: 120 }" class="lg:col-span-7">
                    <MatchRankedList />
                    <p class="mt-3 text-xs text-slate-500">Example matches for the same profile.</p>
                </div>
            </section>

            <!-- Skill gap analysis -->
            <section
                id="skill-gaps"
                class="scroll-mt-16 bg-slate-50 py-20 sm:py-24 lg:scroll-mt-[72px] lg:py-28"
                aria-labelledby="gaps-title"
            >
                <div class="mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
                    <div v-reveal class="lg:order-2 lg:col-span-5">
                        <p class="eyebrow">Skill gap analysis</p>
                        <h2
                            id="gaps-title"
                            class="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
                        >
                            See exactly what to learn next
                        </h2>
                        <p class="mt-4 text-lg leading-relaxed text-slate-600">
                            Choose a career and we compare your current skill levels with what
                            the role actually requires. Every gap is ranked by priority, so you
                            always know what to focus on first.
                        </p>

                        <ul class="mt-8 divide-y divide-slate-200 border-y border-slate-200">
                            <li
                                v-for="point in gapPoints"
                                :key="point"
                                class="flex items-start gap-3 py-3 text-[15px] text-slate-700"
                            >
                                <Icon name="check" class="mt-1 h-4 w-4 text-indigo-600" :stroke="2.5" />
                                {{ point }}
                            </li>
                        </ul>
                    </div>

                    <div v-reveal="{ delay: 120 }" class="lg:order-1 lg:col-span-7">
                        <SkillGapComparison />
                        <p class="mt-3 text-xs text-slate-500">Example gaps for the same profile.</p>
                    </div>
                </div>
            </section>

            <!-- Roadmap -->
            <section
                id="roadmap"
                class="mx-auto max-w-6xl scroll-mt-16 px-5 py-20 sm:px-6 sm:py-24 lg:scroll-mt-[72px] lg:px-8 lg:py-28"
                aria-labelledby="roadmap-title"
            >
                <div v-reveal class="max-w-2xl">
                    <p class="eyebrow">Your roadmap</p>
                    <h2
                        id="roadmap-title"
                        class="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
                    >
                        Turn gaps into a step-by-step plan
                    </h2>
                    <p class="mt-4 text-lg leading-relaxed text-slate-600">
                        Each gap becomes a milestone with recommended courses, books and
                        tutorials, including how long they take and what they cost. Tick them
                        off and watch your readiness grow.
                    </p>
                </div>

                <div v-reveal="{ delay: 120 }" class="mt-12 lg:mt-16">
                    <RoadmapTimeline />
                </div>
            </section>

            <!-- Who it's for -->
            <section
                id="who-its-for"
                class="scroll-mt-16 bg-slate-50 py-20 sm:py-24 lg:scroll-mt-[72px] lg:py-28"
                aria-labelledby="audience-title"
            >
                <div class="mx-auto grid max-w-6xl gap-12 px-5 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
                    <div v-reveal class="lg:col-span-5">
                        <p class="eyebrow">Who it's for</p>
                        <h2
                            id="audience-title"
                            class="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
                        >
                            Built for your career journey
                        </h2>
                        <p class="mt-4 text-lg leading-relaxed text-slate-600">
                            Wherever you are today, start from there.
                        </p>
                    </div>

                    <ul v-reveal="{ delay: 120 }" class="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:col-span-7">
                        <li v-for="audience in audiences" :key="audience.title" class="border-t border-slate-300 pt-4">
                            <h3 class="text-lg font-semibold tracking-tight text-slate-900">{{ audience.title }}</h3>
                            <p class="mt-2 text-[15px] leading-relaxed text-slate-600">{{ audience.text }}</p>
                        </li>
                    </ul>
                </div>
            </section>

            <!-- Closing call to action -->
            <section class="bg-indigo-800 py-16 sm:py-20" aria-labelledby="cta-title">
                <div class="mx-auto flex max-w-6xl flex-col items-start gap-8 px-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
                    <div v-reveal class="max-w-2xl">
                        <h2
                            id="cta-title"
                            class="text-3xl font-bold tracking-tight text-white sm:text-4xl"
                        >
                            Ready to make your next move?
                        </h2>
                        <p class="mt-4 text-lg leading-relaxed text-indigo-100">
                            Create your profile today and get career matches, skill gaps and a
                            roadmap built around you.
                        </p>
                    </div>

                    <div v-reveal="{ delay: 100 }" class="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5">
                        <Link v-if="primary" :href="primary.href" class="btn btn-inverse w-full shrink-0 whitespace-nowrap sm:w-auto">
                            {{ primary.label }}
                        </Link>

                        <Link v-if="loginHref" :href="loginHref" class="text-link text-link-inverse whitespace-nowrap">
                            Already have an account? Log in
                        </Link>
                    </div>
                </div>
            </section>
        </main>

        <SiteFooter :site-name="siteName" :links="footerLinks" :login-href="loginHref" :primary="primary" />
    </div>
</template>
