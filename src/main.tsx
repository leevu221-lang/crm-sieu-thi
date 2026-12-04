// Polyfill to prevent browser translation tools (like Google Translate) from crashing React due to unmounting mismatch

if (typeof window !== 'undefined' && typeof Node === 'function' && Node.prototype) {
  const originalRemoveChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(child: T): T {
    try {
      return originalRemoveChild.call(this, child) as T;
    } catch (error: any) {
      if (error.name === 'NotFoundError') {
        return child;
      }
      throw error;
    }
  };

  const originalInsertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(newNode: T, referenceNode: Node | null): T {
    try {
      return originalInsertBefore.call(this, newNode, referenceNode) as T;
    } catch (error: any) {
      if (error.name === 'NotFoundError') {
        return this.appendChild(newNode) as T;
      }
      throw error;
    }
  };
}

import { StrictMode, Suspense, lazy, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { AuthProvider } from './contexts/AuthContext';
import { SettingsProvider } from './contexts/SettingsContext';
import ErrorBoundary from './components/ErrorBoundary';
import { NotificationProvider } from './contexts/NotificationContext';
import { StoreProvider } from './contexts/StoreContext';
import './index.css';

const DmTayNamBoApp = lazy(() => import('./modules/dm-tay-nam-bo/DmTayNamBoApp'));

function isDmTayNamBoRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const cleanPath = window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
  if (
    cleanPath === '/dm-tay-nam-bo' ||
    cleanPath.startsWith('/dm-tay-nam-bo/') ||
    cleanPath === '/admintnb' ||
    cleanPath.startsWith('/admintnb/') ||
    cleanPath === '/dmtaynambo' ||
    cleanPath.startsWith('/dmtaynambo/')
  ) {
    return true;
  }
  try {
    const params = new URLSearchParams(window.location.search);
    const portal = (params.get('portal') || '').toLowerCase();
    return portal === 'dm-tay-nam-bo' || portal === 'admintnb';
  } catch {
    return false;
  }
}

function RootRouter() {
  const [isDmPortal, setIsDmPortal] = useState<boolean>(() => isDmTayNamBoRoute());

  useEffect(() => {
    const syncRoute = () => setIsDmPortal(isDmTayNamBoRoute());
    window.addEventListener('popstate', syncRoute);
    return () => window.removeEventListener('popstate', syncRoute);
  }, []);

  if (isDmPortal) {
    return (
      <Suspense
        fallback={
          <div
            style={{
              minHeight: '100vh',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#ffffff',
              fontFamily: 'Inter, system-ui, sans-serif',
              fontSize: '14px',
              fontWeight: 700,
              color: '#334155',
            }}
          >
            Đang tải DM Tây Nam Bộ...
          </div>
        }
      >
        <DmTayNamBoApp />
      </Suspense>
    );
  }

  return (
    <SettingsProvider>
      <AuthProvider>
        <NotificationProvider>
          <StoreProvider>
            <App />
          </StoreProvider>
        </NotificationProvider>
      </AuthProvider>
    </SettingsProvider>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <RootRouter />
    </ErrorBoundary>
  </StrictMode>,
);
