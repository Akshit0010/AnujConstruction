"""Custom DRF throttle classes for public forms and login endpoints."""

from rest_framework.throttling import ScopedRateThrottle


class PublicFormThrottle(ScopedRateThrottle):
    scope = 'public_form'


class AdminLoginThrottle(ScopedRateThrottle):
    scope = 'admin_login'

