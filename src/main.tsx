import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { AppProvider } from './state/app';
import { UpdatesProvider } from './state/updates';
import '@fontsource-variable/atkinson-hyperlegible-next';
import './theme/tokens.css';
import './theme/base.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProvider><UpdatesProvider><App /></UpdatesProvider></AppProvider>
  </StrictMode>,
);
