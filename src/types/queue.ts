export type Reminder = 'off' | 'scheduled' | 'sending' | 'accepted' | 'delivered' | 'failed' | 'unknown' | 'stopped';
export type Ticket = {
  num: number;
  state: 'waiting' | 'serving' | 'done' | 'cancelled';
  eta: string;
  reminder: Reminder;
};
export type Board =
  | { day: string; open: boolean; started: false; wa: string | null }
  | {
      day: string;
      started: true;
      open: boolean;
      minutes: number;
      wa: string | null;
      serving: number | null;
      waiting: number;
      next: string;
      mine: (Ticket & { code: string | null; ahead: number }) | null;
      line: (Ticket & { duration: number })[] | null;
    };
