"""URL routing for core API endpoints."""

from django.urls import include, path
from rest_framework.routers import DefaultRouter

from . import views

admin_router = DefaultRouter()
admin_router.register(r'projects', views.AdminProjectViewSet, basename='admin-projects')
admin_router.register(r'project-updates', views.AdminProjectUpdateViewSet, basename='admin-project-updates')
admin_router.register(r'gallery', views.AdminProjectPhotoViewSet, basename='admin-gallery')
admin_router.register(r'services', views.AdminServiceViewSet, basename='admin-services')
admin_router.register(r'materials', views.AdminMaterialViewSet, basename='admin-materials')
admin_router.register(r'capabilities', views.AdminTechnicalCapabilityViewSet, basename='admin-capabilities')
admin_router.register(r'contract-models', views.AdminContractModelViewSet, basename='admin-contract-models')
admin_router.register(r'resources', views.AdminResourceViewSet, basename='admin-resources')
admin_router.register(r'client-references', views.AdminClientReferenceViewSet, basename='admin-client-references')
admin_router.register(r'certifications', views.AdminCertificationViewSet, basename='admin-certifications')
admin_router.register(r'vacancies', views.AdminJobVacancyViewSet, basename='admin-vacancies')
admin_router.register(r'applications', views.AdminJobApplicationViewSet, basename='admin-applications')
admin_router.register(r'enquiries', views.AdminBusinessEnquiryViewSet, basename='admin-enquiries')

urlpatterns = [
    path('health/', views.health_check, name='health-check'),
    path('csrf/', views.csrf_token_view, name='csrf-token'),
    path('settings/', views.public_site_settings, name='public-settings'),
    path('company-profile.pdf', views.public_company_profile_pdf, name='company-profile-pdf'),
    path('services/', views.PublicServiceListView.as_view(), name='public-services'),
    path('services/<slug:slug>/', views.PublicServiceDetailView.as_view(), name='public-service-detail'),
    path('projects/', views.PublicProjectListView.as_view(), name='public-projects'),
    path('projects/<slug:slug>/', views.PublicProjectDetailView.as_view(), name='public-project-detail'),
    path('projects/<slug:slug>/certificate/', views.public_project_certificate_download, name='public-project-cert'),
    path('gallery/', views.PublicGalleryListView.as_view(), name='public-gallery'),
    path('materials/', views.PublicMaterialListView.as_view(), name='public-materials'),
    path('capabilities/', views.PublicTechnicalCapabilityListView.as_view(), name='public-capabilities'),
    path('contract-models/', views.PublicContractModelListView.as_view(), name='public-contract-models'),
    path('resources/', views.PublicResourceListView.as_view(), name='public-resources'),
    path('client-references/', views.PublicClientReferenceListView.as_view(), name='public-client-references'),
    path('certifications/', views.PublicCertificationListView.as_view(), name='public-certifications'),
    path('certifications/<int:pk>/download/', views.public_certification_download, name='public-cert-download'),
    path('vacancies/', views.PublicJobVacancyListView.as_view(), name='public-vacancies'),
    path('applications/', views.PublicJobApplicationCreateView.as_view(), name='public-application-create'),
    path('enquiries/', views.PublicBusinessEnquiryCreateView.as_view(), name='public-enquiry-create'),

    # Admin Auth & Dashboard endpoints
    path('auth/login/', views.admin_login_view, name='admin-login'),
    path('auth/logout/', views.admin_logout_view, name='admin-logout'),
    path('auth/me/', views.admin_me_view, name='admin-me'),
    path('admin/stats/', views.admin_dashboard_stats, name='admin-stats'),
    path('admin/settings/', views.AdminSiteSettingsView.as_view(), name='admin-settings'),
    path('admin/enquiries/export-csv/', views.admin_export_enquiries_csv, name='admin-enquiries-csv'),
    path('admin/enquiries/test-smtp/', views.admin_test_smtp, name='admin-test-smtp'),
    path('admin/enquiries/<int:pk>/retry-email/', views.admin_retry_enquiry_email, name='admin-retry-enquiry-email'),
    path('admin/enquiries/<int:pk>/boq/', views.admin_boq_download, name='admin-boq-download'),
    path('admin/projects/<int:pk>/certificate/', views.admin_project_cert_download, name='admin-project-cert-download'),
    path('admin/applications/<int:pk>/resume/', views.admin_resume_download, name='admin-resume-download'),
    path('admin/certifications/<int:pk>/document/', views.admin_certification_download, name='admin-cert-download'),
    path('admin/', include(admin_router.urls)),
]
