import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
export default defineConfig({base: process.env.VITE_BASE_PATH || '/', plugins: [react(), VitePWA({registerType:'autoUpdate', manifest:{name:'Shelf — your reading life',short_name:'Shelf',description:'A quiet home for your books',theme_color:'#161815',background_color:'#161815',display:'standalone',icons:[{src:'icon.svg',sizes:'any',type:'image/svg+xml',purpose:'any'},{src:'icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'},{src:'icon-512.png',sizes:'512x512',type:'image/png',purpose:'any maskable'}]},workbox:{navigateFallback:'index.html'}})]});
