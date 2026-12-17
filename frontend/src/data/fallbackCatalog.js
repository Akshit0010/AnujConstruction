// Public catalog defaults strictly separating illustrative service imagery (/images/*.webp)
// from Anuj Construction's real project photographs (/site-photos/*.webp).

export const FALLBACK_SERVICES = [
  {
    id: 'svc-1',
    slug: 'sewer-pipeline-construction',
    title: 'Sewer Pipeline Execution',
    short_description:
      'End-to-end underground sewerage network execution, deep shored trenching, manhole connectivity, and alignment for municipal EPC corridors.',
    image_url: '/images/service-sewer-pipeline.webp',
    is_illustrative: true,
  },
  {
    id: 'svc-2',
    slug: 'water-supply-pipeline-construction',
    title: 'Water Pipeline Construction',
    short_description:
      'Execution of potable water transmission and distribution mains including 600 mm and 800 mm diameter pipeline networks.',
    image_url: '/images/service-water-pipeline.webp',
    is_illustrative: true,
  },
  {
    id: 'svc-3',
    slug: 'manhole-construction-and-installation',
    title: 'Manhole Construction',
    short_description:
      'Underground sewerage and drainage manhole construction undertaken alongside pipeline laying works with focus on structural quality, safety, and connectivity.',
    image_url: '/images/service-manhole-construction.webp',
    is_illustrative: true,
  },
  {
    id: 'svc-4',
    slug: 'construction-material-supply',
    title: 'Construction Material Supply',
    short_description:
      'Scheduled bulk supply of GSB, 10/20/40 mm crushed aggregates, WMM/WBM, Coarse/Fine/Ganga sand, and white/black stone dust.',
    image_url: '/images/service-materials.webp',
    is_illustrative: true,
  },
  {
    id: 'svc-5',
    slug: 'civil-infrastructure-works',
    title: 'Underground Pipeline Installation',
    short_description:
      'Deep shored trenching, utility crossing protection, hoisting, centering, and sleeve-crossing underground pipeline installation.',
    image_url: '/images/supporting-machinery.webp',
    is_illustrative: true,
  },
  {
    id: 'svc-6',
    slug: 'pipeline-laying-and-installation',
    title: 'Large-Diameter Pipeline Execution',
    short_description:
      'Precision handling, shored excavation, jointing, and testing coordination for 600 mm and 800 mm diameter trunk lines.',
    image_url: '/images/hero-infrastructure.webp',
    is_illustrative: true,
  },
  {
    id: 'svc-7',
    slug: 'infrastructure-subcontracting',
    title: 'Infrastructure Subcontracting',
    short_description:
      'Dependable item-rate and package subcontracting for EPC contractors executing municipal water, sewerage, and civil works.',
    image_url: '/images/supporting-engineers.webp',
    is_illustrative: true,
  },
];

export const ACTUAL_PROJECT_PHOTOS = [
  {
    id: 'gal-1',
    title: 'Deep Shored Trench & Underground Pipeline Alignment',
    caption: 'Sewer pipeline execution, steel shoring bracing, and carrier pipe connectivity.',
    work_tag: 'Sewer Pipeline Execution',
    category: 'site_execution',
    category_display: 'Site Execution',
    image_url: '/site-photos/IMG_20231125_110509.webp',
    responsive_image_url: '/site-photos/IMG_20231125_110509-480w.webp',
    is_actual_project_photo: true,
  },
  {
    id: 'gal-2',
    title: 'Excavator-Assisted Trenching & Material Handling',
    caption: 'Controlled urban trench excavation, barricading, and earthwork support.',
    work_tag: 'Trench Excavation & Earthwork',
    category: 'machinery',
    category_display: 'Machinery',
    image_url: '/site-photos/IMG20230608100457.webp',
    responsive_image_url: '/site-photos/IMG20230608100457-480w.webp',
    is_actual_project_photo: true,
  },
  {
    id: 'gal-3',
    title: 'HDPE & Utility Pipeline Butt-Fusion Jointing',
    caption: 'Hydraulic fusion jointing and underground pipeline installation inside steel shoring.',
    work_tag: 'Waterline & Sewer Jointing',
    category: 'sewer_pipeline',
    category_display: 'Sewer Pipeline',
    image_url: '/site-photos/IMG_20261015_165311694.webp',
    responsive_image_url: '/site-photos/IMG_20261015_165311694-480w.webp',
    is_actual_project_photo: true,
  },
  {
    id: 'gal-4',
    title: 'Deep Pit Pipe Lowering & Chamber Connectivity',
    caption: 'Manhole shaft connectivity and underground carrier pipe centering works.',
    work_tag: 'Manhole & Chamber Work',
    category: 'manhole',
    category_display: 'Manhole Construction',
    image_url: '/site-photos/IMG20230611113330.webp',
    responsive_image_url: '/site-photos/IMG20230611113330-480w.webp',
    is_actual_project_photo: true,
  },
  {
    id: 'gal-5',
    title: 'Pipeline Alignment & Field Installation Execution',
    caption: 'Skilled pipeline crew positioning underground utility mains in deep braced trench.',
    work_tag: 'Pipeline Laying & Installation',
    category: 'workforce',
    category_display: 'Workforce',
    image_url: '/site-photos/IMG_20250205_154337.webp',
    responsive_image_url: '/site-photos/IMG_20250205_154337-480w.webp',
    is_actual_project_photo: true,
  },
];

export const FALLBACK_GALLERY_PHOTOS = ACTUAL_PROJECT_PHOTOS;

export const FALLBACK_PROJECTS = [
  {
    id: 'proj-mirzapur',
    slug: 'mirzapur-infrastructure-project',
    title: 'Mirzapur Project',
    location: 'Mirzapur, Uttar Pradesh, India',
    status: 'completed',
    status_display: 'Completed',
    category: 'Infrastructure & Pipeline Construction',
    start_date_text: 'May 2023',
    completion_date_text: '4 Feb 2024',
    pipeline_diameters: '',
    highlights: ['Sewer Pipeline Execution', 'Underground Utility Works', 'Completed Delivery'],
    cover_image_url: '',
    description:
      'Anuj Construction began its infrastructure contracting journey in Mirzapur in May 2023 and successfully completed the assigned project work on 4 Feb 2024.',
  },
  {
    id: 'proj-ayodhya',
    slug: 'ayodhya-pipeline-project',
    title: 'Ayodhya Project',
    location: 'Ayodhya, Uttar Pradesh, India',
    status: 'ongoing',
    status_display: 'Ongoing',
    category: 'Sewer, Waterline & Manhole Infrastructure',
    start_date_text: '',
    completion_date_text: '',
    pipeline_diameters: '600 mm and 800 mm',
    highlights: ['Sewer Pipeline Execution', 'Waterline Work (600/800 mm)', 'Manhole Construction'],
    cover_image_url: '',
    description:
      'Anuj Construction is currently executing infrastructure pipeline works in Ayodhya, involving 600 mm and 800 mm diameter sewer and water pipelines alongside manhole construction.',
  },
];
