"""Idempotent seed command for ANUJ CONSTRUCTION B2B infrastructure data."""

import os
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from core.models import (
    BusinessEnquiry,
    Certification,
    ConstructionMaterial,
    ContractModel,
    PlantEquipmentAndManpower,
    Project,
    ProjectPhoto,
    ProjectUpdate,
    Service,
    SiteSettings,
    TechnicalCapability,
)


class Command(BaseCommand):
    help = 'Seeds verified company settings, services, projects, capabilities, contract models, and credentials.'

    def handle(self, *args, **options):
        self._seed_site_settings()
        self._seed_services()
        mirzapur, ayodhya = self._seed_projects()
        self._seed_gallery(mirzapur, ayodhya)
        self._seed_materials()
        self._seed_capabilities()
        self._seed_contract_models()
        self._seed_resources()
        self._seed_certifications()
        self._migrate_enquiry_statuses()
        self._maybe_create_env_superuser()
        self.stdout.write(self.style.SUCCESS('ANUJ CONSTRUCTION B2B seed data applied.'))

    def _seed_site_settings(self):
        new_headline = 'Your Trusted Partner in Infrastructure Execution'
        new_desc = (
            'Specializing in Sewerage Networks, Water Supply Pipelines, Manhole '
            'Construction and Underground Infrastructure Execution.'
        )
        new_tagline = 'Building Infrastructure. Engineering Progress.'
        new_positioning = 'Infrastructure Execution & Subcontracting Partner'

        nic_activities = [
            {'code': '41001', 'activity': 'Construction of Buildings'},
            {'code': '42205', 'activity': 'Construction and Repair of Sewer Systems'},
            {'code': '43123', 'activity': 'Excavation, Earthwork, Site Preparation and Trench Digging'},
            {'code': '46632', 'activity': 'Wholesale of Construction Materials'},
            {'code': '42204', 'activity': 'Construction and Maintenance of Water Pipelines'},
            {'code': '42203', 'activity': 'Construction of Long-Distance and Urban Pipelines'},
        ]

        defaults_payload = {
            'company_name': 'ANUJ CONSTRUCTION',
            'legal_name': 'ANUJ',
            'constitution_of_business': 'Proprietorship',
            'established_date_text': '22 May 2023',
            'commencement_date_text': '22 May 2023',
            'operating_state': 'Uttar Pradesh',
            'country': 'India',
            'registered_office_summary': 'Baraut, Baghpat, Uttar Pradesh – 250611',
            'company_positioning': new_positioning,
            'tagline': new_tagline,
            'hero_headline': new_headline,
            'hero_description': new_desc,
            'established_year': '2023',
            'completed_projects_label': '1 Completed Project',
            'ongoing_projects_label': '1 Ongoing Project',
            'pipeline_capability_label': '600 mm and 800 mm Pipeline Execution',
            'gstin': '09FCSPA6422D1ZM',
            'gst_trade_name': 'ANUJ CONSTRUCTION',
            'gst_legal_name': 'ANUJ',
            'gst_registration_date': '22 May 2023',
            'gst_registration_type': 'Regular',
            'gst_constitution': 'Proprietorship',
            'gst_state': 'Uttar Pradesh',
            'gst_jurisdiction': 'Baraut Sector-1',
            'gst_portal_url': 'https://www.gst.gov.in/',
            'udyam_number': 'UDYAM-UP-09-0010541',
            'udyam_enterprise_name': 'ANUJ CONSTRUCTION',
            'udyam_classification': 'Micro Enterprise',
            'udyam_classification_year': '2026-27',
            'udyam_classification_date': '14 December 2026',
            'udyam_registration_date': '23 May 2023',
            'udyam_commencement_date': '22 May 2023',
            'udyam_portal_url': 'https://udyamregistration.gov.in/',
            'udyam_major_activity_internal': 'Trading',
            'udyam_nic_code_internal': '41001',
            'registered_nic_activities': nic_activities,
            'phone_number': os.environ.get('COMPANY_PHONE_NUMBER', '').strip(),
            'show_phone_publicly': False,
            'email': 'anujconstruction0@gmail.com',
            'office_address': os.environ.get('COMPANY_OFFICE_ADDRESS', '').strip(),
            'show_full_address_publicly': False,
        }

        site, created = SiteSettings.objects.get_or_create(pk=1, defaults=defaults_payload)
        if not created:
            site.company_positioning = new_positioning
            site.tagline = new_tagline
            site.hero_headline = new_headline
            site.hero_description = new_desc
            if not site.legal_name:
                site.legal_name = 'ANUJ'
            if not site.constitution_of_business:
                site.constitution_of_business = 'Proprietorship'
            if not site.established_date_text:
                site.established_date_text = '22 May 2023'
            if not site.commencement_date_text:
                site.commencement_date_text = '22 May 2023'
            if not site.registered_office_summary:
                site.registered_office_summary = 'Baraut, Baghpat, Uttar Pradesh – 250611'
            if not site.gstin:
                site.gstin = '09FCSPA6422D1ZM'
                site.gst_trade_name = 'ANUJ CONSTRUCTION'
                site.gst_legal_name = 'ANUJ'
                site.gst_registration_date = '22 May 2023'
                site.gst_registration_type = 'Regular'
                site.gst_constitution = 'Proprietorship'
                site.gst_state = 'Uttar Pradesh'
                site.gst_jurisdiction = 'Baraut Sector-1'
                site.gst_portal_url = 'https://www.gst.gov.in/'
            if not site.udyam_number:
                site.udyam_number = 'UDYAM-UP-09-0010541'
                site.udyam_enterprise_name = 'ANUJ CONSTRUCTION'
                site.udyam_classification = 'Micro Enterprise'
                site.udyam_classification_year = '2026-27'
                site.udyam_registration_date = '23 May 2023'
                site.udyam_commencement_date = '22 May 2023'
                site.udyam_portal_url = 'https://udyamregistration.gov.in/'
            if not site.udyam_classification_date or site.udyam_classification_date == '13 December 2026':
                site.udyam_classification_date = '14 December 2026'
            if not site.registered_nic_activities:
                site.registered_nic_activities = nic_activities
            if not site.udyam_major_activity_internal:
                site.udyam_major_activity_internal = 'Trading'
            if not site.udyam_nic_code_internal:
                site.udyam_nic_code_internal = '41001'
            env_phone = os.environ.get('COMPANY_PHONE_NUMBER', '').strip()
            env_address = os.environ.get('COMPANY_OFFICE_ADDRESS', '').strip()
            if not site.phone_number and env_phone:
                site.phone_number = env_phone
            if not site.office_address and env_address:
                site.office_address = env_address
            if not site.email:
                site.email = 'anujconstruction0@gmail.com'
            site.save()

    def _seed_services(self):
        services_data = [
            {
                'slug': 'sewer-pipeline-construction',
                'title': 'Sewer Pipeline Construction',
                'short_description': (
                    'End-to-end underground sewerage network execution, deep shored trenching, '
                    'manhole connectivity, and alignment for municipal EPC corridors.'
                ),
                'full_description': (
                    'Anuj Construction executes municipal and trunk sewer pipeline corridors with '
                    'disciplined excavation, steel shoring support, engineered bedding, precision '
                    'jointing, and manhole/inspection chamber integration.'
                ),
                'scope_of_work': [
                    'Alignment survey, setting out, and corridor barricading',
                    'Controlled trench excavation, steel shoring, and dewatering support',
                    'Granular bedding, pipe lowering, and precision jointing',
                    'Manhole connectivity and inspection chamber interfacing',
                    'Backfilling, compaction, and surface restoration',
                ],
                'optional_capabilities': [],
                'default_image_path': '/site-photos/IMG_20261015_165311694.webp',
                'is_published': True,
                'is_optional': False,
                'display_order': 1,
            },
            {
                'slug': 'water-supply-pipeline-construction',
                'title': 'Water Pipeline Construction',
                'short_description': (
                    'Execution of potable water transmission and distribution mains including '
                    '600 mm and 800 mm diameter pipeline networks.'
                ),
                'full_description': (
                    'We construct pressurized and gravity water supply transmission lines and '
                    'distribution networks for urban and regional water supply schemes, covering '
                    'large-diameter pipe handling, jointing, valve chambers, and thrust blocks.'
                ),
                'scope_of_work': [
                    'Handling and laying of 600 mm, 800 mm, and distribution-grade pipes',
                    'Butt-fusion, mechanical, and flanged jointing with alignment checks',
                    'RCC thrust blocks, anchor blocks, and sluice/air valve chambers',
                    'Hydrostatic pressure testing coordination and flushing readiness',
                ],
                'optional_capabilities': [],
                'default_image_path': '/site-photos/IMG_20250205_154337.webp',
                'is_published': True,
                'is_optional': False,
                'display_order': 2,
            },
            {
                'slug': 'manhole-construction-and-installation',
                'title': 'Manhole Construction',
                'short_description': (
                    'Underground sewerage and drainage manhole construction undertaken alongside '
                    'pipeline laying works with focus on structural quality, safety, and connectivity.'
                ),
                'full_description': (
                    'Anuj Construction provides manhole construction and installation services '
                    'for underground sewerage and drainage infrastructure. We undertake manhole '
                    'construction alongside pipeline laying works, focusing on structural quality, '
                    'safety, proper connectivity and durability.'
                ),
                'scope_of_work': [],
                'optional_capabilities': [
                    {'label': 'Sewer manhole construction', 'is_published': False},
                    {'label': 'RCC manhole construction', 'is_published': False},
                    {'label': 'Brick masonry manhole construction', 'is_published': False},
                    {'label': 'Inspection chamber construction', 'is_published': False},
                    {'label': 'Manhole cover and frame installation', 'is_published': False},
                    {'label': 'Sewer pipeline connectivity', 'is_published': False},
                    {'label': 'Manhole finishing works', 'is_published': False},
                ],
                'default_image_path': '/site-photos/IMG20230608100457.webp',
                'is_published': True,
                'is_optional': False,
                'display_order': 3,
            },
            {
                'slug': 'civil-infrastructure-works',
                'title': 'Underground Pipeline Installation',
                'short_description': (
                    'Deep shored trenching, utility crossing protection, hoisting, centering, '
                    'and sleeve-crossing underground pipeline installation.'
                ),
                'full_description': (
                    'Execution of underground utility corridors inside urban street alignments '
                    'using steel sheet-pile shoring, safe utility protection, and precision '
                    'pipeline jointing and lowering.'
                ),
                'scope_of_work': [
                    'Deep steel-shored trench execution in congested urban corridors',
                    'Existing utility line protection and sleeve crossings',
                    'Hoisting, pipe clamping, and invert-level alignment',
                ],
                'optional_capabilities': [],
                'default_image_path': '/site-photos/IMG20230611113330.webp',
                'is_published': True,
                'is_optional': False,
                'display_order': 4,
            },
            {
                'slug': 'large-diameter-pipeline-laying',
                'title': 'Large-Diameter Pipeline Execution',
                'short_description': (
                    'Specialized trenching, crane-assisted lowering, centering, bedding, and '
                    'jointing execution for 600 mm and 800 mm utility pipelines.'
                ),
                'full_description': (
                    'Dedicated execution capability for principal EPC contractors requiring '
                    'experienced field supervision and pipeline laying crews for large-diameter '
                    '600 mm and 800 mm water and sewerage mains.'
                ),
                'scope_of_work': [
                    'Trench profile preparation to design invert levels',
                    'Crane-assisted pipe lowering, centering, and alignment checks',
                    'Haunching, sand/aggregate bedding, and layered compaction',
                    'Utility crossing protection and corridor traffic barricading',
                ],
                'optional_capabilities': [],
                'default_image_path': '/site-photos/IMG_20250205_154337.webp',
                'is_published': True,
                'is_optional': False,
                'display_order': 5,
            },
            {
                'slug': 'infrastructure-subcontracting',
                'title': 'Infrastructure Subcontracting',
                'short_description': (
                    'Dependable subcontracting partner for EPC contractors executing municipal '
                    'water, sewerage, manhole, and civil packages across Uttar Pradesh.'
                ),
                'full_description': (
                    'Anuj Construction partners with leading EPC and infrastructure companies as '
                    'a committed subcontracting execution firm, delivering site discipline, '
                    'manpower mobilization, material supply, and daily progress reporting.'
                ),
                'scope_of_work': [
                    'Item-rate and package-based civil, manhole, and pipeline subcontracting',
                    'Mobilization of site supervisors and skilled execution teams',
                    'Integrated bulk material logistics for uninterrupted site progress',
                ],
                'optional_capabilities': [],
                'default_image_path': '/site-photos/IMG_20231125_110509.webp',
                'is_published': True,
                'is_optional': False,
                'display_order': 6,
            },
            {
                'slug': 'construction-material-supply',
                'title': 'Construction Material Supply',
                'short_description': (
                    'Reliable bulk supply of Granular Sub Base (GSB), 10/20/40 mm crushed stone '
                    'aggregates, river sands, and stone dust.'
                ),
                'full_description': (
                    'Anuj Construction supplies graded road and structural construction materials '
                    'to EPC contractors, civil projects, and active pipeline corridors including '
                    'GSB, 10/20/40 mm aggregates, Wet Mix/WBM materials, Coarse/Fine/Ganga sand, '
                    'and White/Black stone dust.'
                ),
                'scope_of_work': [
                    'Scheduled site delivery of GSB and Wet Mix / WBM materials',
                    'Crushed stone aggregates in 10 mm, 20 mm, and 40 mm gradations',
                    'Coarse sand, fine sand, and Ganga sand for concrete and bedding',
                    'White and black stone dust matched to site laying schedules',
                ],
                'optional_capabilities': [],
                'default_image_path': '/site-photos/IMG_20231125_110509.webp',
                'is_published': True,
                'is_optional': False,
                'display_order': 7,
            },
            {
                'slug': 'skilled-labour-contracting',
                'title': 'Skilled Workforce Deployment',
                'short_description': (
                    'Mobilization of pipeline fitters, fusion operators, masons, site supervisors, '
                    'and field labour teams for underground utility packages.'
                ),
                'full_description': (
                    'Structured field workforce deployment for principal contractors requiring '
                    'pipeline installation gangs, butt-fusion jointing crews, masons, and site '
                    'supervision with safety compliance.'
                ),
                'scope_of_work': [
                    'Pipeline laying and butt-fusion jointing gang deployment',
                    'Skilled masons for manhole and inspection chamber works',
                    'Dedicated site supervisors and safety coordination',
                ],
                'optional_capabilities': [],
                'default_image_path': '/site-photos/IMG20230608100457.webp',
                'is_published': True,
                'is_optional': False,
                'display_order': 8,
            },
            {
                'slug': 'trenchless-construction',
                'title': 'Trenchless Construction',
                'short_description': (
                    'Optional specialized capability — unpublished until confirmed by administrator.'
                ),
                'full_description': (
                    'Trenchless pipe installation methodology. Remains unpublished until '
                    'confirmed and approved by the administrator.'
                ),
                'scope_of_work': [],
                'optional_capabilities': [],
                'default_image_path': '/site-photos/IMG_20261015_165311694.webp',
                'is_published': False,
                'is_optional': True,
                'display_order': 9,
            },
            {
                'slug': 'excavation-and-earthwork',
                'title': 'Excavation and Earthwork',
                'short_description': (
                    'Optional specialized capability — unpublished until confirmed by administrator.'
                ),
                'full_description': (
                    'Bulk earthwork and controlled excavation services. Remains unpublished until '
                    'confirmed and approved by the administrator.'
                ),
                'scope_of_work': [],
                'optional_capabilities': [],
                'default_image_path': '/site-photos/IMG_20231125_110509.webp',
                'is_published': False,
                'is_optional': True,
                'display_order': 10,
            },
        ]
        for data in services_data:
            svc, created = Service.objects.get_or_create(slug=data['slug'], defaults=data)
            if not created:
                svc.title = data['title']
                svc.default_image_path = data['default_image_path']
                svc.display_order = data['display_order']
                svc.save(update_fields=['title', 'default_image_path', 'display_order'])

    def _seed_projects(self):
        mirzapur, _ = Project.objects.get_or_create(
            slug='mirzapur-infrastructure-project',
            defaults={
                'title': 'Mirzapur Infrastructure Project',
                'location': 'Mirzapur, Uttar Pradesh, India',
                'status': Project.STATUS_COMPLETED,
                'category': 'Infrastructure Construction',
                'pipeline_diameters': '',
                'start_date_text': 'May 2023',
                'completion_date_text': '4 Feb 2024',
                'client_name': '',
                'project_length': '',
                'manhole_works_summary': '',
                'description': (
                    'Anuj Construction began its infrastructure execution journey in Mirzapur '
                    'in May 2023 and successfully completed its assigned project work.'
                ),
                'specifications': [
                    {'label': 'Location', 'value': 'Mirzapur, Uttar Pradesh, India'},
                    {'label': 'Project Category', 'value': 'Infrastructure Construction'},
                    {'label': 'Start Date', 'value': 'May 2023'},
                    {'label': 'Completion Date', 'value': '4 Feb 2024'},
                    {'label': 'Execution Status', 'value': 'Completed'},
                ],
                'default_cover_path': '',
                'is_featured': True,
                'display_order': 1,
            },
        )
        if mirzapur.default_cover_path:
            mirzapur.default_cover_path = ''
            mirzapur.save(update_fields=['default_cover_path'])
        if not mirzapur.updates.exists():
            ProjectUpdate.objects.create(
                project=mirzapur,
                title='Project Mobilization & Execution',
                update_date_text='May 2023',
                summary='Commenced infrastructure project execution in Mirzapur, Uttar Pradesh.',
            )
            ProjectUpdate.objects.create(
                project=mirzapur,
                title='Project Completion',
                update_date_text='4 Feb 2024',
                summary='Successfully completed the assigned Mirzapur infrastructure project work.',
            )

        ayodhya, _ = Project.objects.get_or_create(
            slug='ayodhya-pipeline-project',
            defaults={
                'title': 'Ayodhya Infrastructure Project',
                'location': 'Ayodhya, Uttar Pradesh, India',
                'status': Project.STATUS_ONGOING,
                'category': 'Pipeline Infrastructure',
                'pipeline_diameters': '600 mm and 800 mm',
                'start_date_text': '',
                'completion_date_text': '',
                'client_name': '',
                'project_length': '',
                'manhole_works_summary': '',
                'description': (
                    'Anuj Construction is currently executing infrastructure pipeline works in '
                    'Ayodhya, involving 600 mm and 800 mm diameter pipelines.'
                ),
                'specifications': [
                    {'label': 'Location', 'value': 'Ayodhya, Uttar Pradesh, India'},
                    {'label': 'Project Category', 'value': 'Pipeline Infrastructure'},
                    {'label': 'Pipeline Diameters', 'value': '600 mm and 800 mm'},
                    {'label': 'Execution Status', 'value': 'Ongoing'},
                ],
                'default_cover_path': '',
                'is_featured': True,
                'display_order': 2,
            },
        )
        if ayodhya.default_cover_path:
            ayodhya.default_cover_path = ''
            ayodhya.save(update_fields=['default_cover_path'])
        if not ayodhya.updates.exists():
            ProjectUpdate.objects.create(
                project=ayodhya,
                title='Active Pipeline Execution',
                update_date_text='Ongoing',
                summary=(
                    'Ongoing execution of 600 mm and 800 mm diameter infrastructure pipeline '
                    'works in Ayodhya, Uttar Pradesh.'
                ),
            )

        return mirzapur, ayodhya

    def _seed_gallery(self, mirzapur, ayodhya):
        # Preserve legacy placeholder rows in DB non-destructively while keeping them unpublished
        ProjectPhoto.objects.filter(is_placeholder=True).update(
            is_published=False,
            is_safety_approved=False,
            is_hero_slider=False,
        )

        # Authentic construction site photographs provided by ANUJ CONSTRUCTION.
        # Project assignment is left unassigned (project=None) so administrators assign
        # each photograph to the verified project location.
        authentic_photos = [
            {
                'title': 'Backhoe Excavator & Trench Shoring Supervision',
                'category': ProjectPhoto.CAT_MACHINERY,
                'image': 'gallery/IMG_20231125_110509.webp',
                'placeholder_path': '/site-photos/IMG_20231125_110509.webp',
                'is_placeholder': False,
                'is_published': True,
                'is_safety_approved': True,
                'is_hero_slider': True,
                'display_order': 1,
                'caption': (
                    'Actual site photograph: Excavator muck-hoisting operation above a steel '
                    'sheet-piled trench with site supervision and corridor barricading.'
                ),
            },
            {
                'title': 'Underground Pipeline Alignment & Clamping Crew',
                'category': ProjectPhoto.CAT_WATER,
                'image': 'gallery/IMG_20250205_154337.webp',
                'placeholder_path': '/site-photos/IMG_20250205_154337.webp',
                'is_placeholder': False,
                'is_published': True,
                'is_safety_approved': True,
                'is_hero_slider': True,
                'display_order': 2,
                'caption': (
                    'Actual site photograph: Pipe-laying crew wearing safety helmets aligning '
                    'and clamping large-diameter pipeline inside a deep shored trench.'
                ),
            },
            {
                'title': 'Hydraulic Butt-Fusion Jointing & Sleeve Crossing',
                'category': ProjectPhoto.CAT_SEWER,
                'image': 'gallery/IMG_20261015_165311694.webp',
                'placeholder_path': '/site-photos/IMG_20261015_165311694.webp',
                'is_placeholder': False,
                'is_published': True,
                'is_safety_approved': True,
                'is_hero_slider': True,
                'display_order': 3,
                'caption': (
                    'Actual site photograph: Hydraulic butt-fusion pipe welding machine inside '
                    'steel sheet-pile shoring leading into an underground sleeve bore.'
                ),
            },
            {
                'title': 'Deep Shored Trench Excavation & Pipe Laying Team',
                'category': ProjectPhoto.CAT_WORKFORCE,
                'image': 'gallery/IMG20230608100457.webp',
                'placeholder_path': '/site-photos/IMG20230608100457.webp',
                'is_placeholder': False,
                'is_published': True,
                'is_safety_approved': True,
                'is_hero_slider': True,
                'display_order': 4,
                'caption': (
                    'Actual site photograph: Skilled workforce executing underground pipeline '
                    'installation and muck-bucket hoisting inside a deep shored pit.'
                ),
            },
            {
                'title': 'Utility Pit Shoring & Underground Pipe Installation',
                'category': ProjectPhoto.CAT_SITE_EXEC,
                'image': 'gallery/IMG20230611113330.webp',
                'placeholder_path': '/site-photos/IMG20230611113330.webp',
                'is_placeholder': False,
                'is_published': True,
                'is_safety_approved': True,
                'is_hero_slider': True,
                'display_order': 5,
                'caption': (
                    'Actual site photograph: Underground pipeline connection inside a steel '
                    'sheet-piled excavation pit with overhead utility protection.'
                ),
            },
        ]
        for item in authentic_photos:
            ProjectPhoto.objects.update_or_create(
                title=item['title'],
                defaults={
                    'project': None,
                    'category': item['category'],
                    'image': item['image'],
                    'placeholder_path': item['placeholder_path'],
                    'is_placeholder': False,
                    'is_published': True,
                    'is_safety_approved': True,
                    'is_hero_slider': True,
                    'display_order': item['display_order'],
                    'caption': item['caption'],
                },
            )

    def _seed_materials(self):
        materials = [
            ('Granular Sub Base (GSB)', 'Sub-Base & Road Materials', 'Crushed graded aggregate blend used for highway, road sub-base, and pipeline corridor reinstatement.', 'Road sub-base layers, trench reinstatement, heavy-duty pavement base'),
            ('10 mm Aggregate', 'Crushed Stone Aggregates', 'Clean crushed stone aggregate of 10 mm nominal size for concrete mixes and surface works.', 'RCC structural concrete, precast chambers, bituminous surface dressing'),
            ('20 mm Aggregate', 'Crushed Stone Aggregates', 'Angular crushed stone aggregate of 20 mm nominal size for high-strength structural concrete.', 'RCC manholes, thrust blocks, foundations, general concrete works'),
            ('40 mm Aggregate', 'Crushed Stone Aggregates', 'Coarse crushed stone aggregate of 40 mm nominal size for bedding, soling, and mass concrete.', 'Pipeline trench bedding, WBM base courses, mass concrete sub-layers'),
            ('Wet Mix and WBM Materials', 'Sub-Base & Road Materials', 'Wet Mix Macadam (WMM) and Water Bound Macadam (WBM) graded aggregate materials.', 'Road restoration after pipeline laying, industrial approach roads'),
            ('Coarse Sand', 'Sand', 'Well-graded coarse river sand free from excessive silt for structural concrete and mortar.', 'Structural concrete, RCC chamber casting, heavy-duty mortar'),
            ('Fine Sand', 'Sand', 'Screened fine sand suitable for plastering, masonry, and precision pipeline bedding.', 'Brickwork mortar, chamber plastering, utility pipe cushion bedding'),
            ('Ganga Sand', 'Sand', 'Natural alluvial Ganga sand supplied for civil masonry and earthwork bedding requirements.', 'Masonry works, site filling, utility trench cushioning'),
            ('White Stone Dust', 'Stone Dust', 'Fine crushed white stone screening dust used in paving, bedding, and concrete mixes.', 'Pipe bedding cushion, paver block laying, concrete filler'),
            ('Black Stone Dust', 'Stone Dust', 'Dense crushed black stone screening dust for compaction, road sub-base, and masonry.', 'Trench compaction layers, asphalt/road base dressing, block work'),
        ]
        for idx, (name, cat, desc, apps) in enumerate(materials, start=1):
            ConstructionMaterial.objects.get_or_create(
                name=name,
                defaults={
                    'category': cat,
                    'description': desc,
                    'typical_applications': apps,
                    'is_active': True,
                    'display_order': idx,
                },
            )

    def _seed_capabilities(self):
        caps = [
            ('Pipeline Laying Capabilities', 'Pipeline Execution', 'Trenching, bedding, lowering, centering, and jointing for 600 mm and 800 mm diameter sewer and water pipelines.', 'Invert level verification, rubber-gasket/flange jointing, haunch compaction', 'Mirzapur & Ayodhya corridors'),
            ('Sewerage Infrastructure', 'Sewerage', 'Gravity trunk and branch sewerage network execution in urban and semi-urban corridors.', 'Deep trench alignment, manhole connectivity, backfill reinstatement', 'Uttar Pradesh'),
            ('Water Supply Infrastructure', 'Water Supply', 'Potable water transmission and distribution pipeline laying alongside valve and thrust structures.', '600 mm & 800 mm mains, thrust blocks, sluice/air valve chambers', 'Uttar Pradesh'),
            ('Manhole Construction', 'Civil Structures', 'Underground manhole and chamber construction integrated directly with sewerage pipeline works.', 'Structural quality, proper benching/connectivity, cover & frame setting', 'Subject to project BOQ confirmation'),
            ('Excavation and Backfilling', 'Earthworks', 'Controlled utility trenching, shoring support, dewatering coordination, and layered compaction.', 'Traffic barricading, utility protection, road sub-base restoration', 'Active site corridors'),
            ('Skilled and Unskilled Manpower', 'Workforce', 'Deployment of pipe fitters, masons, and site labour scaled to work order requirements.', 'Workforce strength mobilized strictly as per project schedule', 'Uttar Pradesh'),
            ('Site Supervision', 'Project Management', 'Dedicated site supervisors coordinating daily progress, safety checks, and principal contractor reporting.', 'Daily site logs, alignment & level tracking, PPE enforcement', 'All active sites'),
            ('Machinery Mobilization', 'Equipment', 'Coordination of hired, project-mobilized, or principal-contractor-supplied earthmoving and lifting machinery.', 'Excavators, hydra cranes, dewatering pumps, compactors per requirement', 'Mobilized per work order'),
            ('Material Supply', 'Logistics', 'Direct supply of GSB, 10/20/40 mm crushed stone aggregates, Coarse/Fine/Ganga sand, and stone dust.', 'Scheduled tipper/dumper dispatch matched to trench reinstatement', 'Uttar Pradesh'),
            ('Project Mobilization', 'Operations', 'Rapid site setup including safety barricades, gang mobilization, and material staging.', 'Aligned to principal contractor kickoff milestones', 'Uttar Pradesh'),
            ('Quality Control', 'QA/QC', 'Field inspection of trench bedding, aggregate grading, invert levels, joint sealing, and concrete curing.', 'Compliance with principal contractor & tender specifications', 'All projects'),
            ('Geographical Work Coverage', 'Coverage', 'Established operational presence in Mirzapur and Ayodhya, Uttar Pradesh, open to EPC packages across India.', 'Mirzapur (Completed), Ayodhya (Ongoing), regional UP expansion', 'Uttar Pradesh & India'),
        ]
        for idx, (title, cat, summary, specs, cov) in enumerate(caps, start=1):
            TechnicalCapability.objects.get_or_create(
                title=title,
                defaults={
                    'category': cat,
                    'summary': summary,
                    'specifications': specs,
                    'coverage_notes': cov,
                    'is_published': True,
                    'display_order': idx,
                },
            )

    def _seed_contract_models(self):
        models_data = [
            ('Pipeline Execution Subcontracting', 'Dedicated package execution for 600 mm, 800 mm, and distribution sewer/water pipelines under EPC contractors.', 'EPC water & sewerage contractors', True),
            ('Manhole Construction Contracts', 'Item-based execution of sewerage manholes and inspection chambers integrated with pipeline networks.', 'Sewerage & drainage work packages', True),
            ('Item-Rate Contracts', 'BOQ item-rate execution for civil, pipeline, manhole, and road reinstatement works.', 'Structured BOQ tenders & subcontracts', True),
            ('Labour-Only Contracts', 'Mobilization of skilled pipe-laying gangs, masons, and site labour where materials/machinery are client-supplied.', 'Principal-contractor material & plant packages', True),
            ('Material Supply Contracts', 'Scheduled bulk supply of GSB, 10/20/40 mm aggregates, sands, and stone dust.', 'Infrastructure sites & RMC/road contractors', True),
            ('Labour and Machinery Contracts', 'Combined workforce and mobilized machinery execution — configurable and published upon confirmation.', 'Turnkey trenching & laying packages', False),
            ('Complete Execution Packages', 'End-to-end civil, pipeline, manhole, and material package — published upon administrative confirmation.', 'Full-scope infrastructure packages', False),
        ]
        for idx, (title, desc, ideal, pub) in enumerate(models_data, start=1):
            ContractModel.objects.get_or_create(
                title=title,
                defaults={
                    'description': desc,
                    'ideal_for': ideal,
                    'is_published': pub,
                    'display_order': idx,
                },
            )

    def _seed_resources(self):
        resources = [
            ('JCB and Excavators', PlantEquipmentAndManpower.TYPE_MACHINERY, PlantEquipmentAndManpower.OWNERSHIP_PROJECT, PlantEquipmentAndManpower.AVAILABILITY_ON_MOBILIZATION, 'Mobilized via vetted hiring partners or provided by principal contractor as per package terms.'),
            ('Hydra and Lifting Equipment', PlantEquipmentAndManpower.TYPE_MACHINERY, PlantEquipmentAndManpower.OWNERSHIP_PROJECT, PlantEquipmentAndManpower.AVAILABILITY_ON_MOBILIZATION, 'Deployed for 600 mm and 800 mm pipe lowering and heavy precast chamber handling.'),
            ('Tractors and Trolleys', PlantEquipmentAndManpower.TYPE_MACHINERY, PlantEquipmentAndManpower.OWNERSHIP_HIRED, PlantEquipmentAndManpower.AVAILABILITY_ON_MOBILIZATION, 'Site haulage for aggregates, excavated spoil, and bedding sand.'),
            ('Dewatering Pumps', PlantEquipmentAndManpower.TYPE_MACHINERY, PlantEquipmentAndManpower.OWNERSHIP_PROJECT, PlantEquipmentAndManpower.AVAILABILITY_SUBJECT, 'Deployed for high-water-table deep sewer and manhole excavations.'),
            ('Compaction Equipment', PlantEquipmentAndManpower.TYPE_MACHINERY, PlantEquipmentAndManpower.OWNERSHIP_PROJECT, PlantEquipmentAndManpower.AVAILABILITY_ON_MOBILIZATION, 'Plate compactors and trench compaction support for layered backfill reinstatement.'),
            ('Construction Tools', PlantEquipmentAndManpower.TYPE_MACHINERY, PlantEquipmentAndManpower.OWNERSHIP_COMPANY, PlantEquipmentAndManpower.AVAILABILITY_VERIFIED, 'Surveying levels, safety barricades, PPE kits, masonry, and pipe-jointing site tools.'),
            ('Site Supervisors', PlantEquipmentAndManpower.TYPE_MANPOWER, PlantEquipmentAndManpower.OWNERSHIP_COMPANY, PlantEquipmentAndManpower.AVAILABILITY_VERIFIED, 'Dedicated field supervision for alignment, safety, and daily progress reporting.'),
            ('Skilled Masons', PlantEquipmentAndManpower.TYPE_MANPOWER, PlantEquipmentAndManpower.OWNERSHIP_PROJECT, PlantEquipmentAndManpower.AVAILABILITY_ON_MOBILIZATION, 'Experienced masons for brickwork manholes, RCC chambers, and benching works.'),
            ('Pipeline Installation Teams', PlantEquipmentAndManpower.TYPE_MANPOWER, PlantEquipmentAndManpower.OWNERSHIP_PROJECT, PlantEquipmentAndManpower.AVAILABILITY_VERIFIED, 'Trained gangs for 600 mm and 800 mm pipe lowering, centering, and gasket jointing.'),
            ('Labour Workforce', PlantEquipmentAndManpower.TYPE_MANPOWER, PlantEquipmentAndManpower.OWNERSHIP_PROJECT, PlantEquipmentAndManpower.AVAILABILITY_ON_MOBILIZATION, 'Scaled per work package schedule for trenching, bedding, and reinstatement works.'),
        ]
        for idx, (name, rtype, owner, avail, notes) in enumerate(resources, start=1):
            PlantEquipmentAndManpower.objects.get_or_create(
                name=name,
                defaults={
                    'resource_type': rtype,
                    'ownership_status': owner,
                    'availability_status': avail,
                    'notes': notes,
                    'is_published': True,
                    'display_order': idx,
                },
            )

    def _seed_certifications(self):
        gst_cert, gst_created = Certification.objects.get_or_create(
            title='GST Registration',
            defaults={
                'category': Certification.CAT_GST,
                'registration_number': '09FCSPA6422D1ZM',
                'issuing_authority': 'Goods & Services Tax Network (India) — Baraut Sector-1, Uttar Pradesh',
                'notes': 'Registration Type: Regular | Legal Name: ANUJ | Registered Date: 22 May 2023',
                'is_published': True,
                'display_order': 1,
            },
        )
        if not gst_created and not gst_cert.registration_number:
            gst_cert.registration_number = '09FCSPA6422D1ZM'
            gst_cert.issuing_authority = 'Goods & Services Tax Network (India) — Baraut Sector-1, Uttar Pradesh'
            gst_cert.notes = 'Registration Type: Regular | Legal Name: ANUJ | Registered Date: 22 May 2023'
            gst_cert.is_published = True
            gst_cert.save()

        udyam_cert, udyam_created = Certification.objects.get_or_create(
            title='Udyam/MSME Registration',
            defaults={
                'category': Certification.CAT_UDYAM,
                'registration_number': 'UDYAM-UP-09-0010541',
                'issuing_authority': 'Ministry of MSME, Government of India',
                'notes': 'Micro Enterprise (Classification Year: 2026-27, Certificate Date: 14 December 2026)',
                'is_published': True,
                'display_order': 2,
            },
        )
        if not udyam_created:
            updated_udyam = False
            if not udyam_cert.registration_number:
                udyam_cert.registration_number = 'UDYAM-UP-09-0010541'
                udyam_cert.issuing_authority = 'Ministry of MSME, Government of India'
                udyam_cert.is_published = True
                updated_udyam = True
            if not udyam_cert.notes or '13 December 2026' in udyam_cert.notes:
                udyam_cert.notes = 'Micro Enterprise (Classification Year: 2026-27, Certificate Date: 14 December 2026)'
                updated_udyam = True
            if updated_udyam:
                udyam_cert.save()

        certs = [
            ('PAN Card', Certification.CAT_PAN, 'Income Tax Department, India', 3),
            ('Proprietorship Firm Details', Certification.CAT_PROPRIETORSHIP, 'Proprietorship Registration Records', 4),
            ('Work Orders', Certification.CAT_WORK_ORDER, 'Principal Contractors / Clients', 5),
            ('Work Completion Certificates', Certification.CAT_COMPLETION, 'Project Contracting Clients / Departments', 6),
            ('Experience Certificates', Certification.CAT_EXPERIENCE, 'EPC & Infrastructure Clients', 7),
            ('Client References', Certification.CAT_CLIENT_REF, 'Principal Contracting Partners', 8),
            ('Financial Capability Documents', Certification.CAT_FINANCIAL, 'Chartered Accountant / Bank Records', 9),
            ('Vendor Registration Documents', Certification.CAT_VENDOR_REG, 'EPC Vendor Empanelment', 10),
        ]
        for title, cat, auth, order in certs:
            Certification.objects.get_or_create(
                title=title,
                defaults={
                    'category': cat,
                    'issuing_authority': auth,
                    'is_published': False,
                    'display_order': order,
                },
            )

    def _migrate_enquiry_statuses(self):
        BusinessEnquiry.objects.filter(status='in_review').update(status=BusinessEnquiry.STATUS_UNDER_REVIEW)
        BusinessEnquiry.objects.filter(status='quoted').update(status=BusinessEnquiry.STATUS_QUOTATION_SUBMITTED)

    def _maybe_create_env_superuser(self):
        username = os.environ.get('DJANGO_SUPERUSER_USERNAME', '').strip()
        password = os.environ.get('DJANGO_SUPERUSER_PASSWORD', '').strip()
        email = os.environ.get('DJANGO_SUPERUSER_EMAIL', 'admin@anujconstruction.local').strip()
        if not username or not password:
            return
        User = get_user_model()
        if not User.objects.filter(username=username).exists():
            User.objects.create_superuser(username=username, email=email, password=password)
            self.stdout.write(self.style.SUCCESS(f'Created superuser "{username}" from environment.'))
