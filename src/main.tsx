import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { mockApi } from './services/mockApi';
import './i18n';

if (!window.electronAPI) {
  (window as unknown as Record<string, unknown>).electronAPI = mockApi;
}

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element not found. Ensure index.html contains <div id="root"></div>.');
}

ReactDOM.createRoot(rootElement).render(<App />);
