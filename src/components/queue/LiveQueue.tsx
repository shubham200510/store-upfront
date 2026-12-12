import { BellRing, RefreshCw, Ticket } from 'lucide-react';
import type { TemplateProps } from '@/types/template';
import { reminderText, timeLabel, token, useQueue, waitLabel } from './queue';

const primary =
  'flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#09614e] px-3 py-3 text-sm font-semibold text-white disabled:opacity-50';
export function LiveQueue({ data, cart }: Pick<TemplateProps, 'data' | 'cart'>) {
  const { board, busy, error, join, leave, load } = useQueue(data.business.id);
  if (!board?.started)
    return error ? (
      <button className="m-4 text-sm underline" onClick={load}>
        Queue unavailable · retry
      </button>
    ) : null;
  const mine = board.mine;
  const waiting = mine?.state === 'waiting';
  const serving = mine?.state === 'serving';
  const services = data.business.category === 'salon' ? [...new Set(cart.items.map((i) => i.item.id))] : [];
  return (
    <section
      aria-label="Live queue"
      className="mx-4 my-5 rounded-2xl border border-[#c8e3d9] bg-white p-4 font-sans text-sm text-[#123f34] shadow-sm"
    >
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-base font-bold">
          <Ticket size={19} /> Today's walk-ins
        </h2>
        <button
          className="flex min-h-10 items-center gap-2 text-xs font-medium"
          aria-label="Refresh queue"
          onClick={load}
          disabled={busy}
        >
          {board.open ? 'Open' : 'Entries paused'} <RefreshCw size={14} />
        </button>
      </div>
      <div className="my-3 grid grid-cols-2 gap-2 rounded-xl bg-[#eff8f5] p-3 text-xs" aria-live="polite">
        <div>
          {waiting || serving ? 'Your token' : 'Waiting'}
          <strong className="mt-1 block text-2xl tabular-nums">
            {waiting || serving ? token(mine.num) : board.waiting}
          </strong>
        </div>
        <div className="border-l border-[#c8e3d9] pl-4">
          Now serving
          <strong className="mt-1 block text-2xl tabular-nums">{board.serving ? token(board.serving) : '—'}</strong>
        </div>
        <p className="col-span-2 border-t border-[#c8e3d9] pt-2 text-sm font-medium">
          {serving
            ? "It's your turn. Please go to the desk."
            : waiting
              ? mine.ahead + ' ahead · ' + waitLabel(mine.eta) + ' · Est. ' + timeLabel(mine.eta) + ' IST'
              : 'Estimated wait · ' + waitLabel(board.next)}
        </p>
      </div>
      {waiting ? (
        <div className="space-y-3">
          {mine.code && board.wa ? (
            <>
              <a
                className={primary}
                href={'https://wa.me/' + board.wa + '?text=' + encodeURIComponent('REMIND ' + mine.code)}
                target="_blank"
                rel="noreferrer"
              >
                <BellRing size={16} /> Enable WhatsApp alert
              </a>
              <p className="text-xs leading-relaxed">
                Tap Send in WhatsApp to request one reminder about 30 min before your turn. Less time left? We’ll
                request it right away. Reply STOP to opt out.
              </p>
            </>
          ) : (
            <p role="status">
              {mine.reminder === 'off'
                ? 'WhatsApp alerts not connected. Track your turn here.'
                : reminderText[mine.reminder]}
              {mine.reminder === 'scheduled' && ' · About 30 min before your estimated turn.'}
            </p>
          )}
          <div className="flex flex-wrap justify-between gap-3 text-xs">
            <button className="min-h-9 underline" onClick={() => leave(true)} disabled={busy}>
              Leave queue
            </button>
            {mine.reminder === 'scheduled' && (
              <button className="min-h-9 underline" onClick={() => leave(false)} disabled={busy}>
                Stop alert
              </button>
            )}
          </div>
        </div>
      ) : (
        !serving && (
          <>
            {mine && (
              <p className="mb-2">
                Token {token(mine.num)} {mine.state === 'done' ? 'completed' : 'cancelled'}.
              </p>
            )}
            {board.open && (
              <>
                <button className={primary} disabled={busy} onClick={() => join(services)}>
                  Get live token
                </button>
                <p className="mt-2 text-xs leading-relaxed">
                  For today only. {services.length > 0 ? 'Selected services help estimate wait time. ' : ''}Appointments
                  are booked separately.
                </p>
              </>
            )}
          </>
        )
      )}
      {error && (
        <p role="alert" className="mt-2 text-red-800">
          {error}
        </p>
      )}
    </section>
  );
}
