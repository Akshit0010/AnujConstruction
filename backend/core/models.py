"""Database models for ANUJ CONSTRUCTION B2B infrastructure contracting platform."""

from django.conf import settings
from django.core.files.storage import FileSystemStorage
from django.db import models
from django.utils.text import slugify

from .validators import (
    validate_boq_document,
    validate_credential_document,
    validate_image_file,
    validate_pdf_file,
    validate_resume_file,
)

private_storage = FileSystemStorage(location=settings.PRIVATE_MEDIA_ROOT)


class SiteSettings(models.Model):
    """Singleton-style corporate settings editable from the Admin panel."""

    company_name = models.CharField(max_length=120, default='ANUJ CONSTRUCTION')
    company_positioning = models.CharField(
        max_length=180,
        default='Infrastructure Execution & Subcontracting Partner',
    )
    tagline = models.CharField(
        max_length=200,
        default='Building Infrastructure. Engineering Progress.',
    )
    hero_headline = models.CharField(
        max_length=200,
        default='Your Trusted Partner in Infrastructure Execution',
    )
    hero_description = models.TextField(
        default=(
            'Specializing in Sewerage Networks, Water Supply Pipelines, Manhole '
            'Construction and Underground Infrastructure Execution.'
        )
    )
    hero_banner = models.ImageField(
        upload_to='banners/',
        blank=True,
        null=True,
        validators=[validate_image_file],
    )
    company_logo = models.ImageField(
        upload_to='logos/',
        blank=True,
        null=True,
        validators=[validate_image_file],
    )
    company_profile_pdf = models.FileField(
        upload_to='profile_pdfs/',
        blank=True,
        null=True,
        validators=[validate_pdf_file],
    )

    # Verified company statistics (editable from Admin)
    established_year = models.CharField(max_length=40, default='2023')
    completed_projects_label = models.CharField(max_length=80, default='1 Completed Project')
    ongoing_projects_label = models.CharField(max_length=80, default='1 Ongoing Project')
    pipeline_capability_label = models.CharField(
        max_length=120,
        default='600 mm and 800 mm Pipeline Execution',
    )

    # Corporate identity & registered office
    legal_name = models.CharField(max_length=120, default='ANUJ')
    constitution_of_business = models.CharField(max_length=80, default='Proprietorship')
    established_date_text = models.CharField(max_length=80, default='22 May 2023')
    commencement_date_text = models.CharField(max_length=80, default='22 May 2023')
    operating_state = models.CharField(max_length=80, default='Uttar Pradesh')
    country = models.CharField(max_length=60, default='India')
    registered_office_summary = models.CharField(
        max_length=180,
        default='Baraut, Baghpat, Uttar Pradesh – 250611',
    )

    # GST Registration Details
    gstin = models.CharField(max_length=32, blank=True, default='09FCSPA6422D1ZM')
    gst_trade_name = models.CharField(max_length=160, blank=True, default='ANUJ CONSTRUCTION')
    gst_legal_name = models.CharField(max_length=160, blank=True, default='ANUJ')
    gst_registration_date = models.CharField(max_length=80, blank=True, default='22 May 2023')
    gst_registration_type = models.CharField(max_length=60, blank=True, default='Regular')
    gst_constitution = models.CharField(max_length=80, blank=True, default='Proprietorship')
    gst_state = models.CharField(max_length=80, blank=True, default='Uttar Pradesh')
    gst_jurisdiction = models.CharField(max_length=120, blank=True, default='Baraut Sector-1')
    gst_portal_url = models.URLField(
        max_length=300,
        blank=True,
        default='https://www.gst.gov.in/',
    )
    gst_status_verified = models.BooleanField(
        default=False,
        help_text='Enable only after independently confirming current registration status on gst.gov.in.',
    )
    gst_verified_status_text = models.CharField(max_length=120, blank=True, default='')
    gst_status_last_checked = models.CharField(max_length=80, blank=True, default='')
    show_gst_publicly = models.BooleanField(default=True)

    # MSME / Udyam Registration Details
    udyam_number = models.CharField(max_length=40, blank=True, default='UDYAM-UP-09-0010541')
    udyam_enterprise_name = models.CharField(max_length=160, blank=True, default='ANUJ CONSTRUCTION')
    udyam_classification = models.CharField(max_length=80, blank=True, default='Micro Enterprise')
    udyam_classification_year = models.CharField(max_length=40, blank=True, default='2026-27')
    udyam_classification_date = models.CharField(max_length=80, blank=True, default='14 December 2026')
    udyam_registration_date = models.CharField(max_length=80, blank=True, default='23 May 2023')
    udyam_commencement_date = models.CharField(max_length=80, blank=True, default='22 May 2023')
    registered_nic_activities = models.JSONField(
        default=list,
        blank=True,
        help_text='List of {"code": str, "activity": str} officially listed on Udyam Registration Certificate.',
    )
    udyam_portal_url = models.URLField(
        max_length=300,
        blank=True,
        default='https://udyamregistration.gov.in/',
    )
    udyam_status_verified = models.BooleanField(
        default=False,
        help_text='Enable only after independently confirming status on udyamregistration.gov.in.',
    )
    udyam_verified_status_text = models.CharField(max_length=120, blank=True, default='')
    udyam_major_activity_internal = models.CharField(
        max_length=80,
        blank=True,
        default='Trading',
        help_text='Internal administrative record only; not displayed publicly as a pipeline category.',
    )
    udyam_nic_code_internal = models.CharField(
        max_length=40,
        blank=True,
        default='41001',
        help_text='Internal administrative record only; not displayed publicly as a pipeline category.',
    )
    show_udyam_publicly = models.BooleanField(default=True)

    # Contact configuration & public visibility controls
    phone_number = models.CharField(max_length=40, blank=True, default='')
    show_phone_publicly = models.BooleanField(default=False)
    whatsapp_number = models.CharField(max_length=40, blank=True, default='')
    email = models.EmailField(blank=True, default='anujconstruction0@gmail.com')
    office_address = models.TextField(blank=True, default='')
    show_full_address_publicly = models.BooleanField(default=False)
    google_maps_embed_url = models.URLField(max_length=600, blank=True, default='')
    business_hours = models.CharField(max_length=120, blank=True, default='')

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Company Site Settings'
        verbose_name_plural = 'Company Site Settings'

    def __str__(self):
        return self.company_name

    @classmethod
    def get_solo(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj


class Service(models.Model):
    """Infrastructure and construction service offerings."""

    title = models.CharField(max_length=160)
    slug = models.SlugField(max_length=180, unique=True, blank=True)
    short_description = models.TextField()
    full_description = models.TextField()
    scope_of_work = models.JSONField(default=list, blank=True)
    optional_capabilities = models.JSONField(
        default=list,
        blank=True,
        help_text='List of {"label": str, "is_published": bool}; unconfirmed capabilities stay unpublished until approved.',
    )
    image = models.ImageField(
        upload_to='services/',
        blank=True,
        null=True,
        validators=[validate_image_file],
    )
    default_image_path = models.CharField(max_length=255, blank=True, default='')
    is_published = models.BooleanField(default=True)
    is_optional = models.BooleanField(
        default=False,
        help_text='Optional services remain unpublished until confirmed by administrator.',
    )
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['display_order', 'id']

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title


class Project(models.Model):
    """Infrastructure construction case studies and project records."""

    STATUS_COMPLETED = 'completed'
    STATUS_ONGOING = 'ongoing'
    STATUS_CHOICES = [
        (STATUS_COMPLETED, 'Completed'),
        (STATUS_ONGOING, 'Ongoing'),
    ]

    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    location = models.CharField(max_length=200)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_ONGOING)
    category = models.CharField(max_length=120)
    pipeline_diameters = models.CharField(max_length=120, blank=True, default='')
    start_date_text = models.CharField(max_length=80, blank=True, default='')
    completion_date_text = models.CharField(max_length=80, blank=True, default='')
    client_name = models.CharField(max_length=200, blank=True, default='')
    contract_type = models.CharField(max_length=120, blank=True, default='')
    project_length = models.CharField(max_length=120, blank=True, default='')
    executed_pipeline_length = models.CharField(max_length=120, blank=True, default='')
    number_of_manholes = models.CharField(max_length=80, blank=True, default='')
    manpower_deployed = models.CharField(max_length=200, blank=True, default='')
    machinery_deployed = models.TextField(blank=True, default='')
    work_order_reference = models.CharField(max_length=160, blank=True, default='')
    project_scope = models.TextField(blank=True, default='')
    manhole_works_summary = models.TextField(
        blank=True,
        default='',
        help_text='Editable description of manhole construction activities on this project.',
    )
    completion_certificate = models.FileField(
        storage=private_storage,
        upload_to='project_certs/',
        blank=True,
        null=True,
        validators=[validate_credential_document],
    )
    is_completion_cert_published = models.BooleanField(default=False)
    description = models.TextField()
    specifications = models.JSONField(default=list, blank=True)
    cover_image = models.ImageField(
        upload_to='projects/',
        blank=True,
        null=True,
        validators=[validate_image_file],
    )
    default_cover_path = models.CharField(max_length=255, blank=True, default='')
    is_featured = models.BooleanField(default=True)
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['display_order', '-created_at']

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.title} ({self.get_status_display()})'


class ProjectUpdate(models.Model):
    """Chronological progress updates for a project."""

    project = models.ForeignKey(Project, related_name='updates', on_delete=models.CASCADE)
    title = models.CharField(max_length=180)
    update_date_text = models.CharField(max_length=80, blank=True, default='')
    summary = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.project.title} - {self.title}'


class ProjectPhoto(models.Model):
    """Authentic construction site photographs with admin safety & publication controls."""

    CAT_SEWER = 'sewer_pipeline'
    CAT_WATER = 'water_pipeline'
    CAT_MANHOLE = 'manhole'
    CAT_WORKFORCE = 'workforce'
    CAT_SITE_EXEC = 'site_execution'
    CAT_MACHINERY = 'machinery'
    # Legacy category values preserved for existing rows
    CAT_SITE = 'site'
    CAT_PIPELINE = 'pipeline'
    CATEGORY_CHOICES = [
        (CAT_SEWER, 'Sewer Pipeline'),
        (CAT_WATER, 'Water Pipeline'),
        (CAT_MANHOLE, 'Manhole Construction'),
        (CAT_WORKFORCE, 'Workforce'),
        (CAT_SITE_EXEC, 'Site Execution'),
        (CAT_MACHINERY, 'Machinery'),
        (CAT_SITE, 'Site Execution (Legacy)'),
        (CAT_PIPELINE, 'Pipeline Installation (Legacy)'),
    ]

    project = models.ForeignKey(
        Project,
        related_name='photos',
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
    )
    title = models.CharField(max_length=160)
    category = models.CharField(max_length=30, choices=CATEGORY_CHOICES, default=CAT_SITE_EXEC)
    image = models.ImageField(
        upload_to='gallery/',
        blank=True,
        null=True,
        validators=[validate_image_file],
    )
    placeholder_path = models.CharField(max_length=255, blank=True, default='')
    is_placeholder = models.BooleanField(
        default=False,
        help_text='Marks legacy development placeholders (kept unpublished).',
    )
    is_published = models.BooleanField(
        default=False,
        help_text='Requires administrator publication approval before appearing publicly.',
    )
    is_safety_approved = models.BooleanField(
        default=False,
        help_text='Requires safety approval before appearing publicly.',
    )
    is_hero_slider = models.BooleanField(
        default=False,
        help_text='Display this photograph in the Homepage Hero Slider.',
    )
    display_order = models.PositiveIntegerField(default=0)
    caption = models.TextField(blank=True, default='')
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['display_order', '-uploaded_at', 'id']

    def __str__(self):
        return self.title


class ConstructionMaterial(models.Model):
    """Aggregates, sand, and civil construction materials supplied."""

    name = models.CharField(max_length=160)
    slug = models.SlugField(max_length=180, unique=True, blank=True)
    category = models.CharField(max_length=100)
    description = models.TextField()
    typical_applications = models.TextField(blank=True, default='')
    grading_spec = models.CharField(max_length=160, blank=True, default='')
    is_active = models.BooleanField(default=True)
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['display_order', 'id']

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class TechnicalCapability(models.Model):
    """Admin-managed technical capability blocks for EPC evaluation."""

    title = models.CharField(max_length=160)
    slug = models.SlugField(max_length=180, unique=True, blank=True)
    category = models.CharField(max_length=100, default='Field Execution')
    summary = models.TextField()
    specifications = models.TextField(blank=True, default='')
    coverage_notes = models.TextField(blank=True, default='')
    is_published = models.BooleanField(default=True)
    display_order = models.PositiveIntegerField(default=0)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['display_order', 'id']
        verbose_name_plural = 'Technical Capabilities'

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title


class ContractModel(models.Model):
    """Configurable contracting models offered to EPC partners."""

    title = models.CharField(max_length=160)
    slug = models.SlugField(max_length=180, unique=True, blank=True)
    description = models.TextField()
    ideal_for = models.CharField(max_length=220, blank=True, default='')
    is_published = models.BooleanField(
        default=False,
        help_text='Publish only contracting models currently offered by the firm.',
    )
    display_order = models.PositiveIntegerField(default=0)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['display_order', 'id']

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.title} ({"Published" if self.is_published else "Unpublished"})'


class PlantEquipmentAndManpower(models.Model):
    """Admin-managed machinery and manpower resource capabilities."""

    TYPE_MACHINERY = 'machinery'
    TYPE_MANPOWER = 'manpower'
    RESOURCE_TYPES = [
        (TYPE_MACHINERY, 'Plant & Machinery'),
        (TYPE_MANPOWER, 'Manpower & Supervision'),
    ]

    OWNERSHIP_COMPANY = 'company_owned'
    OWNERSHIP_HIRED = 'hired'
    OWNERSHIP_PRINCIPAL = 'principal_contractor'
    OWNERSHIP_PROJECT = 'project_mobilized'
    OWNERSHIP_CHOICES = [
        (OWNERSHIP_COMPANY, 'Company-Owned'),
        (OWNERSHIP_HIRED, 'Hired / Leased'),
        (OWNERSHIP_PRINCIPAL, 'Provided by Principal Contractor'),
        (OWNERSHIP_PROJECT, 'Hired / Project-Mobilized'),
    ]

    AVAILABILITY_VERIFIED = 'verified'
    AVAILABILITY_ON_MOBILIZATION = 'on_mobilization'
    AVAILABILITY_SUBJECT = 'subject_to_requirement'
    AVAILABILITY_CHOICES = [
        (AVAILABILITY_VERIFIED, 'Verified Available'),
        (AVAILABILITY_ON_MOBILIZATION, 'Mobilized on Work Order'),
        (AVAILABILITY_SUBJECT, 'Subject to Project Requirement'),
    ]

    name = models.CharField(max_length=160)
    resource_type = models.CharField(max_length=20, choices=RESOURCE_TYPES, default=TYPE_MACHINERY)
    ownership_status = models.CharField(
        max_length=30,
        choices=OWNERSHIP_CHOICES,
        default=OWNERSHIP_PROJECT,
    )
    availability_status = models.CharField(
        max_length=30,
        choices=AVAILABILITY_CHOICES,
        default=AVAILABILITY_ON_MOBILIZATION,
    )
    quantity_or_capacity = models.CharField(max_length=120, blank=True, default='')
    notes = models.TextField(blank=True, default='')
    is_published = models.BooleanField(default=True)
    display_order = models.PositiveIntegerField(default=0)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['resource_type', 'display_order', 'id']
        verbose_name = 'Plant, Machinery & Manpower'
        verbose_name_plural = 'Plant, Machinery & Manpower'

    def __str__(self):
        return f'{self.name} ({self.get_ownership_status_display()})'


class Certification(models.Model):
    """Vendor qualification & statutory credentials; unpublished until admin approves."""

    CAT_GST = 'gst'
    CAT_UDYAM = 'udyam'
    CAT_PAN = 'pan'
    CAT_PROPRIETORSHIP = 'proprietorship'
    CAT_WORK_ORDER = 'work_order'
    CAT_COMPLETION = 'completion_cert'
    CAT_EXPERIENCE = 'experience_cert'
    CAT_CLIENT_REF = 'client_ref'
    CAT_FINANCIAL = 'financial_doc'
    CAT_VENDOR_REG = 'vendor_reg'
    CAT_COMPANY = 'company_reg'
    CAT_OTHER = 'other'
    CATEGORY_CHOICES = [
        (CAT_GST, 'GST Registration'),
        (CAT_UDYAM, 'Udyam/MSME Registration'),
        (CAT_PAN, 'PAN'),
        (CAT_PROPRIETORSHIP, 'Proprietorship Details'),
        (CAT_WORK_ORDER, 'Work Orders'),
        (CAT_COMPLETION, 'Work Completion Certificates'),
        (CAT_EXPERIENCE, 'Experience Certificates'),
        (CAT_CLIENT_REF, 'Client References'),
        (CAT_FINANCIAL, 'Financial Capability Documents'),
        (CAT_VENDOR_REG, 'Vendor Registration Documents'),
        (CAT_COMPANY, 'Company Registration Documents'),
        (CAT_OTHER, 'Other Business Credentials'),
    ]

    title = models.CharField(max_length=160)
    category = models.CharField(max_length=30, choices=CATEGORY_CHOICES, default=CAT_OTHER)
    registration_number = models.CharField(max_length=120, blank=True, default='')
    issuing_authority = models.CharField(max_length=160, blank=True, default='')
    document = models.FileField(
        storage=private_storage,
        upload_to='certifications/',
        blank=True,
        null=True,
        validators=[validate_credential_document],
    )
    is_published = models.BooleanField(
        default=False,
        help_text='Keep unpublished until verified numbers/documents are approved.',
    )
    verification_status_note = models.CharField(
        max_length=180,
        blank=True,
        default='',
        help_text='Admin record of portal verification check (e.g., checked date).',
    )
    verified_on_text = models.CharField(max_length=80, blank=True, default='')
    notes = models.TextField(blank=True, default='')
    display_order = models.PositiveIntegerField(default=0)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['display_order', 'id']

    def __str__(self):
        return f'{self.title} ({"Published" if self.is_published else "Unpublished"})'


class ClientReference(models.Model):
    """Admin-managed client & principal contractor references."""

    client_name = models.CharField(max_length=180)
    project_title = models.CharField(max_length=200)
    location = models.CharField(max_length=180, blank=True, default='')
    work_scope = models.TextField(blank=True, default='')
    contact_person = models.CharField(max_length=150, blank=True, default='')
    contact_info = models.CharField(max_length=180, blank=True, default='')
    reference_note = models.TextField(blank=True, default='')
    is_published = models.BooleanField(default=False)
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['display_order', '-created_at']

    def __str__(self):
        return f'{self.client_name} - {self.project_title}'


class JobVacancy(models.Model):
    """Admin-managed active job vacancies."""

    CATEGORY_CHOICES = [
        ('Site Supervisor', 'Site Supervisor'),
        ('Civil Engineer', 'Civil Engineer'),
        ('Computer Operator', 'Computer Operator'),
        ('Accountant', 'Accountant'),
        ('Site Staff', 'Site Staff'),
        ('Internships', 'Internships'),
    ]

    title = models.CharField(max_length=160)
    category = models.CharField(max_length=60, choices=CATEGORY_CHOICES)
    location = models.CharField(max_length=160, default='Uttar Pradesh, India')
    employment_type = models.CharField(max_length=60, default='Full-Time')
    experience_required = models.CharField(max_length=100, blank=True, default='')
    qualification = models.CharField(max_length=160, blank=True, default='')
    description = models.TextField()
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name_plural = 'Job Vacancies'

    def __str__(self):
        return f'{self.title} ({self.category})'


class JobApplication(models.Model):
    """Candidate applications with privately stored resume files."""

    STATUS_NEW = 'new'
    STATUS_REVIEWED = 'reviewed'
    STATUS_SHORTLISTED = 'shortlisted'
    STATUS_REJECTED = 'rejected'
    STATUS_CHOICES = [
        (STATUS_NEW, 'New'),
        (STATUS_REVIEWED, 'Reviewed'),
        (STATUS_SHORTLISTED, 'Shortlisted'),
        (STATUS_REJECTED, 'Rejected'),
    ]

    vacancy = models.ForeignKey(
        JobVacancy,
        null=True,
        blank=True,
        related_name='applications',
        on_delete=models.SET_NULL,
    )
    full_name = models.CharField(max_length=150)
    email = models.EmailField()
    mobile_number = models.CharField(max_length=25)
    position = models.CharField(max_length=160)
    qualification = models.CharField(max_length=160)
    experience = models.CharField(max_length=120)
    resume = models.FileField(
        storage=private_storage,
        upload_to='resumes/',
        validators=[validate_resume_file],
    )
    message = models.TextField(blank=True, default='')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_NEW)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.full_name} - {self.position}'


class BusinessEnquiry(models.Model):
    """B2B tender invitations, work package enquiries, and material quotation leads."""

    STATUS_NEW = 'new'
    STATUS_UNDER_REVIEW = 'under_review'
    STATUS_CONTACTED = 'contacted'
    STATUS_QUOTATION_SUBMITTED = 'quotation_submitted'
    STATUS_NEGOTIATION = 'negotiation'
    STATUS_WORK_AWARDED = 'work_awarded'
    STATUS_CLOSED = 'closed'
    STATUS_CHOICES = [
        (STATUS_NEW, 'New'),
        (STATUS_UNDER_REVIEW, 'Under Review'),
        (STATUS_CONTACTED, 'Contacted'),
        (STATUS_QUOTATION_SUBMITTED, 'Quotation Submitted'),
        (STATUS_NEGOTIATION, 'Negotiation'),
        (STATUS_WORK_AWARDED, 'Work Awarded'),
        (STATUS_CLOSED, 'Closed'),
    ]

    TYPE_QUOTE = 'quote'
    TYPE_TENDER = 'tender'
    TYPE_PARTNERSHIP = 'partnership'
    TYPE_VENDOR_CREDENTIALS = 'vendor_credentials'
    ENQUIRY_TYPE_CHOICES = [
        (TYPE_QUOTE, 'Quotation Request'),
        (TYPE_TENDER, 'Tender / Work Package Invitation'),
        (TYPE_PARTNERSHIP, 'Business Partnership'),
        (TYPE_VENDOR_CREDENTIALS, 'Vendor Credentials Request'),
    ]

    enquiry_type = models.CharField(
        max_length=30,
        choices=ENQUIRY_TYPE_CHOICES,
        default=TYPE_QUOTE,
    )
    full_name = models.CharField(max_length=150)
    designation = models.CharField(max_length=120, blank=True, default='')
    company_name = models.CharField(max_length=180, blank=True, default='')
    email = models.EmailField()
    phone_number = models.CharField(max_length=30)
    project_name = models.CharField(max_length=200, blank=True, default='')
    project_location = models.CharField(max_length=200)
    tender_reference = models.CharField(max_length=160, blank=True, default='')
    required_service = models.CharField(max_length=180)
    contract_model = models.CharField(max_length=140, blank=True, default='')
    pipeline_diameter = models.CharField(max_length=120, blank=True, default='')
    estimated_pipeline_length = models.CharField(max_length=120, blank=True, default='')
    estimated_manholes = models.CharField(max_length=120, blank=True, default='')
    expected_mobilization_date = models.CharField(max_length=80, blank=True, default='')
    bid_submission_deadline = models.CharField(max_length=80, blank=True, default='')
    estimated_quantity_scope = models.CharField(max_length=220, blank=True, default='')
    message = models.TextField()
    boq_document = models.FileField(
        storage=private_storage,
        upload_to='boq_documents/',
        blank=True,
        null=True,
        validators=[validate_boq_document],
    )
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default=STATUS_NEW)
    admin_notes = models.TextField(blank=True, default='')
    email_sent = models.BooleanField(default=False)
    acknowledgement_sent = models.BooleanField(default=False)
    email_delivery_mode = models.CharField(max_length=20, blank=True, default='')
    email_error = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name_plural = 'Business Enquiries'

    def __str__(self):
        return f'{self.full_name} ({self.required_service})'
