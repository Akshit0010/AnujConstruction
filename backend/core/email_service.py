"""Server-side SMTP verification, notification, and client acknowledgement service."""

import logging
import os
import smtplib
from django.conf import settings
from django.core.mail import EmailMultiAlternatives, send_mail
from django.utils import timezone
from django.utils.html import escape

logger = logging.getLogger('core.email')


def sanitize_smtp_error(exc):
    """Return a clean error message guaranteed not to leak SMTP passwords."""
    msg = str(exc)
    pwd = getattr(settings, 'EMAIL_HOST_PASSWORD', '')
    if pwd:
        msg = msg.replace(pwd, '***')
    return msg


def smtp_is_configured():
    """Return True when email delivery credentials are configured."""
    return (
        settings.EMAIL_BACKEND in (
            'django.core.mail.backends.smtp.EmailBackend',
            'django.core.mail.backends.locmem.EmailBackend',
        )
        and bool(settings.EMAIL_HOST_USER)
        and bool(settings.EMAIL_HOST_PASSWORD)
    )


def verify_smtp_connection(send_test_to=None):
    """
    Verify SMTP TCP connection, STARTTLS handshake, and authentication.
    Optionally sends a real test email when `send_test_to` is provided.
    Raises RuntimeError / smtplib.SMTPException on configuration or auth failure.
    """
    if not settings.EMAIL_HOST_USER or not settings.EMAIL_HOST_PASSWORD:
        raise RuntimeError(
            'EMAIL_HOST_USER or EMAIL_HOST_PASSWORD is missing in environment (.env).'
        )

    host = settings.EMAIL_HOST
    port = settings.EMAIL_PORT
    timeout = getattr(settings, 'EMAIL_TIMEOUT', 15)

    with smtplib.SMTP(host, port, timeout=timeout) as server:
        server.ehlo()
        if settings.EMAIL_USE_TLS:
            server.starttls()
            server.ehlo()
        server.login(settings.EMAIL_HOST_USER, settings.EMAIL_HOST_PASSWORD)

    if send_test_to:
        send_mail(
            subject='SMTP Test — ANUJ CONSTRUCTION Website',
            message=(
                'This is a real SMTP verification test email from the ANUJ CONSTRUCTION '
                f'backend ({host}:{port}, STARTTLS={settings.EMAIL_USE_TLS}).'
            ),
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[send_test_to],
            fail_silently=False,
        )
        logger.info('Sent SMTP verification test email to %s via %s:%s', send_test_to, host, port)

    return {
        'host': host,
        'port': port,
        'use_tls': settings.EMAIL_USE_TLS,
        'user': settings.EMAIL_HOST_USER,
        'recipient': settings.ENQUIRY_RECIPIENT_EMAIL,
        'test_email_sent_to': send_test_to or '',
    }


def send_enquiry_emails(enquiry):
    """
    Send business enquiry / tender notification to ANUJ CONSTRUCTION and an automatic
    acknowledgement email to the submitting client.

    Returns a dict: {'notification_sent': bool, 'acknowledgement_sent': bool, 'mode': str}
    Raises RuntimeError / smtplib.SMTPException if SMTP fails.
    """
    submitted_ist = timezone.localtime(enquiry.created_at).strftime('%d %b %Y, %I:%M %p IST')
    recipient = settings.ENQUIRY_RECIPIENT_EMAIL or 'anujconstruction0@gmail.com'
    scope_text = enquiry.estimated_quantity_scope or 'Not specified'
    company_text = enquiry.company_name or 'Not specified'
    enquiry_kind = enquiry.get_enquiry_type_display()

    extra_rows = [
        ('Enquiry Type', enquiry_kind),
        ('Client Name', enquiry.full_name),
        ('Designation', enquiry.designation),
        ('Company Name', company_text),
        ('Phone Number', enquiry.phone_number),
        ('Email Address', enquiry.email),
        ('Project Name', enquiry.project_name),
        ('Project Location', enquiry.project_location),
        ('Tender / RFQ Ref', enquiry.tender_reference),
        ('Type of Work', enquiry.required_service),
        ('Contract Model', enquiry.contract_model),
        ('Pipeline Diameter', enquiry.pipeline_diameter),
        ('Est. Pipeline Length', enquiry.estimated_pipeline_length),
        ('Est. Manholes', enquiry.estimated_manholes),
        ('Mobilization Date', enquiry.expected_mobilization_date),
        ('Bid Deadline', enquiry.bid_submission_deadline),
        ('Scope / Quantity', scope_text),
        (
            'BOQ / Tender File',
            os.path.basename(enquiry.boq_document.name) if enquiry.boq_document else '',
        ),
    ]
    populated_rows = [(k, v) for k, v in extra_rows if v]

    admin_subject = (
        f'[{enquiry_kind} #{enquiry.id}] {enquiry.required_service} - '
        f'{enquiry.company_name or enquiry.full_name}'
    )
    text_lines = '\n'.join(f'{k}: {v}' for k, v in populated_rows)
    admin_text = (
        f'New B2B Enquiry received on ANUJ CONSTRUCTION website.\n\n'
        f'Enquiry Reference: #{enquiry.id}\n'
        f'Submission Date:   {submitted_ist}\n'
        f'{text_lines}\n\n'
        f'Message / Scope:\n{enquiry.message}\n'
    )
    html_rows = ''.join(
        f'<tr><td style="padding: 7px 0; color: #64748b; width: 175px;"><strong>{escape(k)}</strong></td>'
        f'<td style="padding: 7px 0;">{escape(str(v))}</td></tr>'
        for k, v in populated_rows
    )
    admin_html = f"""
    <div style="font-family: Arial, sans-serif; color: #111827; max-width: 660px; margin: 0 auto; border: 1px solid #e5e7eb;">
      <div style="background-color: #0B1F3A; color: #ffffff; padding: 20px 24px; border-bottom: 4px solid #F59E0B;">
        <h2 style="margin: 0; font-size: 18px;">ANUJ CONSTRUCTION — {escape(enquiry_kind)} #{enquiry.id}</h2>
        <p style="margin: 6px 0 0; font-size: 12px; color: #cbd5e1;">Submitted on {escape(submitted_ist)}</p>
      </div>
      <div style="padding: 24px; background-color: #ffffff;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          {html_rows}
        </table>
        <div style="margin-top: 18px; padding: 14px; background-color: #F4F6F8; border-left: 3px solid #0B1F3A;">
          <strong style="font-size: 13px; color: #0B1F3A;">Scope of Work / Message:</strong>
          <p style="margin: 8px 0 0; font-size: 14px; white-space: pre-line;">{escape(enquiry.message)}</p>
        </div>
      </div>
    </div>
    """

    admin_msg = EmailMultiAlternatives(
        subject=admin_subject,
        body=admin_text,
        from_email=settings.DEFAULT_FROM_EMAIL,
        to=[recipient],
        reply_to=[enquiry.email],
    )
    admin_msg.attach_alternative(admin_html, 'text/html')
    admin_msg.send(fail_silently=False)

    # Automatic acknowledgement email to client
    ack_subject = f'Enquiry Received (Ref #{enquiry.id}) — ANUJ CONSTRUCTION'
    ack_text = (
        f'Dear {enquiry.full_name},\n\n'
        f'Thank you for contacting ANUJ CONSTRUCTION.\n\n'
        f'We have received your {enquiry_kind.lower()} and logged it under reference #{enquiry.id}.\n'
        f'Summary of your submission:\n'
        f'- Type of Work:     {enquiry.required_service}\n'
        f'- Project Location: {enquiry.project_location}\n'
        f'- Scope / Quantity: {scope_text}\n'
        f'- Submitted On:     {submitted_ist}\n\n'
        f'Our engineering and contracting desk will review your requirements and respond shortly.\n\n'
        f'Warm regards,\n'
        f'ANUJ CONSTRUCTION\n'
        f'Infrastructure Execution & Subcontracting Partner\n'
        f'Building Infrastructure. Engineering Progress.\n'
    )
    ack_html = f"""
    <div style="font-family: Arial, sans-serif; color: #111827; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb;">
      <div style="background-color: #0B1F3A; color: #ffffff; padding: 20px 24px; border-bottom: 4px solid #F59E0B;">
        <h2 style="margin: 0; font-size: 18px;">ANUJ CONSTRUCTION</h2>
        <p style="margin: 4px 0 0; font-size: 12px; color: #F59E0B;">Building Infrastructure. Engineering Progress.</p>
      </div>
      <div style="padding: 24px; background-color: #ffffff; font-size: 14px; line-height: 1.6;">
        <p>Dear {escape(enquiry.full_name)},</p>
        <p>Thank you for contacting <strong>ANUJ CONSTRUCTION</strong>. Your submission has been received and recorded under reference <strong>#{enquiry.id}</strong>.</p>
        <div style="background-color: #F4F6F8; padding: 14px; border-left: 3px solid #F59E0B; margin: 16px 0;">
          <p style="margin: 4px 0;"><strong>Type of Work:</strong> {escape(enquiry.required_service)}</p>
          <p style="margin: 4px 0;"><strong>Project Location:</strong> {escape(enquiry.project_location)}</p>
          <p style="margin: 4px 0;"><strong>Scope / Quantity:</strong> {escape(scope_text)}</p>
          <p style="margin: 4px 0;"><strong>Submitted On:</strong> {escape(submitted_ist)}</p>
        </div>
        <p>Our contracting and estimation desk will review your package and respond shortly.</p>
        <p style="margin-top: 20px;">Warm regards,<br/><strong>ANUJ CONSTRUCTION</strong></p>
      </div>
    </div>
    """

    ack_msg = EmailMultiAlternatives(
        subject=ack_subject,
        body=ack_text,
        from_email=settings.DEFAULT_FROM_EMAIL,
        to=[enquiry.email],
        reply_to=[recipient],
    )
    ack_msg.attach_alternative(ack_html, 'text/html')
    ack_sent = True
    try:
        ack_msg.send(fail_silently=False)
    except Exception as exc:
        ack_sent = False
        logger.warning(
            'Client acknowledgement email failed for enquiry #%s: %s',
            enquiry.id,
            sanitize_smtp_error(exc),
        )

    mode = (
        'smtp'
        if smtp_is_configured()
        else 'locmem'
        if 'locmem' in settings.EMAIL_BACKEND
        else 'console'
    )
    logger.info(
        'Enquiry #%s email dispatch finished (mode=%s, admin_sent=True, client_ack=%s)',
        enquiry.id,
        mode,
        ack_sent,
    )
    return {
        'notification_sent': True,
        'acknowledgement_sent': ack_sent,
        'mode': mode,
    }
