import { ContainerRecord } from '../types/operations';

export const DEFAULT_SPREADSHEET_ID =
  '1xZb5N6TPPzIqYriScS9iiq1FYLw6E-w0ZRZXZkLhkNY';

// Starts clean with 0 records; populate via Google Sheets, Excel/CSV import, Radar, or the Milestone Wizard.
export const INITIAL_CONTAINERS: ContainerRecord[] = [];
