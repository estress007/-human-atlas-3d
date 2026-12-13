import {fileURLToPath} from 'node:url';
import {defineConfig,type Plugin} from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/postcss';

const path=(relative:string)=>fileURLToPath(new URL(relative,import.meta.url));

/** Emit classic defer script/stylesheet tags without module/crossorigin so dist/index.html works over HTTP and file://. */
const classicHtmlPlugin=():Plugin=>({
 name:'classic-html',
 enforce:'post',
 apply:'build',
 transformIndexHtml(html){
  return html
   .replace(/<script\b([^>]*?)\s+type="module"([^>]*?)><\/script>/gi,(_m,a,b)=>{
    const attrs=`${a}${b}`.replace(/\s+crossorigin(?:="[^"]*")?/gi,'');
    return `<script defer${attrs}></script>`;
   })
   .replace(/<link\b([^>]*?\brel="stylesheet"[^>]*?)>/gi,(_m,attrs)=>
    `<link${attrs.replace(/\s+crossorigin(?:="[^"]*")?/gi,'')}>`
   );
 },
});

export default defineConfig({
 root:path('./web'),
 publicDir:path('./public'),
 base:'./',
 plugins:[react(),classicHtmlPlugin()],
 resolve:{alias:{'@':path('./')}},
 css:{postcss:{plugins:[tailwindcss()]}},
 server:{watch:{usePolling:true}},
 build:{
  outDir:path('./dist'),
  emptyOutDir:true,
  cssTarget:'chrome90',
  rolldownOptions:{
   output:{
    format:'iife',
   },
  },
 },
});
