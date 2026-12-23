export type Entry = {
  id: string;
  /** Stored module ID: 1 training, 2 nutrition, 3 work, 4 finance. */
  m: number;
  /** Local calendar date (YYYY-MM-DD). */
  d: string;
  /** Local start time (HH:mm). */
  t: string;
  title: string;
  type: string;
  /** Minutes for training/work, kcal for meals, NOK for transactions. */
  value: number;
  km?: number;
  end?: string;
  note?: string;
  img?: string;
  demo?: boolean;
};
