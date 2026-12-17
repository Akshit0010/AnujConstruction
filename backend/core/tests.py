"""Automated tests for ANUJ CONSTRUCTION APIs, security, and seed data."""

from smtplib import SMTPException
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.core import mail
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command
from django.test import TestCase, override_settings
from rest_framework import status
from rest_framework.test import APIClient

from core.models import BusinessEnquiry, Certification, JobApplication, Project, ProjectPhoto, Service, SiteSettings

User = get_user_model()


class CorporatePlatformTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command('seed_initial_data')
        cls.admin_user = User.objects.create_superuser(
            username='testadmin',
            email='admin@example.com',
            password='StrongTestPassword!123',
        )

    def setUp(self):
        self.client = APIClient()

    def test_seed_projects_and_services_integrity(self):
        self.assertEqual(Project.objects.count(), 2)
        self.assertEqual(Project.objects.filter(status='completed').count(), 1)
        self.assertEqual(Project.objects.filter(status='ongoing').count(), 1)
        self.assertEqual(Service.objects.filter(is_published=True).count(), 8)
        self.assertEqual(Service.objects.filter(is_published=False, is_optional=True).count(), 2)

        # Unconfirmed manhole capabilities must remain unpublished on public API until approved
        mh_resp = self.client.get('/api/services/manhole-construction-and-installation/')
        self.assertEqual(mh_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(mh_resp.data['scope_of_work'], [])

        # Approving one capability in admin makes only that capability public
        svc = Service.objects.get(slug='manhole-construction-and-installation')
        caps = list(svc.optional_capabilities)
        caps[0]['is_published'] = True
        svc.optional_capabilities = caps
        svc.save()
        mh_resp_after = self.client.get('/api/services/manhole-construction-and-installation/')
        self.assertEqual(mh_resp_after.data['scope_of_work'], ['Sewer manhole construction'])

    def test_b2b_capabilities_contract_models_resources_and_pdf(self):
        self.assertEqual(len(self.client.get('/api/capabilities/').data), 12)
        self.assertEqual(len(self.client.get('/api/contract-models/').data), 5)
        self.assertEqual(len(self.client.get('/api/resources/').data), 10)

        pdf_resp = self.client.get('/api/company-profile.pdf')
        self.assertEqual(pdf_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(pdf_resp['Content-Type'], 'application/pdf')
        self.assertTrue(pdf_resp.content.startswith(b'%PDF-'))

    @override_settings(
        EMAIL_HOST_USER='anujconstruction0@gmail.com',
        EMAIL_HOST_PASSWORD='test-app-password',
    )
    def test_tender_enquiry_with_boq_upload_and_protected_download(self):
        boq_pdf = SimpleUploadedFile('boq.pdf', b'%PDF-1.4 sample boq', content_type='application/pdf')
        resp = self.client.post('/api/enquiries/', {
            'enquiry_type': 'tender',
            'full_name': 'Vikram Mehta',
            'designation': 'Procurement Manager',
            'company_name': 'EPC Infra Ltd',
            'email': 'vikram@epc.example',
            'phone_number': '+91 9876543215',
            'project_name': 'Urban Sewerage Package II',
            'project_location': 'Lucknow, UP',
            'tender_reference': 'RFQ-2026-09',
            'required_service': 'Sewer Pipeline Construction',
            'contract_model': 'Item-Rate Contracts',
            'pipeline_diameter': '600 mm and 800 mm',
            'estimated_pipeline_length': '2.5 km',
            'estimated_manholes': '45',
            'message': 'Inviting quotation for 600 mm and 800 mm sewer pipeline subcontracting.',
            'boq_document': boq_pdf,
        }, format='multipart')
        self.assertEqual(resp.status_code, status.HTTP_201_CREATED)
        enq = BusinessEnquiry.objects.get(tender_reference='RFQ-2026-09')
        self.assertTrue(bool(enq.boq_document))

        # Unauthenticated BOQ download must be rejected
        self.assertEqual(
            self.client.get(f'/api/admin/enquiries/{enq.id}/boq/').status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_unpublished_certifications_hide_sensitive_fields(self):
        cert = Certification.objects.first()
        cert.registration_number = 'SECRET-GST-1234'
        cert.is_published = False
        cert.save()

        resp = self.client.get('/api/certifications/')
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        for item in resp.data:
            if not item['is_published']:
                self.assertEqual(item['registration_number'], '')
                self.assertEqual(item['document_url'], '')

    @override_settings(
        EMAIL_HOST_USER='anujconstruction0@gmail.com',
        EMAIL_HOST_PASSWORD='test-app-password',
    )
    def test_public_business_enquiry_submission_and_admin_export(self):
        resp = self.client.post('/api/enquiries/', {
            'full_name': 'Rajesh Sharma',
            'company_name': 'Infra Partners Pvt Ltd',
            'email': 'rajesh@example.com',
            'phone_number': '+91 9876543210',
            'project_location': 'Lucknow, UP',
            'required_service': 'Sewer Pipeline Construction',
            'estimated_quantity_scope': '800 mm DI pipeline, 1.2 km',
            'message': 'Requesting subcontracting proposal.',
            'website': '',
        }, format='json')
        self.assertEqual(resp.status_code, status.HTTP_201_CREATED)
        self.assertEqual(BusinessEnquiry.objects.count(), 1)
        # Public response must not leak internal SMTP flags/errors
        self.assertNotIn('email_error', resp.data)
        self.assertNotIn('delivery_mode', resp.data)

        enq = BusinessEnquiry.objects.first()
        self.assertTrue(enq.email_sent)
        self.assertTrue(enq.acknowledgement_sent)

        # Verify both notification to anujconstruction0@gmail.com and client acknowledgement
        self.assertEqual(len(mail.outbox), 2)
        admin_mail, client_mail = mail.outbox[0], mail.outbox[1]
        self.assertEqual(admin_mail.to, ['anujconstruction0@gmail.com'])
        self.assertIn('Rajesh Sharma', admin_mail.body)
        self.assertIn('Infra Partners Pvt Ltd', admin_mail.body)
        self.assertIn('+91 9876543210', admin_mail.body)
        self.assertIn('Lucknow, UP', admin_mail.body)
        self.assertIn('Sewer Pipeline Construction', admin_mail.body)
        self.assertIn('Submission Date:', admin_mail.body)
        self.assertEqual(client_mail.to, ['rajesh@example.com'])
        self.assertIn('Enquiry Received', client_mail.subject)

        # Unauthenticated admin access must be rejected
        unauth_csv = self.client.get('/api/admin/enquiries/export-csv/')
        self.assertEqual(unauth_csv.status_code, status.HTTP_401_UNAUTHORIZED)

        # Authenticated admin login & CSV export
        login_resp = self.client.post('/api/auth/login/', {
            'username': 'testadmin',
            'password': 'StrongTestPassword!123',
        }, format='json')
        self.assertEqual(login_resp.status_code, status.HTTP_200_OK)
        token = login_resp.data['token']

        self.client.credentials(HTTP_AUTHORIZATION=f'Token {token}')
        csv_resp = self.client.get('/api/admin/enquiries/export-csv/')
        self.assertEqual(csv_resp.status_code, status.HTTP_200_OK)
        csv_text = csv_resp.content.decode('utf-8')
        self.assertIn('Rajesh Sharma', csv_text)
        self.assertIn('Email Notification Sent', csv_text)

    def test_enquiry_honeypot_blocks_spam_and_short_message_fails(self):
        spam_resp = self.client.post('/api/enquiries/', {
            'full_name': 'Spam Bot',
            'email': 'bot@spam.example',
            'phone_number': '9876543210',
            'project_location': 'Delhi',
            'required_service': 'Sewer Pipeline Construction',
            'message': 'Automated spam message content.',
            'website': 'http://spam.example',
        }, format='json')
        self.assertEqual(spam_resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(BusinessEnquiry.objects.count(), 0)

        short_resp = self.client.post('/api/enquiries/', {
            'full_name': 'Valid User',
            'email': 'user@example.com',
            'phone_number': '9876543210',
            'project_location': 'Ayodhya',
            'required_service': 'Sewer Pipeline Construction',
            'message': 'Short',
        }, format='json')
        self.assertEqual(short_resp.status_code, status.HTTP_400_BAD_REQUEST)

    def test_minimal_tender_invitation_four_fields(self):
        mail.outbox.clear()
        resp = self.client.post('/api/enquiries/', {
            'full_name': 'Suresh Kumar',
            'phone_number': '+91 9811223344',
            'email': 'suresh.infra@example.com',
            'project_location': 'Lucknow, Uttar Pradesh',
        }, format='json')
        self.assertEqual(resp.status_code, status.HTTP_201_CREATED)
        enq = BusinessEnquiry.objects.get(id=resp.data['reference_id'])
        self.assertEqual(enq.enquiry_type, BusinessEnquiry.TYPE_TENDER)
        self.assertEqual(enq.required_service, 'Tender Invitation')
        self.assertEqual(enq.project_location, 'Lucknow, Uttar Pradesh')
        self.assertTrue(enq.email_sent)
        self.assertEqual(len(mail.outbox), 2)

    @override_settings(
        EMAIL_BACKEND='django.core.mail.backends.smtp.EmailBackend',
        EMAIL_HOST_USER='anujconstruction0@gmail.com',
        EMAIL_HOST_PASSWORD='dummy-app-password',
    )
    def test_enquiry_smtp_failure_preserves_db_and_allows_admin_retry(self):
        with patch(
            'core.email_service.EmailMultiAlternatives.send',
            side_effect=SMTPException('Auth failed with dummy-app-password'),
        ):
            resp = self.client.post('/api/enquiries/', {
                'full_name': 'Mohan Lal',
                'company_name': 'ABC Infra',
                'email': 'mohan@example.com',
                'phone_number': '9876543219',
                'project_location': 'Ayodhya, UP',
                'required_service': 'Water Supply Pipeline Construction',
                'message': 'Need quote for 600 mm pipeline laying.',
            }, format='json')
        self.assertEqual(resp.status_code, status.HTTP_201_CREATED)
        enq = BusinessEnquiry.objects.get(full_name='Mohan Lal')
        self.assertFalse(enq.email_sent)
        self.assertEqual(enq.email_delivery_mode, 'failed')
        # Ensure secret password is sanitized out of stored errors
        self.assertNotIn('dummy-app-password', enq.email_error)
        self.assertIn('Auth failed', enq.email_error)

        # Admin retry succeeds once mail delivery works
        login_resp = self.client.post('/api/auth/login/', {
            'username': 'testadmin',
            'password': 'StrongTestPassword!123',
        }, format='json')
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {login_resp.data['token']}")
        with override_settings(EMAIL_BACKEND='django.core.mail.backends.locmem.EmailBackend'):
            retry_resp = self.client.post(f'/api/admin/enquiries/{enq.id}/retry-email/')
        self.assertEqual(retry_resp.status_code, status.HTTP_200_OK)
        self.assertTrue(retry_resp.data['email_sent'])
        self.assertTrue(retry_resp.data['acknowledgement_sent'])

    def test_job_application_resume_validation_and_private_download(self):
        # Invalid extension should fail
        bad_file = SimpleUploadedFile('malware.exe', b'MZ...', content_type='application/octet-stream')
        bad_resp = self.client.post('/api/applications/', {
            'full_name': 'Amit Verma',
            'email': 'amit@example.com',
            'mobile_number': '9876543211',
            'position': 'Site Supervisor',
            'qualification': 'Diploma in Civil',
            'experience': '3 years',
            'resume': bad_file,
        }, format='multipart')
        self.assertEqual(bad_resp.status_code, status.HTTP_400_BAD_REQUEST)

        # Valid PDF upload should succeed
        pdf_file = SimpleUploadedFile('resume.pdf', b'%PDF-1.4 sample resume', content_type='application/pdf')
        ok_resp = self.client.post('/api/applications/', {
            'full_name': 'Amit Verma',
            'email': 'amit@example.com',
            'mobile_number': '9876543211',
            'position': 'Site Supervisor',
            'qualification': 'Diploma in Civil',
            'experience': '3 years',
            'resume': pdf_file,
        }, format='multipart')
        self.assertEqual(ok_resp.status_code, status.HTTP_201_CREATED)
        app_id = JobApplication.objects.first().id

        # Unauthenticated resume download blocked
        self.assertEqual(
            self.client.get(f'/api/admin/applications/{app_id}/resume/').status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_seo_sitemap_and_robots(self):
        self.assertEqual(self.client.get('/sitemap.xml').status_code, 200)
        self.assertEqual(self.client.get('/robots.txt').status_code, 200)

    def test_gallery_authentic_photos_safety_gating_and_video_rejection(self):
        # All 5 seeded authentic photos appear in public gallery & hero slider with project=None
        slider_resp = self.client.get('/api/gallery/?hero_slider=true')
        self.assertEqual(slider_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(len(slider_resp.data), 5)
        for item in slider_resp.data:
            self.assertIsNone(item['project'])
            self.assertTrue(item['is_published'])
            self.assertTrue(item['is_safety_approved'])
            self.assertTrue(item['image_url'].endswith('.webp'))

        # Non-safety-approved or unpublished photos assigned to a project must not appear publicly
        mirzapur = Project.objects.get(slug='mirzapur-infrastructure-project')
        ProjectPhoto.objects.create(
            project=mirzapur,
            title='Pending Safety Approval',
            category=ProjectPhoto.CAT_SITE_EXEC,
            placeholder_path='/site-photos/IMG_20231125_110509.webp',
            is_published=True,
            is_safety_approved=False,
        )
        ProjectPhoto.objects.create(
            project=mirzapur,
            title='Unpublished Photo',
            category=ProjectPhoto.CAT_SITE_EXEC,
            placeholder_path='/site-photos/IMG_20231125_110509.webp',
            is_published=False,
            is_safety_approved=True,
        )
        proj_resp = self.client.get('/api/projects/mirzapur-infrastructure-project/')
        self.assertEqual(proj_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(len(proj_resp.data['photos']), 0)
        self.assertEqual(proj_resp.data['cover_image_url'], '')

        # Uploading a video file to admin photo endpoint must be rejected
        login_resp = self.client.post('/api/auth/login/', {
            'username': 'testadmin',
            'password': 'StrongTestPassword!123',
        }, format='json')
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {login_resp.data['token']}")
        video_file = SimpleUploadedFile('site_clip.mp4', b'\x00\x00\x00\x18ftypmp42', content_type='video/mp4')
        bad_resp = self.client.post('/api/admin/gallery/', {
            'title': 'Disallowed Video',
            'category': ProjectPhoto.CAT_SITE_EXEC,
            'image': video_file,
        }, format='multipart')
        self.assertEqual(bad_resp.status_code, status.HTTP_400_BAD_REQUEST)

    def test_gst_udyam_credentials_privacy_and_visibility_controls(self):
        resp = self.client.get('/api/settings/')
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.assertEqual(resp.data['gstin'], '09FCSPA6422D1ZM')
        self.assertEqual(resp.data['udyam_number'], 'UDYAM-UP-09-0010541')
        self.assertEqual(resp.data['udyam_classification_date'], '14 December 2026')
        self.assertEqual(resp.data['legal_name'], 'ANUJ')
        self.assertEqual(resp.data['email'], 'anujconstruction0@gmail.com')
        nic_codes = [item['code'] for item in resp.data['registered_nic_activities']]
        self.assertEqual(nic_codes, ['41001', '42205', '43123', '46632', '42204', '42203'])
        # Internal Udyam classification codes must never leak on public settings endpoint
        self.assertNotIn('udyam_major_activity_internal', resp.data)
        self.assertNotIn('udyam_nic_code_internal', resp.data)
        # Unverified status must stay empty publicly until admin confirms verification
        self.assertFalse(resp.data['gst_status_verified'])
        self.assertEqual(resp.data['gst_verified_status_text'], '')

        # Toggling visibility shows/hides mobile number and full street address cleanly
        site = SiteSettings.get_solo()
        site.phone_number = '+91 9999999999'
        site.office_address = 'Sample Office Address, Baraut, UP'
        site.show_phone_publicly = True
        site.show_full_address_publicly = True
        site.save()
        shown_resp = self.client.get('/api/settings/')
        self.assertEqual(shown_resp.data['phone_number'], '+91 9999999999')
        self.assertEqual(shown_resp.data['office_address'], 'Sample Office Address, Baraut, UP')

        site.show_phone_publicly = False
        site.show_full_address_publicly = False
        site.save()
        hidden_resp = self.client.get('/api/settings/')
        self.assertEqual(hidden_resp.data['phone_number'], '')
        self.assertEqual(hidden_resp.data['office_address'], '')
        self.assertEqual(hidden_resp.data['registered_office_summary'], 'Baraut, Baghpat, Uttar Pradesh – 250611')
