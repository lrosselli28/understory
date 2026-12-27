import { createRoot } from 'react-dom/client';
import '@fontsource-variable/funnel-display/wght.css';
import '@fontsource-variable/funnel-sans/wght.css';
import './style.css';
import { App } from './App';
import { startCloud } from './lib/cloud';
createRoot(document.getElementById('root')!).render(<App />);
startCloud().catch(e => console.warn('Accounts are unavailable right now:', e));
