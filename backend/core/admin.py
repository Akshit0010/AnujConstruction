"""Custom-branded Django Admin configuration for ANUJ CONSTRUCTION."""

import csv
from django.contrib import admin
from django.http import HttpResponse
from django.utils import timezone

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


@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    list_display = ('company_name', 'tagline', 'established_year', 'email', 'updated_at')

    def has_add_permission(self, request):
        return not SiteSettings.objects.exists()


class ProjectPhotoInline(admin.TabularInline):
    model = ProjectPhoto
    extra = 1


class ProjectUpdateInline(admin.TabularInline):
    model = ProjectUpdate
    extra = 1


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = (
        'title',
        'location',
        'status',
        'category',
        'pipeline_diameters',
        'client_name',
        'is_featured',
    )
    list_filter = ('status', 'category', 'is_featured')
    search_fields = ('title', 'location', 'description', 'client_name')
    prepopulated_fields = {'slug': ('title',)}
    inlines = [ProjectPhotoInline, ProjectUpdateInline]


@admin.register(ProjectPhoto)
class ProjectPhotoAdmin(admin.ModelAdmin):
    list_display = (
        'title',
        'project',
        'category',
        'is_published',
        'is_safety_approved',
        'is_hero_slider',
        'display_order',
        'uploaded_at',
    )
    list_filter = (
        'category',
        'is_published',
        'is_safety_approved',
        'is_hero_slider',
        'project',
    )
    ordering = ('display_order', '-uploaded_at')


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ('title', 'is_published', 'is_optional', 'display_order')
    list_filter = ('is_published', 'is_optional')
    prepopulated_fields = {'slug': ('title',)}


@admin.register(ConstructionMaterial)
class ConstructionMaterialAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'is_active', 'display_order')
    list_filter = ('category', 'is_active')
    prepopulated_fields = {'slug': ('name',)}


@admin.register(TechnicalCapability)
class TechnicalCapabilityAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'is_published', 'display_order')
    list_filter = ('category', 'is_published')
    prepopulated_fields = {'slug': ('title',)}


@admin.register(ContractModel)
class ContractModelAdmin(admin.ModelAdmin):
    list_display = ('title', 'is_published', 'display_order')
    list_filter = ('is_published',)
    prepopulated_fields = {'slug': ('title',)}


@admin.register(PlantEquipmentAndManpower)
class PlantEquipmentAndManpowerAdmin(admin.ModelAdmin):
    list_display = (
        'name',
        'resource_type',
        'ownership_status',
        'availability_status',
        'is_published',
    )
    list_filter = ('resource_type', 'ownership_status', 'availability_status', 'is_published')


@admin.register(Certification)
class CertificationAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'is_published', 'issuing_authority', 'updated_at')
    list_filter = ('category', 'is_published')


@admin.register(ClientReference)
class ClientReferenceAdmin(admin.ModelAdmin):
    list_display = ('client_name', 'project_title', 'location', 'is_published', 'created_at')
    list_filter = ('is_published',)


@admin.register(JobVacancy)
class JobVacancyAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'location', 'is_active', 'created_at')
    list_filter = ('category', 'is_active')


@admin.register(JobApplication)
class JobApplicationAdmin(admin.ModelAdmin):
    list_display = ('full_name', 'position', 'mobile_number', 'email', 'status', 'created_at')
    list_filter = ('status', 'position')
    search_fields = ('full_name', 'email', 'mobile_number', 'position')


@admin.action(description='Export selected enquiries to CSV')
def export_enquiries_csv(modeladmin, request, queryset):
    response = HttpResponse(content_type='text/csv')
    ts = timezone.now().strftime('%Y%m%d_%H%M')
    response['Content-Disposition'] = f'attachment; filename="enquiries_{ts}.csv"'
    writer = csv.writer(response)
    writer.writerow([
        'ID', 'Type', 'Full Name', 'Company', 'Email', 'Phone',
        'Project', 'Location', 'Tender Ref', 'Service', 'Contract Model',
        'Diameter', 'Scope', 'Status', 'Message', 'Created At',
    ])
    for obj in queryset:
        writer.writerow([
            obj.id, obj.get_enquiry_type_display(), obj.full_name, obj.company_name,
            obj.email, obj.phone_number, obj.project_name, obj.project_location,
            obj.tender_reference, obj.required_service, obj.contract_model,
            obj.pipeline_diameter, obj.estimated_quantity_scope,
            obj.get_status_display(), obj.message, obj.created_at.isoformat(),
        ])
    return response


@admin.register(BusinessEnquiry)
class BusinessEnquiryAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'enquiry_type',
        'full_name',
        'company_name',
        'required_service',
        'project_location',
        'status',
        'email_sent',
        'created_at',
    )
    list_filter = ('enquiry_type', 'status', 'email_sent', 'required_service')
    readonly_fields = (
        'email_sent',
        'acknowledgement_sent',
        'email_delivery_mode',
        'email_error',
        'created_at',
    )
    search_fields = (
        'full_name',
        'company_name',
        'email',
        'phone_number',
        'project_location',
        'tender_reference',
    )
    actions = [export_enquiries_csv]
