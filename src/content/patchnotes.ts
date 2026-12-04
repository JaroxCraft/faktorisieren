/** Changelog (newest first). Shown as a popup in chaos mode and as "Neuigkeiten" in the settings. User-facing, therefore German. HTML allowed. The texts live in patchnotes.json. */
import { version } from '../../package.json';
import data from './patchnotes.json';

export type PatchNote = { version: string; title: string; items: string[] };

/** Single source of truth: package.json. */
export const VERSION: string = version;
export const PATCHNOTES: PatchNote[] = data.notes;
/** What has not been verified (yet). */
export const KNOWN_ISSUES: string[] = data.knownIssues;
