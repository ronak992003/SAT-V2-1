import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { API_BASE, API_ENDPOINTS, TOKEN_STORAGE_KEY, REFRESH_TOKEN_STORAGE_KEY } from '../config/constants';
import { apiRequest } from './apiClient';

export const saveToken = (accessToken: string, refreshToken?: string) => {
  localStorage.setItem(TOKEN_STORAGE_KEY, accessToken);
  if (refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, refreshToken);
  }
};

export const getStoredToken = () => localStorage.getItem(TOKEN_STORAGE_KEY);
export const getStoredRefreshToken = () => localStorage.getItem(REFRESH_TOKEN_STORAGE_KEY);

export const clearTokens = () => {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
};

export const login = createAsyncThunk(
  'auth/login',
  async ({ email, password }: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const data = await apiRequest<any>(
        `${API_ENDPOINTS.AUTH.LOGIN}`,
        {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        }
      );
      // Save tokens to localStorage
      const accessToken = data.token?.access || data.accessToken;
      const refreshToken = data.token?.refresh || data.refreshToken;
      saveToken(accessToken, refreshToken);
      return data;
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

export const refreshAccessToken = createAsyncThunk(
  'auth/refreshAccessToken',
  async (_, { rejectWithValue }) => {
    try {
      const refreshToken = getStoredRefreshToken();
      if (!refreshToken) throw new Error('No refresh token available');

      const res = await fetch(`${API_BASE}${API_ENDPOINTS.AUTH.REFRESH}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh: refreshToken }),
      });
      
      if (!res.ok) throw new Error('Token refresh failed');
      const data = await res.json();
      
      const newAccessToken = data.access || data.accessToken;
      saveToken(newAccessToken, refreshToken);
      
      return { token: { access: newAccessToken } };
    } catch (error) {
      clearTokens();
      return rejectWithValue((error as Error).message);
    }
  }
);

export const restoreSession = createAsyncThunk(
  'auth/restoreSession',
  async (_, { rejectWithValue }) => {
    try {
      const token = getStoredToken();
      if (!token) throw new Error('No token found');
      
      const res = await fetch(`${API_BASE}${API_ENDPOINTS.AUTH.PROFILE}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (!res.ok) throw new Error('Session restore failed');
      return res.json();
    } catch (error) {
      clearTokens();
      return rejectWithValue((error as Error).message);
    }
  }
);

export const getProfile = createAsyncThunk(
  'auth/getProfile',
  async (accessToken: string, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API_BASE}${API_ENDPOINTS.AUTH.PROFILE}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) throw new Error('Profile fetch failed');
      return res.json();
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async ({ username, email, password }: { username: string; email: string; password: string }, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API_BASE}${API_ENDPOINTS.AUTH.REGISTER}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password }),
      });
      if (!res.ok) throw new Error('Registration failed');
      const data = await res.json();
      
      // Save tokens after successful registration
      const accessToken = data.token?.access || data.accessToken;
      const refreshToken = data.token?.refresh || data.refreshToken;
      saveToken(accessToken, refreshToken);
      
      return data;
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

// File Upload Thunks
export const uploadInvoice = createAsyncThunk(
  'auth/uploadInvoice',
  async (
    { file, orderId, wdrNo }: { file: File; orderId: string; wdrNo: string },
    { rejectWithValue }
  ) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('file_type', 'invoice');
      formData.append('order_id', orderId);
      formData.append('wdr_no', wdrNo);

      const token = getStoredToken();
      if (!token) throw new Error('No authentication token found');

      const res = await fetch(`${API_BASE}${API_ENDPOINTS.UPLOAD.INVOICE}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({ message: 'Upload failed' }));
        throw new Error(error.message || `Upload failed with status ${res.status}`);
      }

      return res.json();
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

export const uploadDeliveryNote = createAsyncThunk(
  'auth/uploadDeliveryNote',
  async (
    { file, orderId, wdrNo }: { file: File; orderId: string; wdrNo: string },
    { rejectWithValue }
  ) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('file_type', 'delivery_note');
      formData.append('order_id', orderId);
      formData.append('wdr_no', wdrNo);

      const token = getStoredToken();
      if (!token) throw new Error('No authentication token found');

      const res = await fetch(`${API_BASE}${API_ENDPOINTS.UPLOAD.DELIVERY_NOTE}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({ message: 'Upload failed' }));
        throw new Error(error.message || `Upload failed with status ${res.status}`);
      }

      return res.json();
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

export const uploadPurchaseOrder = createAsyncThunk(
  'auth/uploadPurchaseOrder',
  async (
    { file, orderId, wdrNo }: { file: File; orderId: string; wdrNo: string },
    { rejectWithValue }
  ) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('file_type', 'purchase_order');
      formData.append('order_id', orderId);
      formData.append('wdr_no', wdrNo);

      const token = getStoredToken();
      if (!token) throw new Error('No authentication token found');

      const res = await fetch(`${API_BASE}${API_ENDPOINTS.UPLOAD.PURCHASE_ORDER}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) {
        const error = await res.json().catch(() => ({ message: 'Upload failed' }));
        throw new Error(error.message || `Upload failed with status ${res.status}`);
      }

      return res.json();
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

// File Management Thunks
export const getFileDetails = createAsyncThunk(
  'files/getFileDetails',
  async (
    { orderId, fileType, wdrNo }: { orderId: string; fileType: string; wdrNo: string },
    { rejectWithValue }
  ) => {
    try {
      const token = getStoredToken();
      if (!token) throw new Error('No authentication token found');

      const res = await fetch(`${API_BASE}${API_ENDPOINTS.FILES.VIEW_FILES}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          order_id: orderId,
          file_type: fileType,
          wdr_no: wdrNo,
        }),
      });

      if (!res.ok) throw new Error('Failed to fetch file details');
      return res.json();
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

export const getExtractedDetails = createAsyncThunk(
  'files/getExtractedDetails',
  async (
    { orderId, docType, wdrNo }: { orderId: string; docType: string; wdrNo: string },
    { rejectWithValue }
  ) => {
    try {
      const token = getStoredToken();
      if (!token) throw new Error('No authentication token found');

      const queryParams = new URLSearchParams({
        order_id: orderId,
        doc_type: docType,
        wdr_no: wdrNo,
      });

      const res = await fetch(`${API_BASE}${API_ENDPOINTS.FILES.VIEW_DOC}?${queryParams}`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error('Failed to fetch extracted details');
      return res.json();
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

export const deleteDeliveryNoteFile = createAsyncThunk(
  'files/deleteDeliveryNoteFile',
  async (
    { id, orderId }: { id: string; orderId: string },
    { rejectWithValue }
  ) => {
    try {
      const token = getStoredToken();
      if (!token) throw new Error('No authentication token found');

      const res = await fetch(`${API_BASE}${API_ENDPOINTS.FILES.DELETE_DELIVERY_NOTE}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id, order_id: orderId }),
      });

      if (!res.ok) throw new Error('Failed to delete file');
      return res.json();
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

export const deleteViewFileDetails = createAsyncThunk(
  'files/deleteViewFileDetails',
  async (
    { orderId, wdrNo, lineId }: { orderId: string; wdrNo: string; lineId: string },
    { rejectWithValue }
  ) => {
    try {
      const token = getStoredToken();
      if (!token) throw new Error('No authentication token found');

      const queryParams = new URLSearchParams({
        order_id: orderId,
        wdr_no: wdrNo,
        line_id: lineId,
      });

      const res = await fetch(`${API_BASE}${API_ENDPOINTS.FILES.DELETE_VIEW_FILE_DETAILS}?${queryParams}`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error('Failed to delete file details');
      return res.json();
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

interface AuthState {
  token: string | null;
  refreshToken: string | null;
  user: any;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  isInitialized: boolean;
}

const initialState: AuthState = {
  token: getStoredToken(),
  refreshToken: getStoredRefreshToken(),
  user: null,
  status: 'idle',
  error: null,
  isInitialized: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.token = null;
      state.refreshToken = null;
      state.user = null;
      state.status = 'idle';
      state.error = null;
      clearTokens();
    },
    setIsInitialized(state, action) {
      state.isInitialized = action.payload;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Login cases
    builder
      .addCase(login.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        const token = action.payload.token?.access || action.payload.accessToken;
        const refreshToken = action.payload.token?.refresh || action.payload.refreshToken;
        state.token = token;
        state.refreshToken = refreshToken || null;
        state.status = 'succeeded';
        state.error = null;
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string || 'Login failed';
        state.token = null;
        state.refreshToken = null;
      });

    // Refresh token cases
    builder
      .addCase(refreshAccessToken.fulfilled, (state, action) => {
        state.token = action.payload.token.access;
        state.status = 'succeeded';
        state.error = null;
      })
      .addCase(refreshAccessToken.rejected, (state, action) => {
        state.token = null;
        state.refreshToken = null;
        state.user = null;
        state.error = action.payload as string || 'Token refresh failed';
      });

    // Restore session cases
    builder
      .addCase(restoreSession.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = 'succeeded';
        state.isInitialized = true;
      })
      .addCase(restoreSession.rejected, (state, action) => {
        state.token = null;
        state.refreshToken = null;
        state.user = null;
        state.error = action.payload as string;
        state.isInitialized = true;
      });

    // Get profile cases
    builder
      .addCase(getProfile.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(getProfile.fulfilled, (state, action) => {
        state.user = action.payload;
        state.status = 'succeeded';
      })
      .addCase(getProfile.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string || 'Profile fetch failed';
      });

    // Register user cases
    builder
      .addCase(registerUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        const token = action.payload.token?.access || action.payload.accessToken;
        const refreshToken = action.payload.token?.refresh || action.payload.refreshToken;
        state.token = token;
        state.refreshToken = refreshToken || null;
        state.user = action.payload.user_info || action.payload.user;
        state.status = 'succeeded';
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string || 'Registration failed';
      });

    // File Upload cases
    builder
      .addCase(uploadInvoice.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(uploadInvoice.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.error = null;
      })
      .addCase(uploadInvoice.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string || 'Invoice upload failed';
      });

    builder
      .addCase(uploadDeliveryNote.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(uploadDeliveryNote.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.error = null;
      })
      .addCase(uploadDeliveryNote.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string || 'Delivery note upload failed';
      });

    builder
      .addCase(uploadPurchaseOrder.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(uploadPurchaseOrder.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.error = null;
      })
      .addCase(uploadPurchaseOrder.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string || 'Purchase order upload failed';
      });

    // File Management cases
    builder
      .addCase(getFileDetails.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(getFileDetails.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.error = null;
      })
      .addCase(getFileDetails.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string || 'Failed to fetch file details';
      });

    builder
      .addCase(getExtractedDetails.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(getExtractedDetails.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.error = null;
      })
      .addCase(getExtractedDetails.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string || 'Failed to fetch extracted details';
      });

    builder
      .addCase(deleteDeliveryNoteFile.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(deleteDeliveryNoteFile.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.error = null;
      })
      .addCase(deleteDeliveryNoteFile.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string || 'Failed to delete file';
      });

    builder
      .addCase(deleteViewFileDetails.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(deleteViewFileDetails.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.error = null;
      })
      .addCase(deleteViewFileDetails.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string || 'Failed to delete file details';
      });
  },
});

export const { logout, setIsInitialized, clearError } = authSlice.actions;
export default authSlice.reducer;
