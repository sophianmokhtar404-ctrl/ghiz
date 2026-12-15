import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '../../src/App';
import { setupPwa } from '../../src/pwa';
import '../../src/style.css';

createRoot(document.getElementById('root')!).render(<App />);

setupPwa();
