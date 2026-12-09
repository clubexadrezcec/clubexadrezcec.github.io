/* CEC Chess — cache only the app shell and required public libraries. */
'use strict';
const CACHE_NAME='cec-chess-shell-v2';
const SUPABASE_CDN='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
const APP_FILES=['/','/index.html','/manifest.webmanifest','/offline.js','/offline-tournament.js','/assets/cavalo-cec.svg','/assets/cec-app-icon.svg'];
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE_NAME);await cache.addAll(APP_FILES);try{const req=new Request(SUPABASE_CDN,{mode:'cors',cache:'reload'});const response=await fetch(req);if(response.ok)await cache.put(SUPABASE_CDN,response);}catch(error){console.warn('[CEC SW] CDN indisponível durante instalação; app shell preservado.',error);}await self.skipWaiting();})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith('cec-chess-')&&k!==CACHE_NAME).map(k=>caches.delete(k)));await self.clients.claim();})()));
self.addEventListener('fetch',event=>{const req=event.request;if(req.method!=='GET')return;const url=new URL(req.url);
 if(url.origin===self.location.origin){if(req.mode==='navigate'){event.respondWith((async()=>{try{const response=await fetch(req);if(response.ok){const cache=await caches.open(CACHE_NAME);await cache.put('/index.html',response.clone());}return response;}catch(_){return (await caches.match('/index.html'))||Response.error();}})());return;}
 event.respondWith((async()=>{const cached=await caches.match(req);if(cached)return cached;try{const response=await fetch(req);if(response.ok){const cache=await caches.open(CACHE_NAME);await cache.put(req,response.clone());}return response;}catch(_){return Response.error();}})());return;}
 if(url.href===SUPABASE_CDN)event.respondWith((async()=>{const cached=await caches.match(SUPABASE_CDN);if(cached)return cached;return fetch(req);})());
});