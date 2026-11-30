import React from 'react';
import ReactDOM from 'react-dom/client';

import './index.css';
import './styles/theme';

import App from './App';
import './i18n';

import { BrowserRouter } from 'react-router-dom';

import {
    PWAInstallProvider,
    initializePWAInstall,
} from './context/PWAInstallContext';

import * as serviceWorkerRegistration from
    './serviceWorkerRegistration';

// Capture installation events before React renders.
initializePWAInstall();

const root = ReactDOM.createRoot(
    document.getElementById('root')
);

root.render(
    <BrowserRouter>
        <PWAInstallProvider>
            <App />
        </PWAInstallProvider>
    </BrowserRouter>
);

serviceWorkerRegistration.register();