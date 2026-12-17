# ANUJ CONSTRUCTION — Corporate Infrastructure Website

**Tagline:** Building Infrastructure. Delivering Excellence.  
**Firm Type:** Proprietorship Firm (Established 2023, India)  
**Core Specializations:** Sewer Pipeline Construction, Water Supply Pipeline Construction, and Construction Material Supply.

---

## Architecture & Tech Stack

- **Frontend:** React.js + Vite, Tailwind CSS v4, Framer Motion, Lucide React, React Router DOM
- **Backend:** Python 3.13, Django 5, Django REST Framework, Pillow, WhiteNoise, Gunicorn
- **Database:** SQLite (local development) / PostgreSQL 16 (production)
- **Administration:** Custom-authenticated Admin Dashboard at `/admin/` + Branded Django Admin at `/django-admin/`
- **Deployment:** Docker, Docker Compose, Nginx reverse proxy, Let's Encrypt HTTPS, GitHub Actions CI/CD

---

## Project Structure

```text
├── backend/                  # Django + DRF backend
│   ├── config/               # Settings, WSGI/ASGI, URL routing
│   ├── core/                 # Models, APIs, Admin, Validators, Seed command, Tests
│   ├── Dockerfile
│   ├── entrypoint.sh
│   └── requirements.txt
├── frontend/                 # React + Vite SPA
│   ├── public/images/        # Infrastructure & pipeline visual assets
│   ├── src/
│   │   ├── api/              # API client & authenticated file downloads
│   │   ├── components/       # Navbar, Footer, EnquiryForm, SeoHead, FloatingContactBar
│   │   ├── context/          # Site settings & admin auth context
│   │   └── pages/            # Public pages + /admin/ dashboard tabs
│   ├── Dockerfile
│   └── nginx.conf
├── nginx/nginx.conf          # Production reverse proxy configuration
├── .github/workflows/ci-cd.yml
├── docker-compose.yml
└── .env.example
```

---

## 1. Local Windows Development Setup

### Backend (Django + SQLite)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements.txt
.\.venv\Scripts\python manage.py migrate
.\.venv\Scripts\python manage.py seed_initial_data
.\.venv\Scripts\python manage.py createsuperuser
.\.venv\Scripts\python manage.py runserver 8000
```

### Frontend (React + Vite)

In a second PowerShell terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Vite automatically proxies `/api`, `/media`, `/django-admin`, `/sitemap.xml`, and `/robots.txt` to `http://127.0.0.1:8000`.

### Running Tests

```powershell
cd backend
.\.venv\Scripts\python manage.py test core
```

---

## Email & Business Enquiry Configuration (Gmail SMTP / Production)

Every enquiry submitted via the **Request a Quote / Business Enquiry** form (`POST /api/enquiries/`):
1. Validates fields, phone format, spam honeypot (`website`), and per-IP rate limits (`15/hour`).
2. Persists the enquiry in `BusinessEnquiry` (accessible in `/admin/` and `/django-admin/`, with CSV export).
3. Sends an HTML + plain-text notification email with `Reply-To` set to the client's email to `ENQUIRY_RECIPIENT_EMAIL` (default `anujconstruction0@gmail.com`).
4. Sends an automatic acknowledgement email to the client with their reference ID and submission summary.

### Setting Up Gmail SMTP (Recommended)

1. Enable **2-Step Verification** on the Google account (`anujconstruction0@gmail.com`).
2. Visit Google Account **Security -> App Passwords**, generate a 16-character App Password for `Mail`.
3. For **local Windows development**, copy `backend\.env.example` to `backend\.env`:
   ```ini
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USE_TLS=True
   EMAIL_HOST_USER=anujconstruction0@gmail.com
   EMAIL_HOST_PASSWORD=your-16-char-app-password
   DEFAULT_FROM_EMAIL=ANUJ CONSTRUCTION <anujconstruction0@gmail.com>
   ENQUIRY_RECIPIENT_EMAIL=anujconstruction0@gmail.com
   ```
4. For **Docker / production**, put the exact same variables in the root `.env` file (referenced by `docker-compose.yml`).
5. Restart the backend server (`runserver` or `docker compose up -d --build`).

### Testing the Enquiry Form

1. Open `http://localhost:5173/contact` (or the homepage Business Partnership form).
2. Submit a valid enquiry with a test client email address you can check.
3. Confirm:
   - The UI displays **Business Enquiry Received (Ref #...)** only after the backend returns HTTP `201`.
   - `anujconstruction0@gmail.com` receives the formatted notification email.
   - The client email address receives the automatic acknowledgement email.
   - The enquiry appears in `http://localhost:5173/admin/` -> **Business Enquiries** with an **Email Sent** badge and is included in **Export CSV**.

---

## 2. Docker Compose Production Deployment

1. Copy `.env.example` to `.env` and populate strong secrets (`DJANGO_SECRET_KEY`, `POSTGRES_PASSWORD`, `DJANGO_ALLOWED_HOSTS`, `SITE_BASE_URL`, etc.):

```bash
cp .env.example .env
```

2. Build and start the full stack (`PostgreSQL + Django/Gunicorn + React/Nginx`):

```bash
docker compose up -d --build
```

3. Create an administrator account inside the running backend container:

```bash
docker compose exec backend python manage.py createsuperuser
```

4. Access the website on `http://localhost/` and the Admin Dashboard on `http://localhost/admin/`.

---

## 3. AWS EC2 (Ubuntu 24.04 LTS) Deployment

1. Launch an Ubuntu EC2 instance (`t3.small` or larger) with Security Group inbound rules allowing **TCP 22 (SSH)**, **TCP 80 (HTTP)**, and **TCP 443 (HTTPS)**.
2. SSH into the server and install Docker & Docker Compose plugin:

```bash
sudo apt-get update && sudo apt-get install -y docker.io docker-compose-v2 git
sudo usermod -aG docker $USER
newgrp docker
```

3. Clone the repository, configure `.env` with your EC2 domain/IP, and start services:

```bash
git clone <your-repo-url> anuj-construction
cd anuj-construction
cp .env.example .env
nano .env
docker compose up -d --build
docker compose exec backend python manage.py createsuperuser
```

---

## 4. Custom Domain (`anujconstruction.in`) & HTTPS (Let's Encrypt)

1. In your **DomainIndia** DNS panel (`Manage DNS`), point two `A` records (`anujconstruction.in` / `@` and `www`) to your server's public IPv4 address.
2. Temporarily obtain an SSL certificate using Certbot with the webroot mapped to `certbot_www`:

```bash
docker run --rm -it \
  -v $(pwd)/certbot_www:/var/www/certbot \
  -v $(pwd)/certbot_certs:/etc/letsencrypt \
  certbot/certbot certonly --webroot \
  -w /var/www/certbot \
  -d anujconstruction.in -d www.anujconstruction.in \
  --email anujconstruction0@gmail.com --agree-tos --no-eff-email
```

*(Ensure `certbot_www` and `certbot_certs` mount paths match your Docker volume setup or bind mounts.)*

3. Uncomment the `443 ssl` block in `nginx/nginx.conf` (already pre-configured for `anujconstruction.in` and `www.anujconstruction.in`), update `.env` (`SECURE_COOKIES=True`, `SITE_BASE_URL=https://anujconstruction.in`), and reload Nginx:

```bash
docker compose up -d
docker compose exec nginx nginx -s reload
```

---

## 5. Data Persistence & Backup Instructions

Persistent Docker volumes store:
- `postgres_data` — PostgreSQL database
- `media_data` — Public logos, hero banners, service/project/gallery photos, company profile PDF
- `private_media_data` — Restricted candidate resumes and credential documents

### Backup PostgreSQL & Uploaded Media

```bash
# 1. PostgreSQL dump
docker compose exec -T db pg_dump -U anuj_admin anuj_construction > backup_$(date +%F).sql

# 2. Archive public & private uploaded media
docker run --rm \
  -v anuj_construction_media_data:/media:ro \
  -v anuj_construction_private_media_data:/private_media:ro \
  -v $(pwd):/backup \
  alpine tar czf /backup/media_backup_$(date +%F).tar.gz /media /private_media
```

### Restore PostgreSQL

```bash
cat backup_YYYY-MM-DD.sql | docker compose exec -T db psql -U anuj_admin -d anuj_construction
```

---

## Security Highlights

- Authentication & `IsAdminUser` permission enforcement on all `/api/admin/*` endpoints.
- Candidate resumes (`private_media/resumes/`) and unapproved credential files (`private_media/certifications/`) are stored outside public `/media/` and served strictly through authenticated admin download views.
- Rate limiting (`ScopedRateThrottle`) on public enquiry/application submissions and admin login.
- Server-side file extension, magic-byte PDF, and Pillow image integrity validation.
- CSRF protection, production HSTS/secure cookie toggles, and environment-driven secrets.

