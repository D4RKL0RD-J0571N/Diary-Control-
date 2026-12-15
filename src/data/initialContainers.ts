import { ContainerRecord } from '../types/operations';

export const DEFAULT_SPREADSHEET_ID = import.meta.env.VITE_DEFAULT_SPREADSHEET_ID || '';

// Starts clean with 0 records; populate via Google Sheets, Excel/CSV import, Radar, or the Milestone Wizard.
export const INITIAL_CONTAINERS: ContainerRecord[] = [];
