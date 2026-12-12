import type { BusinessWorkspace } from '@/types/workspace';
import { formatINR } from '@/shared/lib/format';

export const posterLanguages = {
  en: { label: 'English', caption: 'Take a look at our selection', scan: 'Scan to explore' },
  hi: { label: 'हिन्दी', caption: 'हमारी पूरी लिस्ट देखें', scan: 'देखने के लिए स्कैन करें' },
  gu: { label: 'ગુજરાતી', caption: 'અમારી પૂરી યાદી જુઓ', scan: 'જોવા માટે સ્કૅન કરો' },
};
export type PosterLanguage = keyof typeof posterLanguages;

export function posterChoices({business, sections, items}: Pick<BusinessWorkspace,'business'|'sections'|'items'>) {
  const visible = new Set(sections.filter(s => s.is_active && s.business_id === business.id).map(s => s.id));
  return items.filter(i => i.business_id === business.id && visible.has(i.section_id) && i.in_stock).flatMap(i => {
    const variants = i.metadata?.variants;
    if (variants?.length) return variants.map(v => ({
      id: i.id + ':' + v.id, item: i.id, label: i.name + ' · ' + v.name, price: formatINR(v.price),
    }));
    return [{ id: i.id, item: i.id, label: i.name + (i.unit_label ? ' · ' + i.unit_label : ''), price: formatINR(i.price) }];
  });
}

export function paintPoster(canvas: HTMLCanvasElement, qr: HTMLCanvasElement, name: string, heading: string,
  price: string, caption: string, scan: string) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const ink = '#0b3b31', ivory = '#fff9ea', mint = '#a8edc5';
  ctx.fillStyle = ink;
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.textAlign = 'center';
  ctx.fillStyle = mint;
  ctx.font = 'bold 49px sans-serif';
  ctx.fillText(name, 540, 125, 920);
  ctx.fillRect(436, 184, 208, 4);

  function fit(value: string, y: number, start: number, height: number, weight: string) {
    for(let size=start; size>=22; size-=2) {
      ctx!.font = weight+' '+size+'px sans-serif';
      const lines: string[] = [];
      for(const word of value.trim().split(/\s+/)) {
        const prev = lines.at(-1);
        if (prev && ctx!.measureText(prev+' '+word).width <= 925) lines[lines.length-1] += ' '+word;
        else lines.push(word);
      }
      if(lines.length*size*1.35>height && size>22) continue;
      lines.forEach((line,index) => ctx!.fillText(line,540,y+(index-(lines.length-1)/2)*size*1.35,925));
      break;
    }
  }
  ctx.fillStyle = ivory;
  fit(heading, price ? 355 : 440, 88, price ? 242 : 400, 'bold');
  ctx.fillStyle = mint;
  ctx.font = 'bold 82px sans-serif';
  ctx.fillText(price, 540, 557, 920);
  ctx.fillStyle = ivory;
  fit(caption, 678, 44, 160, 'normal');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(qr, 330, 798, 420, 420);
  ctx.font = '38px sans-serif';
  ctx.fillText(scan, 540, 1290, 920);
}
