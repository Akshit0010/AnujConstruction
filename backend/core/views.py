"""REST API views, protected document downloads, CSV export, PDF profile, and SEO endpoints."""

import csv
import logging
import mimetypes
import os

from django.conf import settings
from django.contrib.auth import authenticate
from django.http import FileResponse, Http404, HttpResponse
from django.middleware.csrf import get_token
from django.utils import timezone
from rest_framework import generics, status, viewsets
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, permission_classes, throttle_classes
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .email_service import (
    sanitize_smtp_error,
    send_enquiry_emails,
    smtp_is_configured,
    verify_smtp_connection,
)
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
from .pdf_profile import build_company_profile_pdf_bytes
from .serializers import (
    AdminBusinessEnquirySerializer,
    AdminCertificationSerializer,
    AdminClientReferenceSerializer,
    AdminJobApplicationSerializer,
    AdminSiteSettingsSerializer,
    ConstructionMaterialSerializer,
    ContractModelSerializer,
    JobVacancySerializer,
    PlantEquipmentAndManpowerSerializer,
    ProjectPhotoSerializer,
    ProjectSerializer,
    ProjectUpdateSerializer,
    PublicBusinessEnquirySerializer,
    PublicCertificationSerializer,
    PublicClientReferenceSerializer,
    PublicJobApplicationSerializer,
    PublicProjectSerializer,
    PublicServiceSerializer,
    PublicSiteSettingsSerializer,
    ServiceSerializer,
    TechnicalCapabilitySerializer,
)
from .throttles import AdminLoginThrottle, PublicFormThrottle

logger = logging.getLogger('core.views')


@api_view(['GET'])
@permission_classes([AllowAny])
def health_check(request):
    """Lightweight health endpoint for Docker/Nginx probes."""
    return Response({'status': 'ok', 'service': 'anuj-construction-api'})


@api_view(['GET'])
@permission_classes([AllowAny])
def csrf_token_view(request):
    """Issues a CSRF cookie for browser clients."""
    return Response({'csrfToken': get_token(request)})


@api_view(['GET'])
@permission_classes([AllowAny])
def public_site_settings(request):
    obj = SiteSettings.get_solo()
    return Response(PublicSiteSettingsSerializer(obj).data)


@api_view(['GET'])
@permission_classes([AllowAny])
def public_company_profile_pdf(request):
    """Serves admin-uploaded Company Profile PDF, or dynamically generates one."""
    site = SiteSettings.get_solo()
    if site.company_profile_pdf and os.path.exists(site.company_profile_pdf.path):
        return FileResponse(
            open(site.company_profile_pdf.path, 'rb'),
            content_type='application/pdf',
            as_attachment=True,
            filename='ANUJ_CONSTRUCTION_Company_Profile.pdf',
        )
    pdf_bytes = build_company_profile_pdf_bytes()
    response = HttpResponse(pdf_bytes, content_type='application/pdf')
    response['Content-Disposition'] = (
        'attachment; filename="ANUJ_CONSTRUCTION_Company_Profile.pdf"'
    )
    return response


class PublicServiceListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = PublicServiceSerializer

    def get_queryset(self):
        return Service.objects.filter(is_published=True)


class PublicServiceDetailView(generics.RetrieveAPIView):
    permission_classes = [AllowAny]
    serializer_class = PublicServiceSerializer
    lookup_field = 'slug'

    def get_queryset(self):
        return Service.objects.filter(is_published=True)


class PublicProjectListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = PublicProjectSerializer

    def get_queryset(self):
        qs = Project.objects.prefetch_related('photos', 'updates').all()
        status_param = self.request.query_params.get('status', '').strip().lower()
        if status_param in (Project.STATUS_COMPLETED, Project.STATUS_ONGOING):
            qs = qs.filter(status=status_param)
        return qs


class PublicProjectDetailView(generics.RetrieveAPIView):
    permission_classes = [AllowAny]
    serializer_class = PublicProjectSerializer
    lookup_field = 'slug'
    queryset = Project.objects.prefetch_related('photos', 'updates').all()


@api_view(['GET'])
@permission_classes([AllowAny])
def public_project_certificate_download(request, slug):
    """Serves a project completion certificate ONLY if published by admin."""
    try:
        proj = Project.objects.get(slug=slug, is_completion_cert_published=True)
    except Project.DoesNotExist as exc:
        raise Http404('Completion certificate not published.') from exc
    if not proj.completion_certificate or not os.path.exists(proj.completion_certificate.path):
        raise Http404('Certificate file missing.')
    file_path = proj.completion_certificate.path
    content_type, _ = mimetypes.guess_type(file_path)
    return FileResponse(
        open(file_path, 'rb'),
        content_type=content_type or 'application/octet-stream',
        as_attachment=True,
        filename=os.path.basename(file_path),
    )


class PublicGalleryListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = ProjectPhotoSerializer

    def get_queryset(self):
        qs = ProjectPhoto.objects.select_related('project').filter(
            is_published=True,
            is_safety_approved=True,
        )
        project_slug = self.request.query_params.get('project', '').strip()
        category = self.request.query_params.get('category', '').strip()
        hero_slider = self.request.query_params.get('hero_slider', '').strip().lower()
        if project_slug:
            qs = qs.filter(project__slug=project_slug)
        if category:
            qs = qs.filter(category=category)
        if hero_slider in ('1', 'true', 'yes'):
            qs = qs.filter(is_hero_slider=True)
        return qs


class PublicMaterialListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = ConstructionMaterialSerializer

    def get_queryset(self):
        return ConstructionMaterial.objects.filter(is_active=True)


class PublicTechnicalCapabilityListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = TechnicalCapabilitySerializer

    def get_queryset(self):
        return TechnicalCapability.objects.filter(is_published=True)


class PublicContractModelListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = ContractModelSerializer

    def get_queryset(self):
        return ContractModel.objects.filter(is_published=True)


class PublicResourceListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = PlantEquipmentAndManpowerSerializer

    def get_queryset(self):
        qs = PlantEquipmentAndManpower.objects.filter(is_published=True)
        resource_type = self.request.query_params.get('type', '').strip()
        if resource_type:
            qs = qs.filter(resource_type=resource_type)
        return qs


class PublicClientReferenceListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = PublicClientReferenceSerializer

    def get_queryset(self):
        return ClientReference.objects.filter(is_published=True)


class PublicCertificationListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = PublicCertificationSerializer
    queryset = Certification.objects.all()


@api_view(['GET'])
@permission_classes([AllowAny])
def public_certification_download(request, pk):
    """Serves a credential document ONLY when explicitly published by the administrator."""
    try:
        cert = Certification.objects.get(pk=pk, is_published=True)
    except Certification.DoesNotExist as exc:
        raise Http404('Document not available.') from exc
    if not cert.document:
        raise Http404('No document attached.')
    file_path = cert.document.path
    if not os.path.exists(file_path):
        raise Http404('File missing on disk.')
    content_type, _ = mimetypes.guess_type(file_path)
    return FileResponse(
        open(file_path, 'rb'),
        content_type=content_type or 'application/octet-stream',
        as_attachment=True,
        filename=os.path.basename(file_path),
    )


class PublicJobVacancyListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = JobVacancySerializer

    def get_queryset(self):
        qs = JobVacancy.objects.filter(is_active=True)
        category = self.request.query_params.get('category', '').strip()
        if category:
            qs = qs.filter(category=category)
        return qs


class PublicJobApplicationCreateView(generics.CreateAPIView):
    permission_classes = [AllowAny]
    serializer_class = PublicJobApplicationSerializer
    parser_classes = [MultiPartParser, FormParser]
    throttle_classes = [PublicFormThrottle]


class PublicBusinessEnquiryCreateView(generics.CreateAPIView):
    permission_classes = [AllowAny]
    serializer_class = PublicBusinessEnquirySerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    throttle_classes = [PublicFormThrottle]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        enquiry = serializer.save()

        if not smtp_is_configured():
            enquiry.email_sent = False
            enquiry.acknowledgement_sent = False
            enquiry.email_delivery_mode = 'pending'
            enquiry.email_error = (
                'SMTP credentials are not configured in .env. '
                'Add EMAIL_HOST_PASSWORD and click Retry Email.'
            )
            enquiry.save(
                update_fields=[
                    'email_sent',
                    'acknowledgement_sent',
                    'email_delivery_mode',
                    'email_error',
                ]
            )
            logger.warning(
                'Enquiry #%s saved in database, but SMTP credentials are not configured in .env.',
                enquiry.id,
            )
        else:
            try:
                delivery = send_enquiry_emails(enquiry)
                enquiry.email_sent = bool(delivery['notification_sent'])
                enquiry.acknowledgement_sent = bool(delivery['acknowledgement_sent'])
                enquiry.email_delivery_mode = delivery['mode']
                enquiry.email_error = ''
                enquiry.save(
                    update_fields=[
                        'email_sent',
                        'acknowledgement_sent',
                        'email_delivery_mode',
                        'email_error',
                    ]
                )
            except Exception as exc:
                safe_err = sanitize_smtp_error(exc)
                logger.error('SMTP delivery failed for enquiry #%s: %s', enquiry.id, safe_err)
                enquiry.email_sent = False
                enquiry.acknowledgement_sent = False
                enquiry.email_delivery_mode = 'failed'
                enquiry.email_error = safe_err
                enquiry.save(
                    update_fields=[
                        'email_sent',
                        'acknowledgement_sent',
                        'email_delivery_mode',
                        'email_error',
                    ]
                )

        headers = self.get_success_headers(serializer.data)
        return Response(
            {
                **serializer.data,
                'reference_id': enquiry.id,
            },
            status=status.HTTP_201_CREATED,
            headers=headers,
        )


# ---------------------------------------------------------------------------
# Admin Authentication & Dashboard APIs
# ---------------------------------------------------------------------------

@api_view(['POST'])
@permission_classes([AllowAny])
@throttle_classes([AdminLoginThrottle])
def admin_login_view(request):
    username = (request.data.get('username') or '').strip()
    password = request.data.get('password') or ''
    if not username or not password:
        return Response(
            {'detail': 'Username and password are required.'},
            status=status.HTTP_400_BAD_REQUEST,
        )
    user = authenticate(request, username=username, password=password)
    if not user or not user.is_staff:
        return Response(
            {'detail': 'Invalid administrator credentials.'},
            status=status.HTTP_401_UNAUTHORIZED,
        )
    token, _ = Token.objects.get_or_create(user=user)
    return Response({
        'token': token.key,
        'user': {
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'is_superuser': user.is_superuser,
        },
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated, IsAdminUser])
def admin_logout_view(request):
    if request.auth:
        request.auth.delete()
    return Response({'detail': 'Logged out successfully.'})


@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdminUser])
def admin_me_view(request):
    return Response({
        'id': request.user.id,
        'username': request.user.username,
        'email': request.user.email,
        'is_superuser': request.user.is_superuser,
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdminUser])
def admin_dashboard_stats(request):
    return Response({
        'completed_projects': Project.objects.filter(status=Project.STATUS_COMPLETED).count(),
        'ongoing_projects': Project.objects.filter(status=Project.STATUS_ONGOING).count(),
        'total_projects': Project.objects.count(),
        'new_enquiries': BusinessEnquiry.objects.filter(status=BusinessEnquiry.STATUS_NEW).count(),
        'tender_enquiries': BusinessEnquiry.objects.filter(
            enquiry_type=BusinessEnquiry.TYPE_TENDER
        ).count(),
        'total_enquiries': BusinessEnquiry.objects.count(),
        'job_applications': JobApplication.objects.count(),
        'new_applications': JobApplication.objects.filter(status=JobApplication.STATUS_NEW).count(),
        'active_vacancies': JobVacancy.objects.filter(is_active=True).count(),
        'published_services': Service.objects.filter(is_published=True).count(),
        'active_materials': ConstructionMaterial.objects.filter(is_active=True).count(),
    })


class AdminSiteSettingsView(APIView):
    permission_classes = [IsAuthenticated, IsAdminUser]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request):
        obj = SiteSettings.get_solo()
        return Response(AdminSiteSettingsSerializer(obj).data)

    def patch(self, request):
        obj = SiteSettings.get_solo()
        serializer = AdminSiteSettingsSerializer(obj, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class AdminProjectViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, IsAdminUser]
    serializer_class = ProjectSerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    queryset = Project.objects.prefetch_related('photos', 'updates').all()


@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdminUser])
def admin_project_cert_download(request, pk):
    try:
        proj = Project.objects.get(pk=pk)
    except Project.DoesNotExist as exc:
        raise Http404('Project not found.') from exc
    if not proj.completion_certificate or not os.path.exists(proj.completion_certificate.path):
        raise Http404('Certificate not uploaded.')
    file_path = proj.completion_certificate.path
    content_type, _ = mimetypes.guess_type(file_path)
    return FileResponse(
        open(file_path, 'rb'),
        content_type=content_type or 'application/octet-stream',
        as_attachment=True,
        filename=os.path.basename(file_path),
    )


class AdminProjectUpdateViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, IsAdminUser]
    serializer_class = ProjectUpdateSerializer
    queryset = ProjectUpdate.objects.select_related('project').all()


class AdminProjectPhotoViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, IsAdminUser]
    serializer_class = ProjectPhotoSerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    queryset = ProjectPhoto.objects.select_related('project').all()


class AdminServiceViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, IsAdminUser]
    serializer_class = ServiceSerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    queryset = Service.objects.all()


class AdminMaterialViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, IsAdminUser]
    serializer_class = ConstructionMaterialSerializer
    queryset = ConstructionMaterial.objects.all()


class AdminTechnicalCapabilityViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, IsAdminUser]
    serializer_class = TechnicalCapabilitySerializer
    queryset = TechnicalCapability.objects.all()


class AdminContractModelViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, IsAdminUser]
    serializer_class = ContractModelSerializer
    queryset = ContractModel.objects.all()


class AdminResourceViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, IsAdminUser]
    serializer_class = PlantEquipmentAndManpowerSerializer
    queryset = PlantEquipmentAndManpower.objects.all()


class AdminClientReferenceViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, IsAdminUser]
    serializer_class = AdminClientReferenceSerializer
    queryset = ClientReference.objects.all()


class AdminCertificationViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, IsAdminUser]
    serializer_class = AdminCertificationSerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    queryset = Certification.objects.all()


@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdminUser])
def admin_certification_download(request, pk):
    try:
        cert = Certification.objects.get(pk=pk)
    except Certification.DoesNotExist as exc:
        raise Http404('Certification not found.') from exc
    if not cert.document:
        raise Http404('No document uploaded.')
    file_path = cert.document.path
    if not os.path.exists(file_path):
        raise Http404('File missing on disk.')
    content_type, _ = mimetypes.guess_type(file_path)
    return FileResponse(
        open(file_path, 'rb'),
        content_type=content_type or 'application/octet-stream',
        as_attachment=True,
        filename=os.path.basename(file_path),
    )


class AdminJobVacancyViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, IsAdminUser]
    serializer_class = JobVacancySerializer
    queryset = JobVacancy.objects.all()


class AdminJobApplicationViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, IsAdminUser]
    serializer_class = AdminJobApplicationSerializer
    queryset = JobApplication.objects.select_related('vacancy').all()
    http_method_names = ['get', 'patch', 'delete', 'head', 'options']


@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdminUser])
def admin_resume_download(request, pk):
    """Restricted download endpoint for candidate resumes."""
    try:
        app = JobApplication.objects.get(pk=pk)
    except JobApplication.DoesNotExist as exc:
        raise Http404('Application not found.') from exc
    if not app.resume:
        raise Http404('Resume file missing.')
    file_path = app.resume.path
    if not os.path.exists(file_path):
        raise Http404('Resume file missing on disk.')
    content_type, _ = mimetypes.guess_type(file_path)
    return FileResponse(
        open(file_path, 'rb'),
        content_type=content_type or 'application/octet-stream',
        as_attachment=True,
        filename=os.path.basename(file_path),
    )


class AdminBusinessEnquiryViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, IsAdminUser]
    serializer_class = AdminBusinessEnquirySerializer
    queryset = BusinessEnquiry.objects.all()
    http_method_names = ['get', 'patch', 'delete', 'head', 'options']


@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdminUser])
def admin_boq_download(request, pk):
    """Restricted download endpoint for private BOQ / tender documents."""
    try:
        enq = BusinessEnquiry.objects.get(pk=pk)
    except BusinessEnquiry.DoesNotExist as exc:
        raise Http404('Enquiry not found.') from exc
    if not enq.boq_document or not os.path.exists(enq.boq_document.path):
        raise Http404('BOQ document not attached.')
    file_path = enq.boq_document.path
    content_type, _ = mimetypes.guess_type(file_path)
    return FileResponse(
        open(file_path, 'rb'),
        content_type=content_type or 'application/octet-stream',
        as_attachment=True,
        filename=os.path.basename(file_path),
    )


@api_view(['POST'])
@permission_classes([IsAuthenticated, IsAdminUser])
def admin_retry_enquiry_email(request, pk):
    """Retries SMTP email notification & client acknowledgement for an enquiry."""
    try:
        enquiry = BusinessEnquiry.objects.get(pk=pk)
    except BusinessEnquiry.DoesNotExist:
        return Response({'detail': 'Enquiry not found.'}, status=status.HTTP_404_NOT_FOUND)

    if not smtp_is_configured() and 'locmem' not in settings.EMAIL_BACKEND:
        msg = (
            'SMTP credentials are not configured in backend/.env. '
            'Set EMAIL_HOST_PASSWORD and restart the backend server.'
        )
        enquiry.email_error = msg
        enquiry.email_delivery_mode = 'pending'
        enquiry.save(update_fields=['email_error', 'email_delivery_mode'])
        return Response({'detail': msg}, status=status.HTTP_400_BAD_REQUEST)

    try:
        delivery = send_enquiry_emails(enquiry)
        enquiry.email_sent = bool(delivery['notification_sent'])
        enquiry.acknowledgement_sent = bool(delivery['acknowledgement_sent'])
        enquiry.email_delivery_mode = delivery['mode']
        enquiry.email_error = ''
        enquiry.save(
            update_fields=[
                'email_sent',
                'acknowledgement_sent',
                'email_delivery_mode',
                'email_error',
            ]
        )
        return Response(AdminBusinessEnquirySerializer(enquiry).data)
    except Exception as exc:
        safe_err = sanitize_smtp_error(exc)
        logger.error('Retry SMTP delivery failed for enquiry #%s: %s', enquiry.id, safe_err)
        enquiry.email_sent = False
        enquiry.acknowledgement_sent = False
        enquiry.email_delivery_mode = 'failed'
        enquiry.email_error = safe_err
        enquiry.save(
            update_fields=[
                'email_sent',
                'acknowledgement_sent',
                'email_delivery_mode',
                'email_error',
            ]
        )
        return Response(
            {'detail': f'SMTP delivery failed: {safe_err}'},
            status=status.HTTP_502_BAD_GATEWAY,
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated, IsAdminUser])
def admin_test_smtp(request):
    """Tests Gmail SMTP STARTTLS authentication and sends a real test email."""
    try:
        info = verify_smtp_connection(send_test_to=settings.ENQUIRY_RECIPIENT_EMAIL)
        return Response({
            'detail': (
                f'SMTP connection and STARTTLS login verified. Test email sent to '
                f'{info["test_email_sent_to"]}.'
            ),
            **info,
        })
    except Exception as exc:
        safe_err = sanitize_smtp_error(exc)
        logger.error('Admin SMTP verification test failed: %s', safe_err)
        return Response(
            {'detail': f'SMTP verification failed: {safe_err}'},
            status=status.HTTP_502_BAD_GATEWAY,
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdminUser])
def admin_export_enquiries_csv(request):
    """Exports business & tender enquiries to a downloadable CSV file."""
    response = HttpResponse(content_type='text/csv')
    timestamp = timezone.now().strftime('%Y%m%d_%H%M')
    response['Content-Disposition'] = f'attachment; filename="anuj_construction_enquiries_{timestamp}.csv"'

    writer = csv.writer(response)
    writer.writerow([
        'ID',
        'Enquiry Type',
        'Full Name',
        'Designation',
        'Company Name',
        'Email',
        'Phone Number',
        'Project Name',
        'Project Location',
        'Tender / RFQ Reference',
        'Required Service',
        'Contract Model',
        'Pipeline Diameter',
        'Estimated Pipeline Length',
        'Estimated Manholes',
        'Expected Mobilization Date',
        'Bid Submission Deadline',
        'Estimated Quantity / Scope',
        'Status',
        'Email Notification Sent',
        'Client Acknowledgement Sent',
        'BOQ Attached',
        'Message',
        'Admin Notes',
        'Submitted At',
    ])

    qs = BusinessEnquiry.objects.all()
    status_filter = request.query_params.get('status', '').strip()
    if status_filter:
        qs = qs.filter(status=status_filter)

    for enq in qs:
        writer.writerow([
            enq.id,
            enq.get_enquiry_type_display(),
            enq.full_name,
            enq.designation,
            enq.company_name,
            enq.email,
            enq.phone_number,
            enq.project_name,
            enq.project_location,
            enq.tender_reference,
            enq.required_service,
            enq.contract_model,
            enq.pipeline_diameter,
            enq.estimated_pipeline_length,
            enq.estimated_manholes,
            enq.expected_mobilization_date,
            enq.bid_submission_deadline,
            enq.estimated_quantity_scope,
            enq.get_status_display(),
            'Yes' if enq.email_sent else 'No',
            'Yes' if enq.acknowledgement_sent else 'No',
            'Yes' if enq.boq_document else 'No',
            enq.message,
            enq.admin_notes,
            enq.created_at.strftime('%Y-%m-%d %H:%M:%S'),
        ])
    return response


# ---------------------------------------------------------------------------
# SEO Endpoints: sitemap.xml and robots.txt
# ---------------------------------------------------------------------------

@api_view(['GET'])
@permission_classes([AllowAny])
def sitemap_xml(request):
    base = settings.SITE_BASE_URL.rstrip('/')
    static_paths = [
        '/',
        '/about',
        '/services',
        '/expertise',
        '/projects',
        '/capabilities',
        '/qhse',
        '/credentials',
        '/partner-with-us',
        '/materials',
        '/gallery',
        '/certifications',
        '/careers',
        '/contact',
        '/privacy-policy',
        '/terms',
    ]
    urls = [f'{base}{p}' for p in static_paths]
    for svc in Service.objects.filter(is_published=True):
        urls.append(f'{base}/services/{svc.slug}')
    for proj in Project.objects.all():
        urls.append(f'{base}/projects/{proj.slug}')

    xml_items = '\n'.join(
        f'  <url><loc>{u}</loc><changefreq>weekly</changefreq></url>'
        for u in urls
    )
    xml = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        f'{xml_items}\n'
        '</urlset>\n'
    )
    return HttpResponse(xml, content_type='application/xml')


@api_view(['GET'])
@permission_classes([AllowAny])
def robots_txt(request):
    base = settings.SITE_BASE_URL.rstrip('/')
    content = (
        'User-agent: *\n'
        'Allow: /\n'
        'Disallow: /admin/\n'
        'Disallow: /django-admin/\n'
        'Disallow: /api/admin/\n'
        f'Sitemap: {base}/sitemap.xml\n'
    )
    return HttpResponse(content, content_type='text/plain')
