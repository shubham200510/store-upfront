import type {Plugin} from 'vite';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

export function offlineShell():Plugin {
  return {
    name:'offline-public-storefront',
    apply:'build',
    enforce:'post',
    generateBundle(_,bundle){
      const assets=Object.keys(bundle).filter(file=>/^assets\/.+\.(js|css)$/.test(file)&&
        !/\/(receiptPdf|html2canvas|purify|index\.es|SuperAdminPage|ClientAdminPage)-/.test(file)).map(file=>'/'+file);
      const worker=readFileSync(new URL('./offline-worker.js',import.meta.url),'utf8');
      const version=createHash('sha256').update(worker+JSON.stringify(assets)).digest('hex').slice(0,16);
      this.emitFile({type:'asset',fileName:'store-worker.js',source:
        'const version='+JSON.stringify(version)+', assets='+JSON.stringify(assets)+';\n'+worker});
    },
  };
}
