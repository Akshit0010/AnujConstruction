"""Root URL configuration for ANUJ CONSTRUCTION."""

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

from core.views import robots_txt, sitemap_xml

admin.site.site_header = 'ANUJ CONSTRUCTION — Administration'
admin.site.site_title = 'ANUJ CONSTRUCTION Admin'
admin.site.index_title = 'Infrastructure Operations & Content Management'

urlpatterns = [
    path('django-admin/', admin.site.urls),
    path('api/', include('core.urls')),
    path('sitemap.xml', sitemap_xml, name='sitemap-xml'),
    path('robots.txt', robots_txt, name='robots-txt'),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
