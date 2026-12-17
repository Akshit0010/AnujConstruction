"""Dynamic B2B Company Profile PDF generator for ANUJ CONSTRUCTION."""

import io
from pathlib import Path
from django.conf import settings
from django.utils import timezone
from fpdf import FPDF

from .models import (
    Certification,
    ConstructionMaterial,
    ContractModel,
    PlantEquipmentAndManpower,
    Project,
    ProjectPhoto,
    Service,
    SiteSettings,
    TechnicalCapability,
)

MARGIN_X = 12
CONTENT_W = 186


def _safe(text):
    """Sanitize text for standard PDF latin-1 built-in fonts."""
    if not text:
        return ''
    replacements = {
        '\u2014': '-',
        '\u2013': '-',
        '\u2018': "'",
        '\u2019': "'",
        '\u201c': '"',
        '\u201d': '"',
        '\u2022': '*',
        '\u20b9': 'INR ',
    }
    out = str(text)
    for k, v in replacements.items():
        out = out.replace(k, v)
    return out.encode('latin-1', errors='replace').decode('latin-1')


class CompanyProfilePDF(FPDF):
    def header(self):
        if self.page_no() == 1:
            return
        self.set_fill_color(11, 31, 58)
        self.rect(0, 0, 210, 14, 'F')
        self.set_text_color(255, 255, 255)
        self.set_font('Helvetica', 'B', 9)
        self.set_xy(MARGIN_X, 4)
        self.cell(130, 6, 'ANUJ CONSTRUCTION | Infrastructure Execution & Subcontracting Partner')
        self.set_text_color(245, 158, 11)
        self.set_xy(142, 4)
        self.cell(56, 6, 'Corporate Profile', align='R')
        self.set_xy(MARGIN_X, 18)

    def footer(self):
        self.set_y(-12)
        self.set_font('Helvetica', '', 8)
        self.set_text_color(100, 116, 139)
        self.cell(
            0,
            6,
            _safe(f'ANUJ CONSTRUCTION | Official Desk: anujconstruction0@gmail.com | Page {self.page_no()}'),
            align='C',
        )


def _section_heading(pdf, title):
    pdf.ln(3)
    if pdf.get_y() > 255:
        pdf.add_page()
    pdf.set_fill_color(244, 246, 248)
    pdf.set_draw_color(245, 158, 11)
    pdf.set_line_width(0.8)
    y = pdf.get_y()
    pdf.rect(MARGIN_X, y, CONTENT_W, 8, 'F')
    pdf.line(MARGIN_X, y, MARGIN_X, y + 8)
    pdf.set_xy(MARGIN_X + 4, y + 1.5)
    pdf.set_font('Helvetica', 'B', 11)
    pdf.set_text_color(11, 31, 58)
    pdf.cell(CONTENT_W - 6, 5, _safe(title), new_x='LMARGIN', new_y='NEXT')
    pdf.set_xy(MARGIN_X, y + 11)
    pdf.set_text_color(17, 24, 39)


def _write_para(pdf, text, h=5, x=MARGIN_X, w=CONTENT_W):
    pdf.set_x(x)
    pdf.multi_cell(w, h, _safe(text), new_x='LMARGIN', new_y='NEXT')


def _write_line(pdf, text, h=5.5, x=MARGIN_X, w=CONTENT_W):
    pdf.set_x(x)
    pdf.cell(w, h, _safe(text), new_x='LMARGIN', new_y='NEXT')


def _kv_table(pdf, rows, label_w=54, val_w=132, row_h=6):
    """Render key-value table with wrapped values so text never overflows borders."""
    pdf.set_draw_color(203, 213, 225)
    pdf.set_line_width(0.25)
    for label, val in rows:
        safe_val = _safe(val)
        pdf.set_font('Helvetica', '', 8.8)
        wrapped = pdf.multi_cell(val_w - 3, row_h, safe_val, dry_run=True, output='LINES')
        height = max(row_h, len(wrapped) * row_h)
        if pdf.get_y() + height > 276:
            pdf.add_page()
        y_start = pdf.get_y()
        pdf.rect(MARGIN_X, y_start, label_w, height)
        pdf.rect(MARGIN_X + label_w, y_start, val_w, height)
        pdf.set_xy(MARGIN_X + 1.5, y_start + 0.5)
        pdf.set_font('Helvetica', 'B', 8.5)
        pdf.set_text_color(11, 31, 58)
        pdf.cell(label_w - 3, row_h - 1, _safe(label))
        pdf.set_xy(MARGIN_X + label_w + 1.5, y_start + 0.5)
        pdf.set_font('Helvetica', '', 8.5)
        pdf.set_text_color(17, 24, 39)
        pdf.multi_cell(val_w - 3, row_h - 1, safe_val, new_x='LMARGIN', new_y='NEXT')
        pdf.set_y(y_start + height)


def build_company_profile_pdf_bytes(public_static_export=False):
    """Build a multi-page B2B Company Profile PDF from verified database records."""
    site = SiteSettings.get_solo()
    services = list(Service.objects.filter(is_published=True))
    projects = list(Project.objects.all())
    capabilities = list(TechnicalCapability.objects.filter(is_published=True))
    contract_models = list(ContractModel.objects.filter(is_published=True))
    resources = list(PlantEquipmentAndManpower.objects.filter(is_published=True))
    materials = list(ConstructionMaterial.objects.filter(is_active=True))
    certs = list(Certification.objects.filter(is_published=True))
    real_photos = list(
        ProjectPhoto.objects.filter(
            is_published=True,
            is_safety_approved=True,
            is_placeholder=False,
        )[:4]
    )

    show_full_addr = (
        False
        if public_static_export
        else bool(site.show_full_address_publicly and site.office_address)
    )
    show_phone = (
        False
        if public_static_export
        else bool(site.show_phone_publicly and site.phone_number)
    )

    pdf = CompanyProfilePDF()
    pdf.set_margins(MARGIN_X, 18, MARGIN_X)
    pdf.set_auto_page_break(auto=True, margin=16)

    # --- Cover Page ---
    pdf.add_page()
    pdf.set_fill_color(11, 31, 58)
    pdf.rect(0, 0, 210, 112, 'F')
    pdf.set_fill_color(245, 158, 11)
    pdf.rect(0, 112, 210, 3, 'F')

    logo_path = Path(settings.BASE_DIR) / 'media' / 'logos' / 'anuj-construction-logo.png'
    if site.company_logo and Path(site.company_logo.path).exists():
        logo_path = Path(site.company_logo.path)
    elif not logo_path.exists():
        frontend_logo = settings.ROOT_DIR / 'frontend' / 'public' / 'images' / 'anuj-logo-light.png'
        if frontend_logo.exists():
            logo_path = frontend_logo
    if logo_path.exists():
        try:
            pdf.image(str(logo_path), x=14, y=14, h=28)
        except Exception:
            pass

    pdf.set_xy(14, 50)
    pdf.set_text_color(245, 158, 11)
    pdf.set_font('Helvetica', 'B', 10)
    _write_line(pdf, site.company_positioning.upper(), h=6, x=14, w=182)
    pdf.set_text_color(255, 255, 255)
    pdf.set_font('Helvetica', 'B', 24)
    _write_line(pdf, site.company_name, h=11, x=14, w=182)
    pdf.set_font('Helvetica', '', 12)
    pdf.set_text_color(203, 213, 225)
    _write_line(pdf, site.tagline, h=7, x=14, w=182)

    pdf.set_xy(MARGIN_X, 126)
    pdf.set_text_color(11, 31, 58)
    pdf.set_font('Helvetica', 'B', 13)
    _write_line(pdf, 'CORPORATE CAPABILITY & VENDOR QUALIFICATION DOSSIER', h=8)
    pdf.set_font('Helvetica', '', 10)
    pdf.set_text_color(55, 65, 81)
    _write_para(pdf, site.hero_description, h=5.5)
    pdf.ln(4)

    office_line = site.office_address if show_full_addr else site.registered_office_summary
    facts = [
        ('Trade Name', site.company_name),
        ('Legal Name', site.legal_name or 'ANUJ'),
        ('Business Constitution', f'{site.constitution_of_business or "Proprietorship"}, {site.country or "India"}'),
        ('Establishment Date', site.established_date_text or '22 May 2023'),
        ('Operating Region', f'{site.operating_state or "Uttar Pradesh"}, {site.country or "India"}'),
        ('Registered Office', office_line),
        ('Core Specializations', 'Sewer Pipelines, Water Supply Pipelines, Manhole Construction, Material Supply'),
        ('Pipeline Capability', site.pipeline_capability_label),
        ('Official Website Email', site.email or 'anujconstruction0@gmail.com'),
        ('Generated Date', timezone.localdate().strftime('%d %b %Y')),
    ]
    if site.show_gst_publicly and site.gstin:
        facts.insert(3, ('GSTIN (Regular)', f'{site.gstin} (Reg. {site.gst_registration_date or "22 May 2023"})'))
    if site.show_udyam_publicly and site.udyam_number:
        facts.insert(
            4 if (site.show_gst_publicly and site.gstin) else 3,
            ('MSME / Udyam Registration', f'{site.udyam_number} ({site.udyam_classification or "Micro Enterprise"}, FY {site.udyam_classification_year or "2026-27"})'),
        )
    _kv_table(pdf, facts, label_w=54, val_w=132, row_h=6.5)

    # --- Page 2: Introduction, Core Services & Contracting Models ---
    pdf.add_page()
    _section_heading(pdf, '1. Company Introduction & Execution Overview')
    pdf.set_font('Helvetica', '', 9.5)
    _write_para(
        pdf,
        'Established in 2023, Anuj Construction is an infrastructure execution and '
        'subcontracting firm serving Uttar Pradesh, India. In 2023, the firm worked with '
        'EMS Limited and began its field contracting journey in May 2023 in Mirzapur '
        '(completed on 4 Feb 2024). Currently, Anuj Construction is executing 600 mm and '
        '800 mm diameter pipeline works in Ayodhya, Uttar Pradesh.',
        h=5.2,
    )

    _section_heading(pdf, '2. Core Services & Technical Scope')
    for svc in services:
        pdf.set_font('Helvetica', 'B', 9.5)
        pdf.set_text_color(11, 31, 58)
        _write_line(pdf, f'* {svc.title}', h=5.5)
        pdf.set_font('Helvetica', '', 9)
        pdf.set_text_color(55, 65, 81)
        _write_para(pdf, svc.short_description, h=4.8)
        pdf.ln(1.5)

    if contract_models:
        _section_heading(pdf, '3. Available Contracting Models')
        for cm in contract_models:
            pdf.set_font('Helvetica', 'B', 9.5)
            pdf.set_text_color(11, 31, 58)
            _write_line(pdf, f'* {cm.title}', h=5.5)
            pdf.set_font('Helvetica', '', 9)
            pdf.set_text_color(55, 65, 81)
            _write_para(pdf, cm.description, h=4.8)
            pdf.ln(1)

    # --- Page 3: Project Portfolio & Execution Capabilities ---
    pdf.add_page()
    _section_heading(pdf, '4. Documented Project Execution Experience')
    for proj in projects:
        pdf.set_font('Helvetica', 'B', 10)
        pdf.set_text_color(11, 31, 58)
        _write_line(pdf, f'{proj.title} [{proj.get_status_display()}]', h=6)
        pdf.set_font('Helvetica', '', 9)
        pdf.set_text_color(55, 65, 81)
        meta_parts = [f'Location: {proj.location}', f'Category: {proj.category}']
        if proj.start_date_text:
            meta_parts.append(f'Started: {proj.start_date_text}')
        if proj.completion_date_text:
            meta_parts.append(f'Completed: {proj.completion_date_text}')
        if proj.pipeline_diameters:
            meta_parts.append(f'Diameters: {proj.pipeline_diameters}')
        if proj.client_name:
            meta_parts.append(f'Client: {proj.client_name}')
        _write_para(pdf, ' | '.join(meta_parts), h=5)
        _write_para(pdf, proj.description, h=5)
        if proj.manhole_works_summary:
            _write_para(pdf, f'Manhole Activities: {proj.manhole_works_summary}', h=5)
        pdf.ln(2.5)

    if capabilities:
        _section_heading(pdf, '5. Technical & Execution Capabilities')
        for cap in capabilities:
            pdf.set_font('Helvetica', 'B', 9)
            pdf.set_text_color(11, 31, 58)
            _write_line(pdf, f'* {cap.title} ({cap.category})', h=5.2)
            pdf.set_font('Helvetica', '', 8.8)
            pdf.set_text_color(55, 65, 81)
            _write_para(pdf, cap.summary, h=4.8)
            pdf.ln(1)

    # --- Page 4: Plant, Machinery, Manpower, Materials, QHSE & Credentials ---
    pdf.add_page()
    _section_heading(pdf, '6. Plant, Machinery & Manpower Resources')
    for res in resources:
        line = f'* {res.name} - Ownership: {res.get_ownership_status_display()} | Availability: {res.get_availability_status_display()}'
        if res.quantity_or_capacity:
            line += f' | {res.quantity_or_capacity}'
        pdf.set_font('Helvetica', '', 9)
        pdf.set_text_color(17, 24, 39)
        _write_para(pdf, line, h=5)

    _section_heading(pdf, '7. Construction Material Supply Catalog')
    mat_names = ', '.join(m.name for m in materials)
    pdf.set_font('Helvetica', '', 9)
    pdf.set_text_color(17, 24, 39)
    _write_para(pdf, mat_names, h=5.2)

    _section_heading(pdf, '8. Quality, Health, Safety & Environment (QHSE)')
    pdf.set_font('Helvetica', '', 9)
    pdf.set_text_color(17, 24, 39)
    _write_para(
        pdf,
        'Anuj Construction enforces site barricading, mandatory PPE compliance, controlled '
        'trench shoring, confined-space manhole safety checks, line-and-level inspection, '
        'and graded material verification in alignment with principal contractor requirements.',
        h=5,
    )

    _section_heading(pdf, '9. Corporate Registrations, GST & Udyam Certificate Summary')
    if site.show_gst_publicly and site.gstin:
        pdf.set_font('Helvetica', 'B', 9.5)
        pdf.set_text_color(11, 31, 58)
        _write_line(pdf, 'A. Goods and Services Tax (GST) Registration Details', h=6)
        gst_rows = [
            ('GSTIN', site.gstin),
            ('Registered Trade Name', site.gst_trade_name or site.company_name),
            ('Legal Name', site.gst_legal_name or site.legal_name or 'ANUJ'),
            ('Registration Type', site.gst_registration_type or 'Regular'),
            ('Constitution of Business', site.gst_constitution or site.constitution_of_business or 'Proprietorship'),
            ('Registration Date', site.gst_registration_date or '22 May 2023'),
            ('State & Jurisdiction', f'{site.gst_state or "Uttar Pradesh"} ({site.gst_jurisdiction or "Baraut Sector-1"})'),
            ('Official Verification Portal', site.gst_portal_url or 'https://www.gst.gov.in/'),
        ]
        _kv_table(pdf, gst_rows, label_w=54, val_w=132, row_h=6)
        pdf.ln(3)

    if site.show_udyam_publicly and site.udyam_number:
        pdf.set_font('Helvetica', 'B', 9.5)
        pdf.set_text_color(11, 31, 58)
        _write_line(pdf, 'B. MSME / Udyam Registration Details', h=6)
        udyam_rows = [
            ('Udyam Registration Number', site.udyam_number),
            ('Enterprise Name', site.udyam_enterprise_name or site.company_name),
            (
                'Enterprise Classification',
                f'{site.udyam_classification or "Micro Enterprise"} (FY {site.udyam_classification_year or "2026-27"}, Date: {site.udyam_classification_date or "14 December 2026"})',
            ),
            ('Udyam Registration Date', site.udyam_registration_date or '23 May 2023'),
            ('Business Commencement Date', site.udyam_commencement_date or '22 May 2023'),
            ('Official Verification Portal', site.udyam_portal_url or 'https://udyamregistration.gov.in/'),
        ]
        _kv_table(pdf, udyam_rows, label_w=54, val_w=132, row_h=6)
        pdf.ln(3)

    if site.show_udyam_publicly and site.registered_nic_activities:
        pdf.set_font('Helvetica', 'B', 9)
        pdf.set_text_color(11, 31, 58)
        _write_line(pdf, 'C. Officially Listed Udyam NIC Business Activities:', h=6)
        pdf.set_font('Helvetica', '', 8.8)
        pdf.set_text_color(17, 24, 39)
        for act in site.registered_nic_activities:
            code = act.get('code', '')
            desc = act.get('activity', '')
            if code or desc:
                _write_para(pdf, f'  - NIC {code}: {desc}', h=4.8)
        pdf.ln(2)

    if certs:
        pdf.set_font('Helvetica', 'B', 9)
        pdf.set_text_color(11, 31, 58)
        _write_line(pdf, 'D. Published Statutory Certificates:', h=6)
        pdf.set_font('Helvetica', '', 8.8)
        pdf.set_text_color(17, 24, 39)
        for c in certs:
            _write_para(
                pdf,
                f'* {c.title}: {c.registration_number or "Verified"} ({c.issuing_authority})',
                h=5,
            )
    else:
        pdf.set_font('Helvetica', '', 9)
        pdf.set_text_color(55, 65, 81)
        _write_para(
            pdf,
            'Additional statutory records, work orders, and completion certificates are shared upon formal EPC vendor registration request.',
            h=5,
        )

    site_photo_paths = []
    for ph in real_photos[:2]:
        if ph.image and Path(ph.image.path).exists():
            site_photo_paths.append(Path(ph.image.path))
        elif ph.placeholder_path:
            candidate = settings.ROOT_DIR / 'frontend' / 'public' / ph.placeholder_path.lstrip('/')
            if candidate.exists():
                site_photo_paths.append(candidate)

    if site_photo_paths:
        if pdf.get_y() > 165:
            pdf.add_page()
        pdf.ln(3)
        pdf.set_font('Helvetica', 'B', 9.5)
        pdf.set_text_color(11, 31, 58)
        _write_line(pdf, 'Actual Site Execution Photographs:', h=6)
        pdf.ln(1)
        x_pos = 14
        y_pos = pdf.get_y()
        for sp in site_photo_paths[:2]:
            try:
                if sp.suffix.lower() == '.webp':
                    from PIL import Image as PILImage

                    with PILImage.open(sp) as im:
                        buf = io.BytesIO()
                        im.convert('RGB').save(buf, format='JPEG', quality=82)
                        buf.seek(0)
                        pdf.image(buf, x=x_pos, y=y_pos, w=72)
                else:
                    pdf.image(str(sp), x=x_pos, y=y_pos, w=72)
                x_pos += 84
            except Exception:
                pass
        pdf.set_y(y_pos + 99)

    _section_heading(pdf, '10. Contact Information & Registered Office')
    contact_lines = [
        f'Trade Name: {site.company_name} (Legal Name: {site.legal_name or "ANUJ"})',
        f'Official Website Email: {site.email or "anujconstruction0@gmail.com"}',
        f'Registered Office: {office_line}',
        f'Operating Region: {site.operating_state or "Uttar Pradesh"}, {site.country or "India"}',
    ]
    if show_phone:
        contact_lines.append(f'Telephone: {site.phone_number}')
    pdf.set_font('Helvetica', '', 9.5)
    pdf.set_text_color(17, 24, 39)
    for cl in contact_lines:
        _write_para(pdf, cl, h=5.5)

    out = io.BytesIO()
    pdf.output(out)
    return out.getvalue()
