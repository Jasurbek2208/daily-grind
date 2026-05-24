import React from 'react';
import ReactDOM from 'react-dom/client';
import '@/lib/i18n';
import App from './App';
import { initPWA } from './lib/pwa';
import './styles/index.css';

// Register service worker + capture install prompt (production only inside)
initPWA();

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('Root element not found');

ReactDOM.createRoot(rootEl).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
