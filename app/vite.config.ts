import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// No GitHub Pages: ícones, manifest e service worker para instalar na tela de início.
const pwa = (): Plugin => ({
  name: 'pwa-tags',
  transformIndexHtml(html) {
    return html
      .replace('<!--PWA-->', `<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="Treino">
<link rel="apple-touch-icon" href="icon-180.png">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" href="icon-192.png">`)
      .replace('<!--SW-->', `<script>
if("serviceWorker" in navigator){const had=!!navigator.serviceWorker.controller;let rl=false;
navigator.serviceWorker.addEventListener("controllerchange",()=>{if(had&&!rl){rl=true;location.reload()}});
addEventListener("load",()=>navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(r=>r.update()).catch(()=>{}));
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")navigator.serviceWorker.getRegistration().then(r=>r&&r.update()).catch(()=>{})});}
</script>`)
  },
})

export default defineConfig(({ mode }) =>
  mode === 'artifact'
    ? { plugins: [react(), viteSingleFile()], build: { outDir: 'dist-artifact' } }
    : { base: './', plugins: [react(), pwa()], build: { outDir: 'dist' } },
)
