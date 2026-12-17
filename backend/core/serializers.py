"""DRF serializers separating public read/submit contracts from admin management."""

import re
from rest_framework import serializers

from .models import (
    BusinessEnquiry,
    Certification,
    ClientReference,
    ConstructionMaterial,
    ContractModel,
    JobApplication,
    JobVacancy,
    PlantEquipmentAndManpower,
    Project,
    ProjectPhoto,
    ProjectUpdate,
    Service,
    SiteSettings,
    TechnicalCapability,
)


def _file_url(file_field):
    if file_field and hasattr(file_field, 'url'):
        return file_field.url
    return ''


class PublicSiteSettingsSerializer(serializers.ModelSerializer):
    hero_banner_url = serializers.SerializerMethodField()
    company_logo_url = serializers.SerializerMethodField()
    company_profile_pdf_url = serializers.SerializerMethodField()
    phone_number = serializers.SerializerMethodField()
    office_address = serializers.SerializerMethodField()
    gstin = serializers.SerializerMethodField()
    gst_trade_name = serializers.SerializerMethodField()
    gst_legal_name = serializers.SerializerMethodField()
    gst_registration_date = serializers.SerializerMethodField()
    gst_registration_type = serializers.SerializerMethodField()
    gst_constitution = serializers.SerializerMethodField()
    gst_state = serializers.SerializerMethodField()
    gst_jurisdiction = serializers.SerializerMethodField()
    gst_portal_url = serializers.SerializerMethodField()
    gst_verified_status_text = serializers.SerializerMethodField()
    gst_status_last_checked = serializers.SerializerMethodField()
    udyam_number = serializers.SerializerMethodField()
    udyam_enterprise_name = serializers.SerializerMethodField()
    udyam_classification = serializers.SerializerMethodField()
    udyam_classification_year = serializers.SerializerMethodField()
    udyam_classification_date = serializers.SerializerMethodField()
    udyam_registration_date = serializers.SerializerMethodField()
    udyam_commencement_date = serializers.SerializerMethodField()
    udyam_portal_url = serializers.SerializerMethodField()
    udyam_verified_status_text = serializers.SerializerMethodField()
    registered_nic_activities = serializers.SerializerMethodField()

    class Meta:
        model = SiteSettings
        fields = [
            'company_name',
            'legal_name',
            'constitution_of_business',
            'established_date_text',
            'commencement_date_text',
            'operating_state',
            'country',
            'registered_office_summary',
            'company_positioning',
            'tagline',
            'hero_headline',
            'hero_description',
            'hero_banner_url',
            'company_logo_url',
            'company_profile_pdf_url',
            'established_year',
            'completed_projects_label',
            'ongoing_projects_label',
            'pipeline_capability_label',
            'show_gst_publicly',
            'gstin',
            'gst_trade_name',
            'gst_legal_name',
            'gst_registration_date',
            'gst_registration_type',
            'gst_constitution',
            'gst_state',
            'gst_jurisdiction',
            'gst_portal_url',
            'gst_status_verified',
            'gst_verified_status_text',
            'gst_status_last_checked',
            'show_udyam_publicly',
            'udyam_number',
            'udyam_enterprise_name',
            'udyam_classification',
            'udyam_classification_year',
            'udyam_classification_date',
            'udyam_registration_date',
            'udyam_commencement_date',
            'udyam_portal_url',
            'udyam_status_verified',
            'udyam_verified_status_text',
            'registered_nic_activities',
            'show_phone_publicly',
            'phone_number',
            'whatsapp_number',
            'email',
            'show_full_address_publicly',
            'office_address',
            'google_maps_embed_url',
            'business_hours',
        ]

    def get_hero_banner_url(self, obj):
        return _file_url(obj.hero_banner) or '/images/hero-infrastructure.webp'

    def get_company_logo_url(self, obj):
        return _file_url(obj.company_logo)

    def get_company_profile_pdf_url(self, obj):
        return _file_url(obj.company_profile_pdf) or '/api/company-profile.pdf'

    def get_phone_number(self, obj):
        return obj.phone_number if obj.show_phone_publicly else ''

    def get_office_address(self, obj):
        return obj.office_address if obj.show_full_address_publicly else ''

    def get_gstin(self, obj):
        return obj.gstin if obj.show_gst_publicly else ''

    def get_gst_trade_name(self, obj):
        return obj.gst_trade_name if obj.show_gst_publicly else ''

    def get_gst_legal_name(self, obj):
        return obj.gst_legal_name if obj.show_gst_publicly else ''

    def get_gst_registration_date(self, obj):
        return obj.gst_registration_date if obj.show_gst_publicly else ''

    def get_gst_registration_type(self, obj):
        return obj.gst_registration_type if obj.show_gst_publicly else ''

    def get_gst_constitution(self, obj):
        return obj.gst_constitution if obj.show_gst_publicly else ''

    def get_gst_state(self, obj):
        return obj.gst_state if obj.show_gst_publicly else ''

    def get_gst_jurisdiction(self, obj):
        return obj.gst_jurisdiction if obj.show_gst_publicly else ''

    def get_gst_portal_url(self, obj):
        return obj.gst_portal_url if obj.show_gst_publicly else ''

    def get_gst_verified_status_text(self, obj):
        if obj.show_gst_publicly and obj.gst_status_verified:
            return obj.gst_verified_status_text
        return ''

    def get_gst_status_last_checked(self, obj):
        if obj.show_gst_publicly and obj.gst_status_verified:
            return obj.gst_status_last_checked
        return ''

    def get_udyam_number(self, obj):
        return obj.udyam_number if obj.show_udyam_publicly else ''

    def get_udyam_enterprise_name(self, obj):
        return obj.udyam_enterprise_name if obj.show_udyam_publicly else ''

    def get_udyam_classification(self, obj):
        return obj.udyam_classification if obj.show_udyam_publicly else ''

    def get_udyam_classification_year(self, obj):
        return obj.udyam_classification_year if obj.show_udyam_publicly else ''

    def get_udyam_classification_date(self, obj):
        return obj.udyam_classification_date if obj.show_udyam_publicly else ''

    def get_udyam_registration_date(self, obj):
        return obj.udyam_registration_date if obj.show_udyam_publicly else ''

    def get_udyam_commencement_date(self, obj):
        return obj.udyam_commencement_date if obj.show_udyam_publicly else ''

    def get_udyam_portal_url(self, obj):
        return obj.udyam_portal_url if obj.show_udyam_publicly else ''

    def get_udyam_verified_status_text(self, obj):
        if obj.show_udyam_publicly and obj.udyam_status_verified:
            return obj.udyam_verified_status_text
        return ''

    def get_registered_nic_activities(self, obj):
        if not obj.show_udyam_publicly:
            return []
        return obj.registered_nic_activities or []


class AdminSiteSettingsSerializer(serializers.ModelSerializer):
    hero_banner_url = serializers.SerializerMethodField()
    company_logo_url = serializers.SerializerMethodField()
    company_profile_pdf_url = serializers.SerializerMethodField()

    class Meta:
        model = SiteSettings
        fields = [
            'id',
            'company_name',
            'legal_name',
            'constitution_of_business',
            'established_date_text',
            'commencement_date_text',
            'operating_state',
            'country',
            'registered_office_summary',
            'company_positioning',
            'tagline',
            'hero_headline',
            'hero_description',
            'hero_banner',
            'hero_banner_url',
            'company_logo',
            'company_logo_url',
            'company_profile_pdf',
            'company_profile_pdf_url',
            'established_year',
            'completed_projects_label',
            'ongoing_projects_label',
            'pipeline_capability_label',
            'gstin',
            'gst_trade_name',
            'gst_legal_name',
            'gst_registration_date',
            'gst_registration_type',
            'gst_constitution',
            'gst_state',
            'gst_jurisdiction',
            'gst_portal_url',
            'gst_status_verified',
            'gst_verified_status_text',
            'gst_status_last_checked',
            'show_gst_publicly',
            'udyam_number',
            'udyam_enterprise_name',
            'udyam_classification',
            'udyam_classification_year',
            'udyam_classification_date',
            'udyam_registration_date',
            'udyam_commencement_date',
            'udyam_portal_url',
            'udyam_status_verified',
            'udyam_verified_status_text',
            'udyam_major_activity_internal',
            'udyam_nic_code_internal',
            'registered_nic_activities',
            'show_udyam_publicly',
            'phone_number',
            'show_phone_publicly',
            'whatsapp_number',
            'email',
            'office_address',
            'show_full_address_publicly',
            'google_maps_embed_url',
            'business_hours',
            'updated_at',
        ]

    def get_hero_banner_url(self, obj):
        return _file_url(obj.hero_banner) or '/images/hero-infrastructure.webp'

    def get_company_logo_url(self, obj):
        return _file_url(obj.company_logo)

    def get_company_profile_pdf_url(self, obj):
        return _file_url(obj.company_profile_pdf) or '/api/company-profile.pdf'


class PublicServiceSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()
    scope_of_work = serializers.SerializerMethodField()

    class Meta:
        model = Service
        fields = [
            'id',
            'title',
            'slug',
            'short_description',
            'full_description',
            'scope_of_work',
            'image_url',
            'is_published',
            'is_optional',
            'display_order',
        ]

    def get_image_url(self, obj):
        return _file_url(obj.image) or obj.default_image_path or '/images/service-sewer-pipeline.webp'

    def get_scope_of_work(self, obj):
        base = list(obj.scope_of_work or [])
        for cap in (obj.optional_capabilities or []):
            if isinstance(cap, dict) and cap.get('is_published') and cap.get('label'):
                base.append(cap['label'])
        return base


class ServiceSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = Service
        fields = [
            'id',
            'title',
            'slug',
            'short_description',
            'full_description',
            'scope_of_work',
            'optional_capabilities',
            'image',
            'image_url',
            'default_image_path',
            'is_published',
            'is_optional',
            'display_order',
        ]

    def get_image_url(self, obj):
        return _file_url(obj.image) or obj.default_image_path or '/images/service-sewer-pipeline.webp'


class ProjectPhotoSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()
    responsive_image_url = serializers.SerializerMethodField()
    project_title = serializers.CharField(source='project.title', read_only=True, default='')
    project_slug = serializers.CharField(source='project.slug', read_only=True, default='')
    category_display = serializers.CharField(source='get_category_display', read_only=True)

    class Meta:
        model = ProjectPhoto
        fields = [
            'id',
            'project',
            'project_title',
            'project_slug',
            'title',
            'category',
            'category_display',
            'image',
            'image_url',
            'responsive_image_url',
            'placeholder_path',
            'is_placeholder',
            'is_published',
            'is_safety_approved',
            'is_hero_slider',
            'display_order',
            'caption',
            'uploaded_at',
        ]

    def get_image_url(self, obj):
        return _file_url(obj.image) or obj.placeholder_path or '/site-photos/IMG_20231125_110509.webp'

    def get_responsive_image_url(self, obj):
        url = self.get_image_url(obj)
        bundled_stems = (
            'IMG20230608100457',
            'IMG20230611113330',
            'IMG_20231125_110509',
            'IMG_20250205_154337',
            'IMG_20261015_165311694',
        )
        for stem in bundled_stems:
            if f'{stem}.webp' in url:
                return f'/site-photos/{stem}-480w.webp'
        return url


class ProjectUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectUpdate
        fields = ['id', 'project', 'title', 'update_date_text', 'summary', 'created_at']


class PublicProjectSerializer(serializers.ModelSerializer):
    cover_image_url = serializers.SerializerMethodField()
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    photos = serializers.SerializerMethodField()
    updates = ProjectUpdateSerializer(many=True, read_only=True)
    completion_certificate_url = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = [
            'id',
            'title',
            'slug',
            'location',
            'status',
            'status_display',
            'category',
            'pipeline_diameters',
            'start_date_text',
            'completion_date_text',
            'client_name',
            'contract_type',
            'project_length',
            'executed_pipeline_length',
            'number_of_manholes',
            'manpower_deployed',
            'machinery_deployed',
            'work_order_reference',
            'project_scope',
            'manhole_works_summary',
            'completion_certificate_url',
            'description',
            'specifications',
            'cover_image_url',
            'is_featured',
            'display_order',
            'photos',
            'updates',
            'created_at',
            'updated_at',
        ]

    def get_photos(self, obj):
        approved = obj.photos.filter(is_published=True, is_safety_approved=True)
        return ProjectPhotoSerializer(approved, many=True).data

    def get_cover_image_url(self, obj):
        if obj.cover_image and hasattr(obj.cover_image, 'url'):
            return obj.cover_image.url
        first_approved = obj.photos.filter(is_published=True, is_safety_approved=True).first()
        if first_approved:
            return ProjectPhotoSerializer(first_approved).data['image_url']
        return obj.default_cover_path or ''

    def get_completion_certificate_url(self, obj):
        if obj.is_completion_cert_published and obj.completion_certificate:
            return f'/api/projects/{obj.slug}/certificate/'
        return ''


class ProjectSerializer(serializers.ModelSerializer):
    cover_image_url = serializers.SerializerMethodField()
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    photos = ProjectPhotoSerializer(many=True, read_only=True)
    updates = ProjectUpdateSerializer(many=True, read_only=True)
    has_completion_certificate = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = [
            'id',
            'title',
            'slug',
            'location',
            'status',
            'status_display',
            'category',
            'pipeline_diameters',
            'start_date_text',
            'completion_date_text',
            'client_name',
            'contract_type',
            'project_length',
            'executed_pipeline_length',
            'number_of_manholes',
            'manpower_deployed',
            'machinery_deployed',
            'work_order_reference',
            'project_scope',
            'manhole_works_summary',
            'completion_certificate',
            'has_completion_certificate',
            'is_completion_cert_published',
            'description',
            'specifications',
            'cover_image',
            'cover_image_url',
            'default_cover_path',
            'is_featured',
            'display_order',
            'photos',
            'updates',
            'created_at',
            'updated_at',
        ]

    def get_cover_image_url(self, obj):
        if obj.cover_image:
            return _file_url(obj.cover_image)
        first_photo = next(
            (p for p in obj.photos.all() if p.is_published and p.is_safety_approved),
            None,
        )
        if first_photo:
            return _file_url(first_photo.image) or first_photo.fallback_image_path
        return obj.default_cover_path or ''

    def get_has_completion_certificate(self, obj):
        return bool(obj.completion_certificate)


class ConstructionMaterialSerializer(serializers.ModelSerializer):
    class Meta:
        model = ConstructionMaterial
        fields = [
            'id',
            'name',
            'slug',
            'category',
            'description',
            'typical_applications',
            'grading_spec',
            'is_active',
            'display_order',
        ]


class TechnicalCapabilitySerializer(serializers.ModelSerializer):
    class Meta:
        model = TechnicalCapability
        fields = [
            'id',
            'title',
            'slug',
            'category',
            'summary',
            'specifications',
            'coverage_notes',
            'is_published',
            'display_order',
        ]


class ContractModelSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContractModel
        fields = [
            'id',
            'title',
            'slug',
            'description',
            'ideal_for',
            'is_published',
            'display_order',
        ]


class PlantEquipmentAndManpowerSerializer(serializers.ModelSerializer):
    resource_type_display = serializers.CharField(source='get_resource_type_display', read_only=True)
    ownership_status_display = serializers.CharField(source='get_ownership_status_display', read_only=True)
    availability_status_display = serializers.CharField(source='get_availability_status_display', read_only=True)

    class Meta:
        model = PlantEquipmentAndManpower
        fields = [
            'id',
            'name',
            'resource_type',
            'resource_type_display',
            'ownership_status',
            'ownership_status_display',
            'availability_status',
            'availability_status_display',
            'quantity_or_capacity',
            'notes',
            'is_published',
            'display_order',
        ]


class PublicCertificationSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    registration_number = serializers.SerializerMethodField()
    issuing_authority = serializers.SerializerMethodField()
    notes = serializers.SerializerMethodField()
    verification_status_note = serializers.SerializerMethodField()
    verified_on_text = serializers.SerializerMethodField()
    document_url = serializers.SerializerMethodField()

    class Meta:
        model = Certification
        fields = [
            'id',
            'title',
            'category',
            'category_display',
            'is_published',
            'registration_number',
            'issuing_authority',
            'verification_status_note',
            'verified_on_text',
            'notes',
            'document_url',
        ]

    def get_registration_number(self, obj):
        return obj.registration_number if obj.is_published else ''

    def get_issuing_authority(self, obj):
        return obj.issuing_authority if obj.is_published else ''

    def get_verification_status_note(self, obj):
        return obj.verification_status_note if obj.is_published else ''

    def get_verified_on_text(self, obj):
        return obj.verified_on_text if obj.is_published else ''

    def get_notes(self, obj):
        return obj.notes if obj.is_published else ''

    def get_document_url(self, obj):
        if obj.is_published and obj.document:
            return f'/api/certifications/{obj.id}/download/'
        return ''


class AdminCertificationSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    has_document = serializers.SerializerMethodField()

    class Meta:
        model = Certification
        fields = [
            'id',
            'title',
            'category',
            'category_display',
            'registration_number',
            'issuing_authority',
            'verification_status_note',
            'verified_on_text',
            'document',
            'has_document',
            'is_published',
            'notes',
            'display_order',
            'updated_at',
        ]

    def get_has_document(self, obj):
        return bool(obj.document)


class PublicClientReferenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = ClientReference
        fields = ['id', 'client_name', 'project_title', 'location', 'work_scope', 'reference_note']


class AdminClientReferenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = ClientReference
        fields = [
            'id',
            'client_name',
            'project_title',
            'location',
            'work_scope',
            'contact_person',
            'contact_info',
            'reference_note',
            'is_published',
            'display_order',
            'created_at',
        ]


class JobVacancySerializer(serializers.ModelSerializer):
    applications_count = serializers.IntegerField(source='applications.count', read_only=True)

    class Meta:
        model = JobVacancy
        fields = [
            'id',
            'title',
            'category',
            'location',
            'employment_type',
            'experience_required',
            'qualification',
            'description',
            'is_active',
            'created_at',
            'applications_count',
        ]


class PublicJobApplicationSerializer(serializers.ModelSerializer):
    class Meta:
        model = JobApplication
        fields = [
            'id',
            'vacancy',
            'full_name',
            'email',
            'mobile_number',
            'position',
            'qualification',
            'experience',
            'resume',
            'message',
        ]

    def validate_mobile_number(self, value):
        cleaned = re.sub(r'[\s\-\+\(\)]', '', value)
        if not cleaned.isdigit() or len(cleaned) < 10 or len(cleaned) > 15:
            raise serializers.ValidationError('Enter a valid 10 to 15 digit mobile number.')
        return value.strip()


class AdminJobApplicationSerializer(serializers.ModelSerializer):
    vacancy_title = serializers.CharField(source='vacancy.title', read_only=True, default='')
    resume_download_url = serializers.SerializerMethodField()

    class Meta:
        model = JobApplication
        fields = [
            'id',
            'vacancy',
            'vacancy_title',
            'full_name',
            'email',
            'mobile_number',
            'position',
            'qualification',
            'experience',
            'resume_download_url',
            'message',
            'status',
            'created_at',
        ]

    def get_resume_download_url(self, obj):
        return f'/api/admin/applications/{obj.id}/resume/' if obj.resume else ''


class PublicBusinessEnquirySerializer(serializers.ModelSerializer):
    # Hidden honeypot field to trap automated spam bots
    website = serializers.CharField(required=False, allow_blank=True, write_only=True)
    enquiry_type = serializers.ChoiceField(
        choices=BusinessEnquiry.ENQUIRY_TYPE_CHOICES,
        required=False,
        default=BusinessEnquiry.TYPE_TENDER,
    )
    required_service = serializers.CharField(
        required=False,
        allow_blank=True,
        default='Tender Invitation',
    )
    message = serializers.CharField(required=False, allow_blank=True, default='')

    class Meta:
        model = BusinessEnquiry
        fields = [
            'id',
            'enquiry_type',
            'full_name',
            'designation',
            'company_name',
            'email',
            'phone_number',
            'project_name',
            'project_location',
            'tender_reference',
            'required_service',
            'contract_model',
            'pipeline_diameter',
            'estimated_pipeline_length',
            'estimated_manholes',
            'expected_mobilization_date',
            'bid_submission_deadline',
            'estimated_quantity_scope',
            'message',
            'boq_document',
            'website',
            'created_at',
        ]
        read_only_fields = ['id', 'created_at']

    def validate_website(self, value):
        if value and value.strip():
            raise serializers.ValidationError('Spam submission detected.')
        return ''

    def validate_full_name(self, value):
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError('Please enter your full name.')
        return cleaned

    def validate_project_location(self, value):
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError('Please enter a valid project location.')
        return cleaned

    def validate_required_service(self, value):
        return (value or '').strip() or 'Tender Invitation'

    def validate_message(self, value):
        cleaned = (value or '').strip()
        if cleaned and len(cleaned) < 10:
            raise serializers.ValidationError(
                'Please provide at least 10 characters describing your project or tender requirements.'
            )
        return cleaned

    def validate_phone_number(self, value):
        cleaned = re.sub(r'[\s\-\+\(\)]', '', value)
        if not cleaned.isdigit() or len(cleaned) < 10 or len(cleaned) > 15:
            raise serializers.ValidationError('Enter a valid 10 to 15 digit phone number.')
        return value.strip()

    def create(self, validated_data):
        validated_data.pop('website', None)
        if not validated_data.get('enquiry_type'):
            validated_data['enquiry_type'] = BusinessEnquiry.TYPE_TENDER
        if not validated_data.get('required_service'):
            validated_data['required_service'] = 'Tender Invitation'
        if not validated_data.get('message'):
            validated_data['message'] = (
                f"Tender Invitation received from {validated_data['full_name']} "
                f"({validated_data['project_location']})."
            )
        return super().create(validated_data)


class AdminBusinessEnquirySerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    enquiry_type_display = serializers.CharField(source='get_enquiry_type_display', read_only=True)
    boq_download_url = serializers.SerializerMethodField()

    class Meta:
        model = BusinessEnquiry
        fields = [
            'id',
            'enquiry_type',
            'enquiry_type_display',
            'full_name',
            'designation',
            'company_name',
            'email',
            'phone_number',
            'project_name',
            'project_location',
            'tender_reference',
            'required_service',
            'contract_model',
            'pipeline_diameter',
            'estimated_pipeline_length',
            'estimated_manholes',
            'expected_mobilization_date',
            'bid_submission_deadline',
            'estimated_quantity_scope',
            'message',
            'boq_download_url',
            'status',
            'status_display',
            'admin_notes',
            'email_sent',
            'acknowledgement_sent',
            'email_delivery_mode',
            'email_error',
            'created_at',
        ]

    def get_boq_download_url(self, obj):
        return f'/api/admin/enquiries/{obj.id}/boq/' if obj.boq_document else ''
