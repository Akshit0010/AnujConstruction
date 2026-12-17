"""Management command to verify .env loading, Gmail STARTTLS connection, and auth."""

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError

from core.email_service import sanitize_smtp_error, verify_smtp_connection


class Command(BaseCommand):
    help = 'Verify .env SMTP configuration, STARTTLS handshake, and authentication.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--send-test',
            action='store_true',
            help='Send a real test email to ENQUIRY_RECIPIENT_EMAIL after auth succeeds.',
        )

    def handle(self, *args, **options):
        loaded = getattr(settings, 'LOADED_ENV_FILES', [])
        self.stdout.write(f'Loaded .env files: {loaded or "None found"}')
        self.stdout.write(f'EMAIL_BACKEND:     {settings.EMAIL_BACKEND}')
        self.stdout.write(f'EMAIL_HOST:        {settings.EMAIL_HOST}')
        self.stdout.write(f'EMAIL_PORT:        {settings.EMAIL_PORT}')
        self.stdout.write(f'EMAIL_USE_TLS:     {settings.EMAIL_USE_TLS}')
        self.stdout.write(f'EMAIL_HOST_USER:   {settings.EMAIL_HOST_USER or "(not set)"}')
        self.stdout.write(
            f'EMAIL_PASSWORD:    {"(configured)" if settings.EMAIL_HOST_PASSWORD else "(NOT SET)"}'
        )
        self.stdout.write(f'RECIPIENT:         {settings.ENQUIRY_RECIPIENT_EMAIL}')

        target = settings.ENQUIRY_RECIPIENT_EMAIL if options['send_test'] else None
        try:
            result = verify_smtp_connection(send_test_to=target)
        except Exception as exc:
            raise CommandError(f'SMTP verification failed: {sanitize_smtp_error(exc)}') from exc

        self.stdout.write(self.style.SUCCESS(f'SMTP authentication succeeded: {result}'))

