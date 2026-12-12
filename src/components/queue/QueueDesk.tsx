import { useState } from 'react';
import { BellRing, RefreshCw, TicketPlus } from 'lucide-react';
import { buttonClass, primaryClass, fieldClass } from '@/components/admin/adminUi';
import { token, useQueue, reminderText, waitLabel, timeLabel } from './queue';

export function QueueDesk({ shop }: { shop: string }) {
  const { board, load, manage, join, busy, error } = useQueue(shop, true);
  const [minutes, setMinutes] = useState('15');
  const line = board?.started ? (board.line?.filter((t) => t.state === 'waiting') ?? []) : [];
  const first = line[0];
  return (
    <div className="space-y-5 text-stone-900">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-semibold">Today’s walk-ins</h3>
          <p className="text-sm text-stone-600">One queue for this location · Times in IST</p>
        </div>
        <button className={buttonClass} disabled={busy} onClick={load}>
          <RefreshCw size={15} />
          Refresh queue
        </button>
      </div>
      {error && (
        <p role="alert" className="text-red-800">
          {error}
        </p>
      )}
      {!board ? (
        !error && <p role="status">Loading queue…</p>
      ) : (
        <>
          {!board.started ? (
            <form
              className="max-w-lg space-y-5 rounded-xl border border-stone-200 bg-white p-6"
              onSubmit={(e) => {
                e.preventDefault();
                void manage('open', null, Number(minutes));
              }}
            >
              <h4 className="text-xl font-semibold">Start today’s queue</h4>
              <p className="text-sm">
                Customers can join from your storefront QR. You can also add people at the desk. Token numbers reset
                each day.
              </p>
              <label className="grid gap-2 text-sm font-medium">
                Average minutes per visit
                <input
                  type="number"
                  min={2}
                  max={120}
                  required
                  className={fieldClass}
                  value={minutes}
                  onChange={(e) => setMinutes(e.target.value)}
                />
              </label>
              <button className={primaryClass} disabled={busy}>
                Open live queue
              </button>
            </form>
          ) : (
            <>
              <section className="rounded-xl bg-[#0c372d] p-5 text-white sm:p-7">
                <div aria-live="polite" className="grid grid-cols-2 gap-y-5 sm:grid-cols-4">
                  {[
                    ['Now serving', board.serving ? token(board.serving) : '—'],
                    ['Waiting', board.waiting],
                    ['Next token', first ? token(first.num) : '—'],
                    ['New arrival wait', waitLabel(board.next)],
                  ].map(([title, value]) => (
                    <div key={title}>
                      <p className="text-sm text-emerald-100">{title}</p>
                      <strong className="mt-1 block text-2xl tabular-nums">{value}</strong>
                    </div>
                  ))}
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    disabled={busy || (!first && !board.serving)}
                    className="rounded-lg bg-[#abf0ce] px-5 py-3 font-semibold text-[#10342c] disabled:opacity-50"
                    onClick={() => manage(first ? 'next' : 'finish', first?.num ?? board.serving)}
                  >
                    {first
                      ? 'Call next · ' + token(first.num)
                      : board.serving
                        ? 'Finish ' + token(board.serving)
                        : 'Waiting for arrivals'}
                  </button>
                  <button
                    className="rounded-lg border border-white/50 px-4 py-2 font-medium"
                    disabled={busy}
                    onClick={() => manage('delay', null, 10)}
                  >
                    +10 min delay
                  </button>
                </div>
                {first && board.serving && (
                  <p className="mt-3 text-xs text-emerald-100">
                    Calling the next person completes {token(board.serving)}.
                  </p>
                )}
              </section>
              <section className="overflow-hidden rounded-xl border border-stone-200 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 p-4">
                  <div>
                    <h4 className="font-semibold">Waiting list · {line.length}</h4>
                    <p className="text-xs text-stone-600">
                      {board.open ? 'Accepting tokens' : 'New tokens paused'} · {board.minutes} min average
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      className={buttonClass}
                      disabled={busy}
                      onClick={() => manage(board.open ? 'pause' : 'resume')}
                    >
                      {board.open ? 'Pause entries' : 'Resume entries'}
                    </button>
                    <button className={primaryClass} disabled={busy || !board.open} onClick={() => join()}>
                      <TicketPlus size={16} />
                      Add walk-in
                    </button>
                  </div>
                </div>
                {!line.length && (
                  <p className="p-6 text-sm text-stone-600">Nobody waiting. Scan the storefront QR or add a walk-in.</p>
                )}
                {line.map((t) => (
                  <div
                    key={t.num}
                    className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 p-4"
                  >
                    <strong className="text-xl tabular-nums">{token(t.num)}</strong>
                    <span className="text-sm">
                      Est. {timeLabel(t.eta)} · {t.duration} min
                    </span>
                    <span className="rounded-full bg-stone-100 px-3 py-1 text-xs">{reminderText[t.reminder]}</span>
                    <button
                      className={buttonClass}
                      disabled={busy}
                      aria-label={'Remove ' + token(t.num)}
                      onClick={() => {
                        if (window.confirm('Remove ' + token(t.num) + ' from today’s queue?'))
                          void manage('cancel', t.num);
                      }}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </section>
            </>
          )}
          <p className="flex items-start gap-2 text-sm text-stone-600">
            <BellRing size={16} className="shrink-0" />
            {board.wa
              ? 'Customers can opt in on their phone for one WhatsApp reminder about 30 minutes before their estimated turn.'
              : 'WhatsApp alerts are not connected for this shop. Customers can still follow their token on the storefront.'}
          </p>
        </>
      )}
    </div>
  );
}
