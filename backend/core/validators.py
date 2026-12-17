"""Server-side file upload validators for images, PDFs, BOQ documents, and resumes."""

import os
from django.core.exceptions import ValidationError
from PIL import Image

IMAGE_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.webp'}
VIDEO_EXTENSIONS = {'.mp4', '.mov', '.avi', '.webm', '.mkv', '.flv', '.wmv', '.m4v'}
RESUME_EXTENSIONS = {'.pdf', '.doc', '.docx'}
DOCUMENT_EXTENSIONS = {'.pdf', '.jpg', '.jpeg', '.png'}
BOQ_EXTENSIONS = {'.pdf', '.xlsx', '.xls', '.docx', '.doc'}

MAX_IMAGE_SIZE_MB = 8
MAX_RESUME_SIZE_MB = 5
MAX_PDF_SIZE_MB = 15
MAX_BOQ_SIZE_MB = 15


def _validate_size(file_obj, max_mb):
    if file_obj.size > max_mb * 1024 * 1024:
        raise ValidationError(f'File size must not exceed {max_mb} MB.')


def validate_image_file(file_obj):
    """Validate uploaded image extension, size, and integrity via Pillow. Videos are strictly blocked."""
    ext = os.path.splitext(file_obj.name)[1].lower()
    if ext in VIDEO_EXTENSIONS:
        raise ValidationError(
            'Video uploads are disabled. Only JPG, JPEG, PNG, and WEBP photographs are permitted.'
        )
    if ext not in IMAGE_EXTENSIONS:
        raise ValidationError('Only JPG, JPEG, PNG, and WEBP photograph files are permitted.')
    _validate_size(file_obj, MAX_IMAGE_SIZE_MB)
    try:
        pos = file_obj.tell()
        img = Image.open(file_obj)
        img.verify()
        file_obj.seek(pos)
    except Exception as exc:
        raise ValidationError('Uploaded file is not a valid or uncorrupted image.') from exc


def validate_resume_file(file_obj):
    """Validate candidate resume extension and size."""
    ext = os.path.splitext(file_obj.name)[1].lower()
    if ext not in RESUME_EXTENSIONS:
        raise ValidationError('Resume must be a PDF, DOC, or DOCX file.')
    _validate_size(file_obj, MAX_RESUME_SIZE_MB)


def validate_pdf_file(file_obj):
    """Validate PDF document extension, header magic bytes, and size."""
    ext = os.path.splitext(file_obj.name)[1].lower()
    if ext != '.pdf':
        raise ValidationError('Only PDF documents are permitted.')
    _validate_size(file_obj, MAX_PDF_SIZE_MB)
    pos = file_obj.tell()
    header = file_obj.read(5)
    file_obj.seek(pos)
    if header != b'%PDF-':
        raise ValidationError('Uploaded file does not appear to be a valid PDF document.')


def validate_credential_document(file_obj):
    """Validate registration/certificate document (PDF or image)."""
    ext = os.path.splitext(file_obj.name)[1].lower()
    if ext not in DOCUMENT_EXTENSIONS:
        raise ValidationError('Credential documents must be PDF, JPG, JPEG, or PNG.')
    if ext == '.pdf':
        validate_pdf_file(file_obj)
    else:
        validate_image_file(file_obj)


def validate_boq_document(file_obj):
    """Validate BOQ or tender attachment (PDF, XLSX, XLS, DOCX, DOC) up to 15 MB."""
    ext = os.path.splitext(file_obj.name)[1].lower()
    if ext not in BOQ_EXTENSIONS:
        raise ValidationError('BOQ / Tender uploads must be PDF, XLSX, XLS, DOCX, or DOC.')
    _validate_size(file_obj, MAX_BOQ_SIZE_MB)
    if ext == '.pdf':
        pos = file_obj.tell()
        header = file_obj.read(5)
        file_obj.seek(pos)
        if header != b'%PDF-':
            raise ValidationError('Uploaded PDF file does not appear to be valid.')
