import { useSyncExternalStore } from 'react';
/** Plain #name routes. They need no server rules, so GitHub Pages can host the site as is. */
const now = () => { try { return decodeURIComponent(location.hash.slice(1)) || 'home'; } catch { return 'home'; } };
export const useRoute = () => useSyncExternalStore(f => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, now);
export const go = (r: string) => { if (now() === r) scrollTo(0, 0); else location.hash = r; };
