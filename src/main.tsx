import React from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import './styles.css';
import './life.css';
import { App } from './App';
import { mountLife } from './life';

createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <HashRouter>
            <App />
        </HashRouter>
    </React.StrictMode>,
);

/* طبقة الحركة: أيقونات الحقول + البلوب الهادي (life.css + life.ts) */
mountLife();
