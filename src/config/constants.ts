// API Configuration
const API_BASE_URL = (import.meta as any).env.VITE_API_BASE;

// Validate environment variables
if (!API_BASE_URL) {
  console.warn(
    '⚠️ VITE_API_BASE is not defined in environment variables. ' +
    'Using default production URL. Please create a .env file with VITE_API_BASE for development.'
  );
}

export const API_BASE = API_BASE_URL || 'https://lx-sat.azurewebsites.net/api';

// Token Storage Keys
export const TOKEN_STORAGE_KEY = 'auth_token';
export const REFRESH_TOKEN_STORAGE_KEY = 'refresh_token';

// API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/accounts/login',
    LOGOUT: '/accounts/logout',
    REGISTER: '/registerUser/',
    PROFILE: '/accounts/profile',
    REFRESH: '/accounts/refresh',
  },
  UPLOAD: {
    INVOICE: '/upload_invoice/',
    DELIVERY_NOTE: '/upload_delivery_note/',
    PURCHASE_ORDER: '/upload_purchase_order/',
  },
  FILES: {
    VIEW_FILES: '/view_files/',
    VIEW_DOC: '/view_doc/',
    DELETE_DELIVERY_NOTE: '/delete_delivery_note/',
    DELETE_VIEW_FILE_DETAILS: '/delete_view_filedetails/',
  },
  STOCK: {
    DELETE_CORRECTED_STOCK: '/delete_corrected_stock/',
    ADD_MANUALLY: '/add_manually/',
    VIEW_STOCK_CHECK: '/view_stock_check/',
    SAVE_STOCK_CHECK: '/save_stock_check/',
    FETCH_EXTRACTED_DN: '/fetch_extracted_dn/',
    FETCH_PO_ITEMS: '/fetch_poitems/',
    STOCK_CHECK_SUBMIT: '/stock_check/',
  },
  COMPARISON: {
    COMPARE_PO_DN: '/compare_PO_DN/',
    COMPARE_PO_IN: '/compare_PO_IN/',
    SEND_TO_WSC: '/send_to_wsc/',
  },
  ADMIN: {
    USERLIST_DASHBOARD: '/sat_admin/userlist_dashboard/',
    REGISTER_FILE_UPLOAD: '/accounts/register_file_upload',
    UPDATE_USER: '/sat_admin/update_user/',
  },
} as const;

// Request Headers
export const REQUEST_HEADERS = {
  JSON: { 'Content-Type': 'application/json' },
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network request failed. Please check your connection.',
  UNAUTHORIZED: 'Unauthorized. Please login again.',
  NOT_FOUND: 'Resource not found.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  SERVER_ERROR: 'Server error. Please try again later.',
  DEFAULT: 'An error occurred. Please try again.',
} as const;
