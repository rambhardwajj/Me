import { FIG } from './figures';
import { EXPERIENCE, THEME_KEY, trip, type Job, type Trip, type TripId } from './uber';
import { tripPhotos, type Photo } from './uber-photos';

/**
 * Case studies at /uber/work/<slug>: one page each, in one format.
 *   What it was · My role · What I owned · What I did, by theme · Results in numbers · How I worked
 * Every line comes from Ram's resume (the copy in this folder on 4 Dec 2026, which he named the source of truth).
 * A part with no source is not shown: nothing here is invented to fill a heading.
 *
 * TODO(Ram), still not written anywhere, so still not shown:
 *  - "What I would do differently", for every case. Fill `DIFFERENTLY` below, in your own words.
 *  - The time period of every ratio (2x, +25%, −50% and so on). Fill `period` on that number below.
 *  - LeetCase: how "users onboarded" and "70% activation" are counted (`counted`), and the live product's address (`live`).
 *  - The problem each case started from, in your words, where the resume does not state one.
 *  - Ingenious: it is not on this resume. Its page keeps the one line the site already had.
 */
/** One line each, shown as the last part of the case page. An empty line shows nothing: no case gets a made-up lesson. */
const DIFFERENTLY: Partial<Record<TripId, string>> = {
  trucost: '', // TODO(Ram): what you would do differently at TruCost, in one line
  newral: '', // TODO(Ram): what you would do differently at Newral, in one line
  ciena: '', // TODO(Ram): what you would do differently at Ciena, in one line
  leetcase: '', // TODO(Ram): what you would do differently on LeetCase, in one line
  unbothrrd: '', // TODO(Ram): what you would do differently on unBothrrd, in one line
  'super-30': '', // TODO(Ram): what you would do differently at Super 30, in one line
  ingenious: '', // TODO(Ram): what you would do differently at Ingenious, in one line
};

export type CaseDetail = {
  /** What Ram was answerable for, as the resume heads the role. */
  owned: string;
  /** The work, grouped the way the resume groups it. */
  work: { title: string; points: string[] }[];
  /**
   * The strongest points, shown first; every other point waits behind "More". Each one is either a point from `work`,
   * word for word (it is then left out of the rest), or a fact the page already states elsewhere. Without it, all points show.
   */
  top?: string[];
  /**
   * Every number the resume gives for this case. `period` is the time a ratio was measured over ("in 6 months"):
   * it is shown beside the number, and left out until Ram gives it.
   */
  numbers: { value: string; label: string; period?: string }[];
  /** How the case's headline counts are counted, in one line. Shown under the results. */
  counted?: string;
  /** The live product, when there is one to try. */
  live?: { label: string; href: string };
  /** How the work was done: methods and tools the resume names for it. */
  how?: string[];
};

export const CASE_DETAIL: Partial<Record<TripId, CaseDetail>> = {
  trucost: {
    owned: 'End-to-end ownership of scope, team, delivery and the revenue model.',
    work: [
      {
        title: 'Delivery and the client',
        points: [
          'Built and sold a ride-hailing app to TruCost’s founder, then was retained on contract to scale and monetise it',
          'Acted as the single point of contact with the founder for scope, priorities and sign-offs',
          'Hired and led the dev team that shipped the app on the Play Store and App Store, with 100 drivers onboarded at launch',
        ],
      },
      {
        title: 'Monetisation and pricing',
        points: [
          'Drove monetisation through in-cab tablet advertising, running advertiser outreach and deals alongside ride revenue',
          'Designed rider fares and offers by benchmarking competitor pricing, to support the “ride more, pay less” positioning',
        ],
      },
      {
        title: 'After launch',
        points: ['Tracked rides, driver activity and ad metrics, and reported performance and next steps to the founder'],
      },
    ],
    numbers: [
      { value: '₹2.5L', label: 'App sold to the founder' },
      { value: '100', label: 'Drivers onboarded at launch' },
      { value: '2', label: 'App stores, Play Store and App Store' },
    ],
    how: ['Competitor price benchmarking', 'Advertiser outreach', 'Hiring and leading a dev team', 'Launch metrics reporting'],
  },
  newral: {
    // the title is not repeated here: "My role", just above it on the page, gives it in full
    owned: 'Revenue growth, GTM, vendor management, partnerships and platform traffic.',
    top: [
      'Scaled the business from $0 to $6K MRR by structuring GTM, pricing, customer acquisition and monetisation alongside the Founder',
      'Doubled user engagement by planning and prioritising in-product campaigns that lifted feature adoption and retention',
      'Cut cloud costs by 50% with zero downtime by leading the AWS and GCP migration to ACE Cloud, and the vendor negotiations',
      'Saved 90+ manual hours a month by building custom AI agents for data reconciliation and weekly review dashboards',
    ],
    work: [
      {
        title: 'Strategy, GTM and business growth',
        points: [
          'Scaled the business from $0 to $6K MRR by structuring GTM, pricing, customer acquisition and monetisation alongside the Founder',
          'Doubled user engagement by planning and prioritising in-product campaigns that lifted feature adoption and retention',
          'Increased platform traffic by 25% through performance marketing, audience segmentation and acquisition campaigns',
        ],
      },
      {
        title: 'Financial impact and partnerships',
        points: [
          'Cut cloud costs by 50% with zero downtime by leading the AWS and GCP migration to ACE Cloud, and the vendor negotiations',
          'Saved 90+ manual hours a month by building custom AI agents for data reconciliation and weekly review dashboards',
          'Increased client satisfaction by 21% with an automated feedback system that sped up issue resolution',
        ],
      },
      {
        title: 'Process and leadership, as Tech Lead (Product)',
        points: [
          'Formulated the company’s first KPI-driven performance framework, for measurable recognition and accountability',
          'Improved sprint efficiency by 20% by structuring Jira workflows, sprint planning and execution tracking',
        ],
      },
      {
        title: 'Platform foundations, as Software Engineer',
        points: ['Architected the AI SaaS LMS and a Voice Agent platform for enterprise content delivery, streaming and automation'],
      },
      {
        title: 'Synappses, a project inside Newral',
        points: [
          'An AI SaaS LMS that helps B2B coaching centres digitalise their teaching',
          'Led a 20-member cross-functional team across product, operations and GTM',
          'Designed the investor pitch deck: product vision, market opportunity and growth strategy',
        ],
      },
    ],
    numbers: [
      { value: '$0 to $6K', label: 'MRR' },
      { value: '2x', label: 'User engagement' }, // TODO(Ram): period
      { value: '+25%', label: 'Platform traffic' }, // TODO(Ram): period
      { value: '−50%', label: 'Cloud costs, zero downtime' }, // TODO(Ram): period
      { value: '90+', label: 'Manual hours saved a month' },
      { value: '+21%', label: 'Client satisfaction' }, // TODO(Ram): period
      { value: '+20%', label: 'Sprint efficiency' }, // TODO(Ram): period
      { value: '20', label: 'People led on Synappses' },
    ],
    how: ['GTM and pricing', 'Performance marketing', 'Audience segmentation', 'Vendor negotiation', 'AI agents', 'Jira', 'AWS and GCP'],
  },
  ciena: {
    owned: 'Enterprise-wide transformation and process automation, in Communications and Collaborations.',
    top: [
      // the award leads (Ram, 8 Dec 2026). It is the first of the results below, said as a sentence
      'Won the EDST Customer’s First Award, as 4 of 14,000 employees and the first new grad to win it',
      'Reduced SLA breaches by 35% by codifying escalation workflows into SOPs and tightening cross-functional governance',
      'Eliminated $30K+ in annual software costs by auditing enterprise licences and de-provisioning unused accounts',
      'Saved 4+ hours a day across 5+ global teams with Government Relations automation and robotic process workflows',
    ],
    work: [
      {
        title: 'Enterprise transformation and process automation',
        points: [
          'Saved 4+ hours a day across 5+ global teams with Government Relations automation and robotic process workflows',
          'Produced 30+ promotional videos as a knowledge base, for self-learning and internal tool adoption at scale',
          'Reduced SLA breaches by 35% by codifying escalation workflows into SOPs and tightening cross-functional governance',
          'Eliminated $30K+ in annual software costs by auditing enterprise licences and de-provisioning unused accounts',
        ],
      },
      {
        title: 'Stakeholders and AI governance',
        points: [
          'Represented EDST in enterprise-wide intranet meetings and events, raising the visibility of Collaboration initiatives',
          'Partnered with Government Relations and Security teams to upgrade the AI security policies',
        ],
      },
      {
        title: 'As IT/Ops Intern',
        points: [
          'Enabled 300+ enterprise users by resolving 100+ ticket requests and administering 8 collaboration tools',
          'Saved 3+ hours of daily work for 180 employees across 9 teams by automating Excel workflows with Python',
        ],
      },
    ],
    numbers: [
      { value: '4 of 14,000', label: 'EDST Customer’s First Award, first new grad to win it' },
      { value: '−35%', label: 'SLA breaches' }, // TODO(Ram): period
      { value: '$30K+', label: 'Yearly software cost removed' },
      { value: '4+ hrs', label: 'Saved a day, across 5+ global teams' },
      { value: '30+', label: 'Knowledge-base videos' },
      { value: 'Top 10 of 800', label: 'CienaGPT AI hackathon' },
    ],
    how: ['Process automation', 'SOPs', 'Licence audits', 'Python', 'Stakeholder management', 'AI policy'],
  },
  leetcase: {
    owned: 'The full product lifecycle, from PRD to MVP launch and roadmap, as Founder.',
    work: [
      {
        title: 'Product',
        points: [
          'An AI platform for MBA aspirants to practise guesstimates and cases with step-by-step frameworks',
          'Onboarded 150 users at 70% activation',
          'Shipped hints and a guided solve flow, chosen through A/B testing and consumer surveys, to lift activation, retention and DAU',
        ],
      },
    ],
    numbers: [
      { value: '150', label: 'Users onboarded' },
      { value: '70%', label: 'Activation' }, // TODO(Ram): period
    ],
    // TODO(Ram): one line on how these two are counted, for example what a user must do to count as onboarded and as activated
    counted: '',
    // TODO(Ram): the live product's address, then uncomment
    // live: { label: 'Try LeetCase', href: '' },
    how: ['PRD', 'A/B testing', 'Consumer surveys', 'Roadmap'],
  },
  unbothrrd: {
    owned: 'The brand’s P&L, end to end, as Founder.',
    work: [
      {
        title: 'Selling',
        points: [
          'Generated ₹7.2L revenue in 2 months on a ₹50K ads and stalls budget, through BTL pop-up stalls and an online storefront at Masters’ Union',
          'Tested products and pricing face to face at stalls, then iterated storefront creatives on conversion data',
        ],
      },
      {
        title: 'Operations',
        points: ['Automated fulfilment, inventory and support workflows'],
      },
    ],
    numbers: [
      // revenue, over 2 months (Ram, 8 Dec 2026)
      { value: '₹7.2L', label: 'Revenue', period: 'in 2 months' },
      { value: '₹50K', label: 'Ads and stalls budget' },
    ],
    how: ['Pop-up stalls', 'Pricing tests', 'Conversion data', 'Workflow automation'],
  },
  'super-30': {
    owned: 'A place in the cohort, then the cohort’s student affairs.',
    work: [
      {
        title: 'As a builder',
        points: ['Selected as 1 of 30 builders nationwide for the Hacker House, an intensive programme for builders funded by YC'],
      },
      {
        title: 'As Students Affairs Head, Super 30 2.0',
        points: ['Guided 30+ students towards Google Summer of Code 2026 by refining their contributions and portfolios'],
      },
    ],
    numbers: [
      { value: '1 of 30', label: 'Builders selected nationwide' },
      { value: '30+', label: 'Students guided for GSoC 2026' },
    ],
  },
};

/** The cases, in the order a hiring manager should meet them. */
/** Synappses has no page of its own: it was a project inside Newral, and is a section of that case. Its old address redirects there. */
export const CASE_IDS: TripId[] = ['trucost', 'newral', 'ciena', 'leetcase', 'unbothrrd', 'super-30', 'ingenious'];
export const CASE_MOVED: Partial<Record<string, TripId>> = { synappses: 'newral' };

/**
 * The board of case studies on the arrived screen: one card each, in this order. `when` is the span on Ram's resume
 * (the ventures share one span there, so they show the year only); `line` is the case in one sentence, in the resume's words.
 */
export const CASE_BOARD: { id: TripId; when: string; line: string; name?: string }[] = [
  { id: 'trucost', when: 'Jun to Sep 2026', line: 'Built a ride-hailing app, sold it, then stayed on to monetise it.' },
  { id: 'newral', when: 'Oct 2025 to May 2026', line: 'GTM, pricing and monetisation with the Founder. Cloud costs cut 50%.' },
  { id: 'ciena', when: 'Jan 2024 to Oct 2025', line: 'Enterprise automation: SLA breaches down 35%, $30K+ a year saved.' },
  { id: 'leetcase', when: '2026 to present', line: 'AI case practice for MBA aspirants, from PRD to MVP launch.' },
  { id: 'unbothrrd', when: '2026 to present', line: 'A D2C brand run end to end, through pop-up stalls and a storefront.' },
  { id: 'super-30', name: 'Super 30', when: 'Jul 2025 to Feb 2026', line: 'Picked for a YC-funded Hacker House. Guided 30+ students for GSoC.' },
];

/**
 * How a case reads on the Work list, where that must differ from the line the phone shows.
 * Newral: the title and the number are written exactly as on its case page and on the resume (Ram, 8 Dec 2026):
 * "Software Engineer, then Tech Lead, then Product Lead", and "$0 to $6K MRR".
 */
export const WORK_LINE: Partial<Record<TripId, { sub: string; result: { value: string; sub: string } }>> = {
  newral: { sub: 'Software Engineer, then Tech Lead, then Product Lead', result: { value: FIG.mrr, sub: 'MRR' } },
};

export type CaseStudy = {
  slug: TripId;
  t: Trip;
  job?: Job;
  /** The role line when the place is not in the experience list. */
  role: { title: string; when: string }[];
  visual: Photo | null;
  differently: string;
  detail: CaseDetail | null;
};

/** Roles for the products that are not jobs: the trip's own line, split into title and year. */
const ownRole = (t: Trip) => {
  const [title, when] = t.pickup.split(', ');
  // The resume gives one span for all the ventures (Apr 2026 to present), not one each, so only the year and "to present" are shown.
  return [{ title, when: t.id === 'leetcase' || t.id === 'unbothrrd' ? '2026 to present' : (when ?? '') }];
};

export function getCase(slug: string): CaseStudy | null {
  if (!CASE_IDS.includes(slug as TripId)) return null;
  const t = trip(slug as TripId);
  const job = EXPERIENCE.find((j) => j.trip === t.id);
  const photos = tripPhotos(t.id);
  return { slug: t.id, t, job, role: job ? job.roles : ownRole(t), visual: photos.find((p) => p.contain) ?? photos[0] ?? null, differently: DIFFERENTLY[t.id]?.trim() ?? '', detail: CASE_DETAIL[t.id] ?? null };
}

/** A place whose case was folded into another's (Synappses, into Newral) links to that one. */
export const caseHref = (id: TripId) => `/uber/work/${CASE_MOVED[id] ?? id}`;
export const hasCase = (id: TripId) => CASE_IDS.includes(id) || id in CASE_MOVED;
export const PROPOSAL_HREF = '/uber/proposal';
export const WORK_HREF = '/uber/work';

/**
 * Applies the theme before first paint, on every /uber page: the visitor's own choice if they have made one,
 * otherwise what their system asks for (prefers-color-scheme).
 */
export const THEME_SCRIPT = `try{var t=localStorage.getItem('${THEME_KEY}');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';if(t==='dark'){var e=document.querySelector('.ub');e.dataset.theme='dark';e.classList.add('vox-dark')}}catch(e){}`;
