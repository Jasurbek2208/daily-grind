import React from 'react';
import ReactDOM from 'react-dom/client';
import '@/lib/i18n';
import App from './App';
import { initPWA } from './lib/pwa';
import { captureReferralFromUrl } from './lib/referrals';
import './styles/index.css';

// Register service worker + capture install prompt (production only inside)
initPWA();

// Stash any ?ref=CODE param BEFORE OAuth round-trip clears the URL.
captureReferralFromUrl();

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('Root element not found');

ReactDOM.createRoot(rootEl).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
