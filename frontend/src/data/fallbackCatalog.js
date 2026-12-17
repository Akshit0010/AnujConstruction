// Non-sensitive public catalog fallbacks used ONLY when the live Django API is unreachable
// (e.g., static Vercel preview before backend hosting is attached).

export const FALLBACK_SERVICES = [
  {
    id: 'svc-1',
    slug: 'sewer-pipeline-construction',
    title: 'Sewer Pipeline Construction',
    short_description:
      'End-to-end underground sewerage network execution, deep shored trenching, manhole connectivity, and alignment for municipal EPC corridors.',
    image_url: '/site-photos/IMG_20261015_165311694.webp',
  },
  {
    id: 'svc-2',
    slug: 'water-supply-pipeline-construction',
    title: 'Water Pipeline Construction',
    short_description:
      'Execution of potable water transmission and distribution mains including 600 mm and 800 mm diameter pipeline networks.',
    image_url: '/site-photos/IMG_20250205_154337.webp',
  },
  {
    id: 'svc-3',
    slug: 'manhole-construction-and-installation',
    title: 'Manhole Construction',
    short_description:
      'Underground sewerage and drainage manhole construction undertaken alongside pipeline laying works with focus on structural quality, safety, and connectivity.',
    image_url: '/site-photos/IMG20230608100457.webp',
  },
  {
    id: 'svc-4',
    slug: 'civil-infrastructure-works',
    title: 'Underground Pipeline Installation',
    short_description:
      'Deep shored trenching, utility crossing protection, hoisting, centering, and sleeve-crossing underground pipeline installation.',
    image_url: '/site-photos/IMG20230611113330.webp',
  },
  {
    id: 'svc-5',
    slug: 'pipeline-laying-and-installation',
    title: 'Large-Diameter Pipeline Execution',
    short_description:
      'Precision handling, shored excavation, jointing, and testing coordination for 600 mm and 800 mm diameter trunk lines.',
    image_url: '/site-photos/IMG_20231125_110509.webp',
  },
  {
    id: 'svc-6',
    slug: 'infrastructure-subcontracting',
    title: 'Infrastructure Subcontracting',
    short_description:
      'Dependable item-rate and package subcontracting for EPC contractors executing municipal water, sewerage, and civil works.',
    image_url: '/site-photos/IMG_20261015_165311694.webp',
  },
  {
    id: 'svc-7',
    slug: 'construction-material-supply',
    title: 'Construction Material Supply',
    short_description:
      'Scheduled bulk supply of GSB, 10/20/40 mm crushed aggregates, WMM/WBM, Coarse/Fine/Ganga sand, and white/black stone dust.',
    image_url: '/site-photos/IMG20230608100457.webp',
  },
  {
    id: 'svc-8',
    slug: 'skilled-labour-contracting',
    title: 'Skilled Workforce Deployment',
    short_description:
      'Deployment of pipe fitters, masons, and site supervision gangs aligned to EPC project schedules.',
    image_url: '/site-photos/IMG_20250205_154337.webp',
  },
];

export const FALLBACK_PROJECTS = [
  {
    id: 'proj-mirzapur',
    slug: 'mirzapur-infrastructure-project',
    title: 'Mirzapur Infrastructure Project',
    location: 'Mirzapur, Uttar Pradesh, India',
    status: 'completed',
    status_display: 'Completed',
    category: 'Infrastructure Construction',
    start_date_text: 'May 2023',
    completion_date_text: '4 Feb 2024',
    pipeline_diameters: '',
    cover_image_url: '',
    description:
      'Anuj Construction began its infrastructure contracting journey in Mirzapur in May 2023 and successfully completed the assigned project work on 4 Feb 2024.',
  },
  {
    id: 'proj-ayodhya',
    slug: 'ayodhya-pipeline-project',
    title: 'Ayodhya Pipeline Project',
    location: 'Ayodhya, Uttar Pradesh, India',
    status: 'ongoing',
    status_display: 'Ongoing',
    category: 'Pipeline Infrastructure',
    start_date_text: '',
    completion_date_text: '',
    pipeline_diameters: '600 mm and 800 mm',
    cover_image_url: '',
    description:
      'Anuj Construction is currently executing infrastructure pipeline works in Ayodhya, involving 600 mm and 800 mm diameter pipelines.',
  },
];

export const FALLBACK_GALLERY_PHOTOS = [
  {
    id: 'gal-1',
    title: 'Underground Pipeline Alignment & Pit Execution',
    caption: 'Deep trench shoring and underground pipeline jointing execution.',
    category: 'site_execution',
    category_display: 'Site Execution',
    image_url: '/site-photos/IMG_20231125_110509.webp',
    responsive_image_url: '/site-photos/IMG_20231125_110509-480w.webp',
  },
  {
    id: 'gal-2',
    title: 'Excavator-Assisted Trenching & Material Handling',
    caption: 'Controlled excavation and trench support in constrained corridors.',
    category: 'machinery',
    category_display: 'Machinery',
    image_url: '/site-photos/IMG20230608100457.webp',
    responsive_image_url: '/site-photos/IMG20230608100457-480w.webp',
  },
  {
    id: 'gal-3',
    title: 'HDPE & Sewerage Pipeline Butt-Fusion Jointing',
    caption: 'On-site hydraulic fusion welding inside braced steel shoring.',
    category: 'sewer_pipeline',
    category_display: 'Sewer Pipeline',
    image_url: '/site-photos/IMG_20261015_165311694.webp',
    responsive_image_url: '/site-photos/IMG_20261015_165311694-480w.webp',
  },
  {
    id: 'gal-4',
    title: 'Deep Shaft Lowering & Pipe Connectivity',
    caption: 'Precision pipe lowering into deep shaft with steel shuttering.',
    category: 'manhole',
    category_display: 'Manhole Construction',
    image_url: '/site-photos/IMG20230611113330.webp',
    responsive_image_url: '/site-photos/IMG20230611113330-480w.webp',
  },
  {
    id: 'gal-5',
    title: 'Pipeline Rigging & Trench Installation Crew',
    caption: 'Skilled pipeline crew aligning underground carrier pipes.',
    category: 'workforce',
    category_display: 'Workforce',
    image_url: '/site-photos/IMG_20250205_154337.webp',
    responsive_image_url: '/site-photos/IMG_20250205_154337-480w.webp',
  },
];
