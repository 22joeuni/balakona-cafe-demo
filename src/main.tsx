import React from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { App } from './App';
import './style.css';

// GitHub Pages build: hash routing so /#/admin works on static hosting
// (the hosted File page uses the platform's own FileRouter).
createRoot(document.getElementById('root')!).render(
    <HashRouter>
        <App />
    </HashRouter>,
);
