import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { store } from './store';
import Login from './components/Login';
import AppContent from './App';
import { useAppSelector, useAppDispatch } from './storeHooks';
import { restoreSession } from './authSlice';

const AuthGate: React.FC = () => {
  const dispatch = useAppDispatch();
  const token = useAppSelector(state => state.auth.token);
  const isInitialized = useAppSelector(state => state.auth.isInitialized);
  const status = useAppSelector(state => state.auth.status);

  // Restore session from localStorage on mount
  useEffect(() => {
    if (!isInitialized && token) {
      dispatch(restoreSession());
    } else if (!isInitialized) {
      // Mark as initialized even if no token found
      store.dispatch({ type: 'auth/setIsInitialized', payload: true });
    }
  }, [dispatch, token, isInitialized]);

  // Show loading state while initializing
  if (!isInitialized) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!token) {
    return <Login onSuccess={() => {}} />;
  }

  if (status === 'failed') {
    return <Login onSuccess={() => {}} />;
  }

  return <AppContent />;
};

const AppWithAuth: React.FC = () => (
  <Provider store={store}>
    <AuthGate />
  </Provider>
);

export default AppWithAuth;
