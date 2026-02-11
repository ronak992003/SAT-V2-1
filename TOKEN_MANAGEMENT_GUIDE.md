# Redux Token Management Guide

## Overview
This guide explains the Redux-based token management system that handles authentication, token persistence, and API requests with automatic token injection.

## Features
✅ **Token Persistence** - Tokens stored in localStorage  
✅ **Session Restoration** - Automatic session restoration on app load  
✅ **Token Refresh** - Refresh token logic for expired tokens  
✅ **Automatic Token Injection** - API client automatically adds Bearer token to requests  
✅ **Secure Logout** - Clear tokens and redirect on logout  
✅ **401 Handling** - Automatic redirect to login on unauthorized responses  

## Core Files

### `authSlice.ts`
Manages all authentication state and async operations.

**State:**
```typescript
{
  token: string | null                    // JWT access token
  refreshToken: string | null             // Refresh token
  user: any                               // User profile data
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null                    // Error message
  isInitialized: boolean                  // Whether session init is complete
}
```

**Async Thunks:**
- `login()` - Login with email/password, saves tokens
- `restoreSession()` - Restore user session from stored token
- `refreshAccessToken()` - Refresh expired token
- `getProfile()` - Fetch user profile
- `registerUser()` - Register new user

**Actions:**
- `logout()` - Clear tokens and user data
- `setIsInitialized()` - Mark session as initialized
- `clearError()` - Clear error messages

### `apiClient.ts`
Utility for making API requests with automatic token injection.

**Functions:**
```typescript
// Low-level fetch with token injection
apiClient(endpoint: string, options?: FetchOptions): Promise<Response>

// High-level typed request helper
apiRequest<T>(endpoint: string, options?: FetchOptions): Promise<T>
```

**Usage:**
```typescript
// Basic GET with auto token injection
const user = await apiRequest('/accounts/profile');

// POST with auto token injection
const result = await apiRequest('/api/endpoint', {
  method: 'POST',
  body: JSON.stringify(data),
});

// Skip authentication for public endpoints
const data = await apiRequest('/public/endpoint', {
  skipAuth: true,
});
```

### `AppWithAuth.tsx`
Wraps your app with Redux Provider and handles session initialization.

**Responsibilities:**
- Initializes Redux store
- Restores session on app load if token exists
- Shows loading state during initialization
- Redirects to login if no token found
- Handles failed authentication

### `store.ts`
Redux store configuration.

```typescript
import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';

export const store = configureStore({
  reducer: { auth: authReducer },
});
```

### Custom Hooks (`storeHooks.ts`)
Type-safe Redux hooks for use in components.

```typescript
// In components:
const dispatch = useAppDispatch();
const { token, user, status, error } = useAppSelector(state => state.auth);
```

## Usage Examples

### Login Flow
```typescript
import { login, getProfile } from './authSlice';
import { useAppDispatch, useAppSelector } from './storeHooks';

const LoginComponent = () => {
  const dispatch = useAppDispatch();
  const { token, status, error } = useAppSelector(state => state.auth);

  const handleLogin = async (email: string, password: string) => {
    const result = await dispatch(login({ email, password }));
    
    if (login.fulfilled.match(result)) {
      // Token auto-saved to localStorage
      const accessToken = result.payload.token?.access;
      await dispatch(getProfile(accessToken));
    }
  };

  return (
    // Your login form JSX
  );
};
```

### Access Protected Resources
```typescript
import { useAppDispatch, useAppSelector } from './storeHooks';
import { apiRequest } from './apiClient';

const MyComponent = () => {
  const token = useAppSelector(state => state.auth.token);

  const fetchData = async () => {
    try {
      // Token automatically injected in Authorization header
      const data = await apiRequest('/api/protected-endpoint');
      console.log(data);
    } catch (error) {
      console.error('Failed to fetch:', error);
    }
  };

  return (
    <button onClick={fetchData}>Load Data</button>
  );
};
```

### Logout
```typescript
import { logout } from './authSlice';
import { useAppDispatch } from './storeHooks';

const LogoutButton = () => {
  const dispatch = useAppDispatch();

  return (
    <button onClick={() => dispatch(logout())}>
      Logout
    </button>
  );
};
```

### Refresh Token (if API supports it)
```typescript
import { refreshAccessToken } from './authSlice';
import { useAppDispatch } from './storeHooks';

const handleTokenRefresh = async () => {
  const result = await dispatch(refreshAccessToken());
  
  if (refreshAccessToken.fulfilled.match(result)) {
    // Token refreshed and saved
    console.log('Token refreshed');
  }
};
```

## Token Persistence

Tokens are automatically saved to localStorage:
- **Access Token Key:** `auth_token`
- **Refresh Token Key:** `refresh_token`

Tokens are automatically loaded on app initialization.

## Session Flow

1. **App Loads:**
   - Check if token exists in localStorage
   - If yes, dispatch `restoreSession()` to validate and load user
   - Show loading state during restoration
   - Redirect to login if restoration fails

2. **User Logs In:**
   - Dispatch `login()` with credentials
   - Token automatically saved to localStorage
   - Fetch user profile with `getProfile()`
   - Redirect to app

3. **User Makes API Request:**
   - Use `apiRequest()` or `apiClient()`
   - Token automatically injected in Authorization header
   - If 401 received, clear tokens and redirect to login

4. **User Logs Out:**
   - Dispatch `logout()` action
   - Tokens cleared from localStorage and Redux state
   - Redirect to login

## Error Handling

The system handles several error scenarios:

**Login Failure:**
```typescript
const { error, status } = useAppSelector(state => state.auth);

{error && <div className="text-red-600">{error}</div>}
```

**Session Restoration Failure:**
- Clears stored tokens
- Redirects to login
- Shows login screen

**Token Expiration (401):**
- `apiClient` automatically clears tokens and redirects to login
- Or dispatch `refreshAccessToken()` to get new token

## API Response Handling

Your backend should return tokens in one of these formats:

**Format 1:**
```json
{
  "token": {
    "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",
    "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc..."
  }
}
```

**Format 2:**
```json
{
  "accessToken": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "refreshToken": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

The system tries to handle both formats automatically.

## Best Practices

✅ **Always use `apiRequest()` for API calls** - Ensures token is automatically injected  
✅ **Handle loading and error states** - Use `status` and `error` from auth slice  
✅ **Implement token refresh** - For long-lived sessions  
✅ **Validate tokens** - Don't trust expired tokens  
✅ **Secure storage** - localStorage is used (note: not XSS-proof for highly sensitive apps)  
✅ **Test logout flow** - Ensure tokens are cleared properly  

## Migration from Old Auth System

If you had a previous auth system:

1. Replace fetch calls with `apiRequest()`
2. Remove manual token passing to API calls
3. Use `useAppSelector(state => state.auth)` instead of context/props
4. Replace logout logic with `dispatch(logout())`
5. Add `restoreSession()` call on app initialization

## Troubleshooting

**Tokens not persisting:**
- Check browser's localStorage (DevTools → Application tab)
- Verify localStorage is enabled
- Check for 3rd-party cookie/storage blocks

**401 errors on requests:**
- Verify token is valid and not expired
- Check Authorization header format (should be `Bearer TOKEN`)
- Verify API endpoint expectations

**Login page shows after refresh:**
- Check if token exists in localStorage
- Verify `restoreSession()` is being called
- Check profile API endpoint is correct

## Advanced: Custom Middleware

For more complex scenarios, you can add Redux middleware:

```typescript
import { createAsyncThunk } from '@reduxjs/toolkit';

// Middleware that refresh token before request if expired
const tokenRefreshMiddleware = (store) => (next) => (action) => {
  // Add custom logic here
  return next(action);
};
```

## Support

For issues or questions about the token management system, refer to the Redux Toolkit documentation: https://redux-toolkit.js.org/
