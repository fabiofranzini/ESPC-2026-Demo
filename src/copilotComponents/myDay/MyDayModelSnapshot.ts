export interface IMyDayModelSnapshot extends Record<string, unknown> {
  readonly source: 'mock';
  readonly mode: string;
  readonly focus: string;
  readonly panel: string;
  readonly summary: string;
}
