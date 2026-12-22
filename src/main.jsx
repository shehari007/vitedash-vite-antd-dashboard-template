import React from 'react';
import ReactDOM from 'react-dom/client';
// Self hosted so the first paint does not wait on fonts.googleapis.com, which
// also keeps the app working offline and avoids sending visitor IP addresses to
// a third party. The optical size build is used so large headings get Inter's
// display cut (tighter spacing, finer details) and small text stays readable.
import '@fontsource-variable/inter/opsz.css';
import App from './App.jsx';
import ErrorBoundary from '@/components/ErrorBoundary';
import { ThemeModeProvider } from '@/context/ThemeModeContext.jsx';
import { AuthProvider } from '@/context/AuthContext.jsx';
import '@/i18n';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <ThemeModeProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ThemeModeProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
