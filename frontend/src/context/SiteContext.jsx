import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, getAuthToken, resolveMediaUrl, setAuthToken } from '../api/client';

const DEFAULT_SETTINGS = {
  company_name: 'ANUJ CONSTRUCTION',
  legal_name: 'ANUJ',
  constitution_of_business: 'Proprietorship',
  established_date_text: '22 May 2023',
  commencement_date_text: '22 May 2023',
  operating_state: 'Uttar Pradesh',
  country: 'India',
  registered_office_summary: 'Baraut, Baghpat, Uttar Pradesh – 250611',
  company_positioning: 'Infrastructure Execution & Subcontracting Partner',
  tagline: 'Building Infrastructure. Engineering Progress.',
  hero_headline: 'Your Trusted Partner in Infrastructure Execution',
  hero_description:
    'Specializing in Sewerage Networks, Water Supply Pipelines, Manhole Construction and Underground Infrastructure Execution.',
  hero_banner_url: '/site-photos/IMG_20231125_110509.webp',
  company_logo_url: '',
  company_profile_pdf_url: resolveMediaUrl('/api/company-profile.pdf'),
  established_year: '2023',
  completed_projects_label: '1 Completed Project',
  ongoing_projects_label: '1 Ongoing Project',
  pipeline_capability_label: '600 mm and 800 mm Pipeline Execution',
  show_gst_publicly: true,
  gstin: '09FCSPA6422D1ZM',
  gst_trade_name: 'ANUJ CONSTRUCTION',
  gst_legal_name: 'ANUJ',
  gst_registration_date: '22 May 2023',
  gst_registration_type: 'Regular',
  gst_constitution: 'Proprietorship',
  gst_state: 'Uttar Pradesh',
  gst_jurisdiction: 'Baraut Sector-1',
  gst_portal_url: 'https://www.gst.gov.in/',
  gst_status_verified: false,
  gst_verified_status_text: '',
  gst_status_last_checked: '',
  show_udyam_publicly: true,
  udyam_number: 'UDYAM-UP-09-0010541',
  udyam_enterprise_name: 'ANUJ CONSTRUCTION',
  udyam_classification: 'Micro Enterprise',
  udyam_classification_year: '2026-27',
  udyam_classification_date: '14 December 2026',
  udyam_registration_date: '23 May 2023',
  udyam_commencement_date: '22 May 2023',
  udyam_portal_url: 'https://udyamregistration.gov.in/',
  udyam_status_verified: false,
  udyam_verified_status_text: '',
  registered_nic_activities: [
    { code: '41001', activity: 'Construction of Buildings' },
    { code: '42205', activity: 'Construction and Repair of Sewer Systems' },
    { code: '43123', activity: 'Excavation, Earthwork, Site Preparation and Trench Digging' },
    { code: '46632', activity: 'Wholesale of Construction Materials' },
    { code: '42204', activity: 'Construction and Maintenance of Water Pipelines' },
    { code: '42203', activity: 'Construction of Long-Distance and Urban Pipelines' },
  ],
  show_phone_publicly: false,
  phone_number: '',
  whatsapp_number: '',
  email: 'anujconstruction0@gmail.com',
  show_full_address_publicly: false,
  office_address: '',
  google_maps_embed_url: '',
  business_hours: '',
};

const SiteContext = createContext({
  settings: DEFAULT_SETTINGS,
  settingsLoaded: false,
  refreshSettings: async () => {},
  adminUser: null,
  authChecked: false,
  loginAdmin: async () => {},
  logoutAdmin: async () => {},
});

export function SiteProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [adminUser, setAdminUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  const refreshSettings = useCallback(async () => {
    try {
      const data = await api.getSettings();
      if (data) {
        setSettings({
          ...DEFAULT_SETTINGS,
          ...data,
          company_profile_pdf_url: resolveMediaUrl(
            data.company_profile_pdf_url || '/api/company-profile.pdf'
          ),
          company_logo_url: resolveMediaUrl(data.company_logo_url || ''),
          hero_banner_url: resolveMediaUrl(data.hero_banner_url || DEFAULT_SETTINGS.hero_banner_url),
        });
      }
    } catch {
      // Retain default verified fallback if backend is starting
    } finally {
      setSettingsLoaded(true);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
    api.ensureCsrf().catch(() => {});
  }, [refreshSettings]);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      setAuthChecked(true);
      return;
    }
    api
      .getMe()
      .then((user) => setAdminUser(user))
      .catch(() => {
        setAuthToken('');
        setAdminUser(null);
      })
      .finally(() => setAuthChecked(true));
  }, []);

  const loginAdmin = async (username, password) => {
    const data = await api.login({ username, password });
    setAuthToken(data.token);
    setAdminUser(data.user);
    return data.user;
  };

  const logoutAdmin = async () => {
    try {
      await api.logout();
    } catch {
      // Ignore logout transport failure
    } finally {
      setAuthToken('');
      setAdminUser(null);
    }
  };

  return (
    <SiteContext.Provider
      value={{
        settings,
        settingsLoaded,
        refreshSettings,
        adminUser,
        authChecked,
        loginAdmin,
        logoutAdmin,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  return useContext(SiteContext);
}

