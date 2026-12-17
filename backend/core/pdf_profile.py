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
        self.set_xy(12, 4)
        self.cell(120, 6, 'ANUJ CONSTRUCTION | Infrastructure Execution & Subcontracting Partner')
        self.set_text_color(245, 158, 11)
        self.cell(66, 6, 'Corporate Profile', align='R')
        self.ln(14)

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
    pdf.rect(12, y, 186, 8, 'F')
    pdf.line(12, y, 12, y + 8)
    pdf.set_xy(16, y + 1.5)
    pdf.set_font('Helvetica', 'B', 11)
    pdf.set_text_color(11, 31, 58)
    pdf.cell(178, 5, _safe(title))
    pdf.set_xy(12, y + 11)
    pdf.set_text_color(17, 24, 39)


def build_company_profile_pdf_bytes():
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

    pdf = CompanyProfilePDF()
    pdf.set_auto_page_break(auto=True, margin=16)

    # --- Cover Page ---
    pdf.add_page()
    pdf.set_fill_color(11, 31, 58)
    pdf.rect(0, 0, 210, 115, 'F')
    pdf.set_fill_color(245, 158, 11)
    pdf.rect(0, 115, 210, 3, 'F')

    logo_path = Path(settings.BASE_DIR) / 'media' / 'logos' / 'anuj-construction-logo.png'
    if site.company_logo and Path(site.company_logo.path).exists():
        logo_path = Path(site.company_logo.path)
    if logo_path.exists():
        try:
            pdf.image(str(logo_path), x=14, y=14, h=28)
        except Exception:
            pass

    pdf.set_xy(14, 52)
    pdf.set_text_color(245, 158, 11)
    pdf.set_font('Helvetica', 'B', 10)
    pdf.cell(0, 6, _safe(site.company_positioning.upper()))
    pdf.ln(7)
    pdf.set_x(14)
    pdf.set_text_color(255, 255, 255)
    pdf.set_font('Helvetica', 'B', 24)
    pdf.cell(0, 11, _safe(site.company_name))
    pdf.ln(11)
    pdf.set_x(14)
    pdf.set_font('Helvetica', '', 12)
    pdf.set_text_color(203, 213, 225)
    pdf.cell(0, 7, _safe(site.tagline))

    pdf.set_xy(14, 130)
    pdf.set_text_color(11, 31, 58)
    pdf.set_font('Helvetica', 'B', 13)
    pdf.cell(0, 8, 'CORPORATE CAPABILITY & VENDOR QUALIFICATION DOSSIER')
    pdf.ln(9)
    pdf.set_font('Helvetica', '', 10)
    pdf.set_text_color(55, 65, 81)
    pdf.multi_cell(182, 5.5, _safe(site.hero_description))
    pdf.ln(5)

    # Verified Fact Table
    office_line = (
        site.office_address
        if site.show_full_address_publicly and site.office_address
        else site.registered_office_summary
    )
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
    for label, val in facts:
        pdf.set_font('Helvetica', 'B', 9)
        pdf.set_text_color(11, 31, 58)
        pdf.cell(52, 6.5, _safe(label), border=1)
        pdf.set_font('Helvetica', '', 9)
        pdf.set_text_color(17, 24, 39)
        pdf.cell(130, 6.5, _safe(val), border=1)
        pdf.ln()

    # --- Page 2: Introduction, Core Services & Contracting Models ---
    pdf.add_page()
    _section_heading(pdf, '1. Company Introduction & Execution Overview')
    pdf.set_font('Helvetica', '', 9.5)
    pdf.multi_cell(
        186,
        5.5,
        _safe(
            'Established in 2023, Anuj Construction is an infrastructure execution and '
            'subcontracting firm serving Uttar Pradesh, India. In 2023, the firm worked with '
            'EMS Limited and began its field contracting journey in May 2023 in Mirzapur '
            '(completed on 4 Feb 2024). Currently, Anuj Construction is executing 600 mm and '
            '800 mm diameter pipeline works in Ayodhya, Uttar Pradesh.'
        ),
    )

    _section_heading(pdf, '2. Core Services & Technical Scope')
    for svc in services:
        pdf.set_font('Helvetica', 'B', 9.5)
        pdf.set_text_color(11, 31, 58)
        pdf.cell(0, 6, _safe(f'* {svc.title}'))
        pdf.ln(5.5)
        pdf.set_font('Helvetica', '', 9)
        pdf.set_text_color(55, 65, 81)
        pdf.multi_cell(184, 5, _safe(svc.short_description))
        pdf.ln(1.5)

    if contract_models:
        _section_heading(pdf, '3. Available Contracting Models')
        for cm in contract_models:
            pdf.set_font('Helvetica', 'B', 9.5)
            pdf.set_text_color(11, 31, 58)
            pdf.cell(0, 6, _safe(f'* {cm.title}'))
            pdf.ln(5)
            pdf.set_font('Helvetica', '', 9)
            pdf.set_text_color(55, 65, 81)
            pdf.multi_cell(184, 5, _safe(cm.description))
            pdf.ln(1)

    # --- Page 3: Project Portfolio & Execution Capabilities ---
    pdf.add_page()
    _section_heading(pdf, '4. Documented Project Execution Experience')
    for proj in projects:
        pdf.set_font('Helvetica', 'B', 10)
        pdf.set_text_color(11, 31, 58)
        pdf.cell(0, 6, _safe(f'{proj.title} [{proj.get_status_display()}]'))
        pdf.ln(6)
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
        pdf.multi_cell(184, 5, _safe(' | '.join(meta_parts)))
        pdf.multi_cell(184, 5, _safe(proj.description))
        if proj.manhole_works_summary:
            pdf.multi_cell(184, 5, _safe(f'Manhole Activities: {proj.manhole_works_summary}'))
        pdf.ln(3)

    if capabilities:
        _section_heading(pdf, '5. Technical & Execution Capabilities')
        for cap in capabilities:
            pdf.set_font('Helvetica', 'B', 9)
            pdf.set_text_color(11, 31, 58)
            pdf.cell(0, 5.5, _safe(f'* {cap.title} ({cap.category})'))
            pdf.ln(5)
            pdf.set_font('Helvetica', '', 8.8)
            pdf.set_text_color(55, 65, 81)
            pdf.multi_cell(184, 4.8, _safe(cap.summary))
            pdf.ln(1)

    # --- Page 4: Plant, Machinery, Manpower, Materials, QHSE & Credentials ---
    pdf.add_page()
    _section_heading(pdf, '6. Plant, Machinery & Manpower Resources')
    for res in resources:
        line = f'* {res.name} - Ownership: {res.get_ownership_status_display()} | Availability: {res.get_availability_status_display()}'
        if res.quantity_or_capacity:
            line += f' | {res.quantity_or_capacity}'
        pdf.set_font('Helvetica', '', 9)
        pdf.multi_cell(184, 5, _safe(line))

    _section_heading(pdf, '7. Construction Material Supply Catalog')
    mat_names = ', '.join(m.name for m in materials)
    pdf.set_font('Helvetica', '', 9)
    pdf.multi_cell(184, 5.2, _safe(mat_names))

    _section_heading(pdf, '8. Quality, Health, Safety & Environment (QHSE)')
    pdf.set_font('Helvetica', '', 9)
    pdf.multi_cell(
        184,
        5,
        _safe(
            'Anuj Construction enforces site barricading, mandatory PPE compliance, controlled '
            'trench shoring, confined-space manhole safety checks, line-and-level inspection, '
            'and graded material verification in alignment with principal contractor requirements.'
        ),
    )

    _section_heading(pdf, '9. Corporate Registrations, Statutory Credentials & Site Photos')
    reg_lines = []
    if site.show_gst_publicly and site.gstin:
        reg_lines.append(
            f'* GST Registration: GSTIN {site.gstin} | Trade Name: {site.gst_trade_name} | Legal Name: {site.gst_legal_name} | '
            f'Type: {site.gst_registration_type} | State: {site.gst_state} ({site.gst_jurisdiction}) | Registered: {site.gst_registration_date}'
        )
    if site.show_udyam_publicly and site.udyam_number:
        reg_lines.append(
            f'* MSME / Udyam Registration: {site.udyam_number} | Classification: {site.udyam_classification} '
            f'(FY {site.udyam_classification_year}, Certificate Date: {site.udyam_classification_date or "14 December 2026"}) | Registered: {site.udyam_registration_date}'
        )
    for line in reg_lines:
        pdf.set_font('Helvetica', 'B', 8.8)
        pdf.set_text_color(11, 31, 58)
        pdf.multi_cell(184, 5, _safe(line))
        pdf.ln(1)

    if site.show_udyam_publicly and site.registered_nic_activities:
        pdf.set_font('Helvetica', 'B', 9)
        pdf.set_text_color(11, 31, 58)
        pdf.cell(0, 6, 'Officially Listed Udyam NIC Business Activities:')
        pdf.ln(5.5)
        pdf.set_font('Helvetica', '', 8.8)
        pdf.set_text_color(17, 24, 39)
        for act in site.registered_nic_activities:
            code = act.get('code', '')
            desc = act.get('activity', '')
            if code or desc:
                pdf.multi_cell(184, 4.8, _safe(f'  - NIC {code}: {desc}'))
        pdf.ln(2)

    if certs:
        for c in certs:
            pdf.set_font('Helvetica', '', 9)
            pdf.set_text_color(17, 24, 39)
            pdf.multi_cell(
                184,
                5,
                _safe(f'* {c.title}: {c.registration_number or "Verified"} ({c.issuing_authority})'),
            )
    else:
        pdf.set_font('Helvetica', '', 9)
        pdf.multi_cell(
            184,
            5,
            'Additional statutory records, work orders, and completion certificates are shared upon formal EPC vendor registration request.',
        )

    if real_photos:
        pdf.ln(3)
        x_pos = 14
        y_pos = pdf.get_y()
        for ph in real_photos[:2]:
            if ph.image and Path(ph.image.path).exists() and y_pos < 235:
                try:
                    pdf.image(str(ph.image.path), x=x_pos, y=y_pos, w=86)
                    x_pos += 94
                except Exception:
                    pass

    _section_heading(pdf, '10. Contact Information & Registered Office')
    contact_lines = [
        f'Trade Name: {site.company_name} (Legal Name: {site.legal_name or "ANUJ"})',
        f'Official Website Email: {site.email or "anujconstruction0@gmail.com"}',
        f'Registered Office: {office_line}',
        f'Operating Region: {site.operating_state or "Uttar Pradesh"}, {site.country or "India"}',
    ]
    if site.show_phone_publicly and site.phone_number:
        contact_lines.append(f'Telephone: {site.phone_number}')
    pdf.set_font('Helvetica', '', 9.5)
    for cl in contact_lines:
        pdf.cell(0, 5.5, _safe(cl))
        pdf.ln(5.5)

    out = io.BytesIO()
    pdf.output(out)
    return out.getvalue()
