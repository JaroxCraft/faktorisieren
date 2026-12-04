/** Result of a task: a = first try, b = with help, c = with solution */
export type Result = 'a' | 'b' | 'c';
export type Theme = 'system' | 'light' | 'dark';

export interface LogEntry {
  t: number;
  /** Level (0–6) or 'g' for worksheet */
  lv: number | 'g';
  i: number;
  r: Result;
  term: string;
  ms: number;
  e: string[];
  /** Sample data */
  s?: 1;
}

export interface ReviewItem {
  id: string;
  lv: number;
  i: number;
  box: number;
  due: number;
  s?: 1;
}

export interface LevelProgress {
  i: number;
  dots: (Result | undefined)[];
}

export interface Settings {
  theme: Theme;
  goal: number;
  goalDay: string;
  lastLv: number;
  chaos: boolean;
}

export interface Store {
  v: 3;
  log: LogEntry[];
  lv: LevelProgress[];
  rev: ReviewItem[];
  set: Settings;
}

/** Data of a generated training task (fields depend on the level) */
export interface TaskData {
  v: string;
  p: number;
  q: number;
  b: number;
  c: number;
  a: number;
  r: number;
  s: number;
  given: boolean;
  all: [number, number][];
  tg: [number, number];
  rows: number;
  first: boolean;
  phase: 1 | 2;
  type: string;
  sq: boolean;
  name: string;
  step: number;
  step2: boolean;
  tip: number;
}
/** Fields a level does not need stay undefined at runtime but are typed as present. */
export type Task = TaskData;

export interface Level {
  name: string;
  title: string;
  pro?: boolean;
  help: string;
  /** Generates task no. i (0–4, increasing difficulty) */
  gen(i: number): Partial<Task>;
  view(t: Task): string;
  bind?(t: Task): void;
  upd?(t: Task): void;
  check?(t: Task): void;
  click?(el: HTMLElement, t: Task): void;
  sol(t: Task): string;
  noCheck?(t: Task): boolean;
}

export interface SessionItem {
  lv: number;
  i: number;
  rid?: string;
}

export type SessionMode = 'stufe' | 'mix' | 'wdh';

export interface Session {
  mode: SessionMode;
  lv: number;
  items: SessionItem[];
  k: number;
  dots: (Result | undefined)[];
}

export interface CurrentTask {
  lv: number;
  i: number;
  it: SessionItem;
  t: Task;
  tries: number;
  solved: boolean;
  t0: number;
  errs: string[];
}

export type WorksheetKind = 'fakt' | 'ausm' | 'quad' | 'luecke' | 'zerl' | 'det';
export type WorksheetType = WorksheetKind | 'mix';

export interface WorksheetOptions {
  typ: WorksheetType;
  n: number;
  max: number;
  neg: 0 | 1;
  vars: 0 | 1;
  sq: 0 | 1;
  cols: number;
  sol: 'anhang' | 'direkt' | 'keine';
  title: string;
  seed: number;
}

export interface WorksheetItem {
  k: WorksheetKind;
  key: string;
  n: number;
  /** Task text */
  QT: string;
  /** Solution text */
  AT: string;
  v: string;
  p: number;
  q: number;
  b: number;
  c: number;
  lt?: 1 | 2;
  ok?: boolean;
  all?: [number, number][];
}

export interface WorksheetResult {
  tries: number;
  t0: number;
  errs: string[];
  st?: 'ok' | 'no';
  msg?: string;
}

export interface WorksheetState {
  o: WorksheetOptions;
  items: WorksheetItem[];
  inter: boolean;
  res: Record<number, WorksheetResult>;
  t0: number;
}
