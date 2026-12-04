import baustelle from './assets/baustelle.gif';
import mail from './assets/mail.gif';
import neu from './assets/neu.gif';
import rechti from './assets/rechti.gif';
import wow from './assets/wow.gif';
import x2 from './assets/x2.gif';

/** Hand-made GIFs (Vite returns URLs, or data: URLs in the single-file build). */
export const GIF = { baustelle, x2, neu, rechti, wow, mail } as const;
export type GifName = keyof typeof GIF;
