import React from 'react';
import ReactDOM from 'react-dom/client';
import { ToastProvider } from '@/components/ui/Toast';
import { enforceHttpsInProduction } from '@/utils/enforceHttps';
import { adminTokenStorage } from '@/utils/tokenStorage';
import App from './App';
import './index.css';

enforceHttpsInProduction();
adminTokenStorage.assertSeparatedFromStorefront();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ToastProvider>
      <App />
    </ToastProvider>
  </React.StrictMode>
);
