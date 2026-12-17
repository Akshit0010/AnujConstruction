const API_ORIGIN = (import.meta.env.VITE_API_ORIGIN || '').replace(/\/+$/, '');
const API_BASE = `${API_ORIGIN}/api`;

export function resolveMediaUrl(url) {
  if (!url || !API_ORIGIN) return url;
  if (url.startsWith('/api/') || url.startsWith('/media/')) {
    return `${API_ORIGIN}${url}`;
  }
  return url;
}

const TOKEN_KEY = 'anuj_admin_token';

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

function getCookie(name) {
  const match = document.cookie.match(new RegExp(`(^| )${name}=([^;]+)`));
  return match ? decodeURIComponent(match[2]) : '';
}

async function request(path, options = {}) {
  const { method = 'GET', body, isMultipart = false, auth = false } = options;
  const headers = {};

  if (!isMultipart && body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const csrfToken = getCookie('csrftoken');
  if (csrfToken) {
    headers['X-CSRFToken'] = csrfToken;
  }

  if (auth) {
    const token = getAuthToken();
    if (token) {
      headers.Authorization = `Token ${token}`;
    }
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    credentials: 'include',
    body: body === undefined ? undefined : isMultipart ? body : JSON.stringify(body),
  });

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    const text = await response.text();
    const err = new Error(
      response.ok ? 'Expected JSON response from API' : 'Request failed'
    );
    err.status = response.status;
    err.data = text;
    throw err;
  }
  const data = await response.json();

  if (!response.ok) {
    const err = new Error(
      typeof data === 'object' && data !== null
        ? data.detail || Object.values(data).flat().join(' ') || 'Request failed'
        : 'Request failed'
    );
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

export const api = {
  // Public endpoints
  ensureCsrf: () => request('/csrf/'),
  getSettings: () => request('/settings/'),
  getServices: () => request('/services/'),
  getService: (slug) => request(`/services/${slug}/`),
  getProjects: (statusFilter = '') =>
    request(`/projects/${statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : ''}`),
  getProject: (slug) => request(`/projects/${slug}/`),
  getGallery: ({ project = '', category = '', heroSlider = false } = {}) => {
    const params = new URLSearchParams();
    if (project) params.set('project', project);
    if (category) params.set('category', category);
    if (heroSlider) params.set('hero_slider', 'true');
    const qs = params.toString();
    return request(`/gallery/${qs ? `?${qs}` : ''}`);
  },
  getMaterials: () => request('/materials/'),
  getCapabilities: () => request('/capabilities/'),
  getContractModels: () => request('/contract-models/'),
  getResources: (type = '') =>
    request(`/resources/${type ? `?type=${encodeURIComponent(type)}` : ''}`),
  getClientReferences: () => request('/client-references/'),
  getCertifications: () => request('/certifications/'),
  getVacancies: (category = '') =>
    request(`/vacancies/${category ? `?category=${encodeURIComponent(category)}` : ''}`),
  submitApplication: (formData) =>
    request('/applications/', { method: 'POST', body: formData, isMultipart: true }),
  submitEnquiry: (payload, isMultipart = false) =>
    request('/enquiries/', { method: 'POST', body: payload, isMultipart }),

  // Admin authentication
  login: (credentials) =>
    request('/auth/login/', { method: 'POST', body: credentials }),
  logout: () => request('/auth/logout/', { method: 'POST', auth: true }),
  getMe: () => request('/auth/me/', { auth: true }),

  // Admin dashboard & management
  getAdminStats: () => request('/admin/stats/', { auth: true }),
  getAdminSettings: () => request('/admin/settings/', { auth: true }),
  updateAdminSettings: (payload, isMultipart = false) =>
    request('/admin/settings/', { method: 'PATCH', body: payload, isMultipart, auth: true }),

  // Projects & updates & photos
  getAdminProjects: () => request('/admin/projects/', { auth: true }),
  createProject: (payload, isMultipart = false) =>
    request('/admin/projects/', { method: 'POST', body: payload, isMultipart, auth: true }),
  updateProject: (id, payload, isMultipart = false) =>
    request(`/admin/projects/${id}/`, { method: 'PATCH', body: payload, isMultipart, auth: true }),
  deleteProject: (id) =>
    request(`/admin/projects/${id}/`, { method: 'DELETE', auth: true }),
  createProjectUpdate: (payload) =>
    request('/admin/project-updates/', { method: 'POST', body: payload, auth: true }),
  deleteProjectUpdate: (id) =>
    request(`/admin/project-updates/${id}/`, { method: 'DELETE', auth: true }),

  // Gallery
  getAdminGallery: () => request('/admin/gallery/', { auth: true }),
  uploadPhoto: (formData) =>
    request('/admin/gallery/', { method: 'POST', body: formData, isMultipart: true, auth: true }),
  updatePhoto: (id, payload, isMultipart = false) =>
    request(`/admin/gallery/${id}/`, { method: 'PATCH', body: payload, isMultipart, auth: true }),
  deletePhoto: (id) =>
    request(`/admin/gallery/${id}/`, { method: 'DELETE', auth: true }),

  // Services
  getAdminServices: () => request('/admin/services/', { auth: true }),
  createService: (payload, isMultipart = false) =>
    request('/admin/services/', { method: 'POST', body: payload, isMultipart, auth: true }),
  updateService: (id, payload, isMultipart = false) =>
    request(`/admin/services/${id}/`, { method: 'PATCH', body: payload, isMultipart, auth: true }),
  deleteService: (id) =>
    request(`/admin/services/${id}/`, { method: 'DELETE', auth: true }),

  // Materials
  getAdminMaterials: () => request('/admin/materials/', { auth: true }),
  createMaterial: (payload) =>
    request('/admin/materials/', { method: 'POST', body: payload, auth: true }),
  updateMaterial: (id, payload) =>
    request(`/admin/materials/${id}/`, { method: 'PATCH', body: payload, auth: true }),
  deleteMaterial: (id) =>
    request(`/admin/materials/${id}/`, { method: 'DELETE', auth: true }),

  // Technical Capabilities, Contract Models, Resources & Client References
  getAdminCapabilities: () => request('/admin/capabilities/', { auth: true }),
  createCapability: (payload) =>
    request('/admin/capabilities/', { method: 'POST', body: payload, auth: true }),
  updateCapability: (id, payload) =>
    request(`/admin/capabilities/${id}/`, { method: 'PATCH', body: payload, auth: true }),
  deleteCapability: (id) =>
    request(`/admin/capabilities/${id}/`, { method: 'DELETE', auth: true }),

  getAdminContractModels: () => request('/admin/contract-models/', { auth: true }),
  updateContractModel: (id, payload) =>
    request(`/admin/contract-models/${id}/`, { method: 'PATCH', body: payload, auth: true }),

  getAdminResources: () => request('/admin/resources/', { auth: true }),
  createResource: (payload) =>
    request('/admin/resources/', { method: 'POST', body: payload, auth: true }),
  updateResource: (id, payload) =>
    request(`/admin/resources/${id}/`, { method: 'PATCH', body: payload, auth: true }),
  deleteResource: (id) =>
    request(`/admin/resources/${id}/`, { method: 'DELETE', auth: true }),

  getAdminClientReferences: () => request('/admin/client-references/', { auth: true }),
  createClientReference: (payload) =>
    request('/admin/client-references/', { method: 'POST', body: payload, auth: true }),
  updateClientReference: (id, payload) =>
    request(`/admin/client-references/${id}/`, { method: 'PATCH', body: payload, auth: true }),
  deleteClientReference: (id) =>
    request(`/admin/client-references/${id}/`, { method: 'DELETE', auth: true }),

  // Enquiries
  getAdminEnquiries: () => request('/admin/enquiries/', { auth: true }),
  updateEnquiry: (id, payload) =>
    request(`/admin/enquiries/${id}/`, { method: 'PATCH', body: payload, auth: true }),
  deleteEnquiry: (id) =>
    request(`/admin/enquiries/${id}/`, { method: 'DELETE', auth: true }),
  retryEnquiryEmail: (id) =>
    request(`/admin/enquiries/${id}/retry-email/`, { method: 'POST', auth: true }),
  testAdminSmtp: () =>
    request('/admin/enquiries/test-smtp/', { method: 'POST', auth: true }),

  // Vacancies & Applications
  getAdminVacancies: () => request('/admin/vacancies/', { auth: true }),
  createVacancy: (payload) =>
    request('/admin/vacancies/', { method: 'POST', body: payload, auth: true }),
  updateVacancy: (id, payload) =>
    request(`/admin/vacancies/${id}/`, { method: 'PATCH', body: payload, auth: true }),
  deleteVacancy: (id) =>
    request(`/admin/vacancies/${id}/`, { method: 'DELETE', auth: true }),
  getAdminApplications: () => request('/admin/applications/', { auth: true }),
  updateApplication: (id, payload) =>
    request(`/admin/applications/${id}/`, { method: 'PATCH', body: payload, auth: true }),

  // Certifications
  getAdminCertifications: () => request('/admin/certifications/', { auth: true }),
  createCertification: (payload, isMultipart = false) =>
    request('/admin/certifications/', { method: 'POST', body: payload, isMultipart, auth: true }),
  updateCertification: (id, payload, isMultipart = false) =>
    request(`/admin/certifications/${id}/`, { method: 'PATCH', body: payload, isMultipart, auth: true }),
  deleteCertification: (id) =>
    request(`/admin/certifications/${id}/`, { method: 'DELETE', auth: true }),

  downloadWithAuth: async (path, filename) => {
    const token = getAuthToken();
    const target = path.startsWith('http') ? path : `${API_ORIGIN}${path}`;
    const res = await fetch(target, {
      headers: token ? { Authorization: `Token ${token}` } : {},
      credentials: 'include',
    });
    if (!res.ok) throw new Error('Unable to download file.');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  },
};
