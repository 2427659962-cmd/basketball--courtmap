import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './pages/index';
import { ensureAuth } from './lib/auth';
import './index.css';

ensureAuth().finally(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
});
