import { AnimatePresence, motion } from 'framer-motion';
import { Check, ExternalLink, MessageCircle, Star } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { Link } from 'react-router-dom';
import { SITE_ORIGIN } from '@/lib/pageSeo';
import { getStorefrontUrl } from '@/lib/qr';
import { landingDemos } from './landingContent';

const demo = landingDemos[0];
const destination = getStorefrontUrl(demo.business.slug, SITE_ORIGIN);

const sceneClass = 'absolute inset-0 grid content-center justify-items-center gap-2 px-3 pb-3 pt-8 text-center';

export function ScrollStoryPhone({ index, title, reduceMotion }: { index: number; title: string; reduceMotion: boolean }) {
  return (
    <div className="relative isolate h-[218px] overflow-hidden rounded-xl bg-[var(--landing-ivory)] text-[var(--landing-obsidian)] sm:h-[255px]">
      <span className="absolute left-1/2 top-2 z-10 h-3 w-14 -translate-x-1/2 rounded-full bg-[#0B0D10]" aria-hidden="true" />
      <AnimatePresence initial={false} mode="wait">
        <motion.div key={index} className={sceneClass} aria-label={title}
          initial={reduceMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: -6 }} transition={{ duration: reduceMotion ? 0 : 0.2 }}>
          {index === 0 && (
            <>
              <div className="relative size-28 rounded-lg border border-[#B48A28]/40 bg-white p-1.5 sm:size-32">
                <QRCodeSVG value={destination} title="QR code for the café storefront demo" marginSize={4} className="size-full" />
                {!reduceMotion && <motion.span aria-hidden="true" className="pointer-events-none absolute inset-x-1.5 top-1.5 h-px bg-emerald-600/80"
                  animate={{ y: [0, 98, 0] }} transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }} />}
              </div>
              <Link to={`/${demo.business.slug}`} className="inline-flex min-h-10 items-center gap-1.5 text-xs font-bold text-[#146348] underline-offset-4 hover:underline">
                Open café demo <ExternalLink size={13} aria-hidden="true" />
              </Link>
            </>
          )}
          {index === 1 && (
            <>
              <MessageCircle size={25} className="text-[#146348]" aria-hidden="true" />
              <p className="text-sm font-bold">Example WhatsApp order</p>
              <div className="w-full max-w-[220px] rounded-xl border border-[#CEDDD2] bg-[#E6F0E8] p-3 text-left text-xs leading-relaxed">
                <p className="mb-1 font-semibold">{demo.business.name}</p>
                <p>2 × Iced Latte</p>
                <p>1 × Cappuccino</p>
                <p className="mt-1 flex items-center gap-1 text-[#345849]"><Check size={14} aria-hidden="true" /> Table 4</p>
              </div>
            </>
          )}
          {index === 2 && (
            <>
              <span className="grid size-12 place-items-center rounded-full bg-[#F8EED3] text-[#795D1F]"><Star size={23} aria-hidden="true" /></span>
              <p className="text-sm font-bold">Your Google review page</p>
              <p className="mx-auto max-w-[210px] text-xs leading-relaxed text-[#4D514A]">The review QR gives each customer the same direct link to Google.</p>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
