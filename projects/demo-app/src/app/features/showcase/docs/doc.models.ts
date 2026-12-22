/** Kind of entry in an API table. */
export type ApiKind = 'input' | 'model' | 'output' | 'slot';

/** One row of an API table: an input, model, output or content slot. */
export interface ApiRow {
  name: string;
  kind: ApiKind;
  type: string;
  /** Default value as written in code. Omitted for outputs and required inputs. */
  default?: string;
  required?: boolean;
  description: string;
}

/** One event shown in a playground log. */
export interface LogEntry {
  id: number;
  name: string;
  payload: string;
}
