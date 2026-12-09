/* CEC Chess — app-shell service worker. Database/API responses are never cached here. */
'use strict';
const CACHE_NAME='cec-chess-shell-v1';
const SUPABASE_CDN='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
const APP_FILES=['/','/index.html','/manifest.webmanifest','/offline.js','/assets/cavalo-cec.svg','/assets/cec-app-icon.svg'];
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE_NAME);
    await cache.addAll(APP_FILES);
    const cdnRequest=new Request(SUPABASE_CDN,{mode:'cors',cache:'reload'});
    const cdnResponse=await fetch(cdnRequest);
    if(!cdnResponse.ok) throw new Error('Não foi possível preparar a biblioteca necessária para uso offline.');
    await cache.put(SUPABASE_CDN,cdnResponse);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(key=>key.startsWith('cec-chess-')&&key!==CACHE_NAME).map(key=>caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET') return;
  const url=new URL(request.url);
  if(url.origin===self.location.origin){
    if(request.mode==='navigate'){
      event.respondWith((async()=>{
        try{
          const response=await fetch(request);
          const cache=await caches.open(CACHE_NAME);
          cache.put('/index.html',response.clone());
          return response;
        }catch(_error){
          return (await caches.match('/index.html'))||Response.error();
        }
      })());
      return;
    }
    event.respondWith((async()=>{
      const cached=await caches.match(request);
      if(cached)return cached;
      try{
        const response=await fetch(request);
        if(response.ok){
          const cache=await caches.open(CACHE_NAME);
          cache.put(request,response.clone());
        }
        return response;
      }catch(_error){return Response.error();}
    })());
    return;
  }
  if(url.href===SUPABASE_CDN){
    event.respondWith((async()=>{
      const cached=await caches.match(SUPABASE_CDN);
      if(cached)return cached;
      return fetch(request);
    })());
  }
});