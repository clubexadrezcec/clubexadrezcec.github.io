/* CEC Chess — local read-only snapshot storage. No credentials are stored here. */
(function(){
  'use strict';
  const DB_NAME='cec-chess-offline';
  const DB_VERSION=1;
  const STORE='snapshots';
  function openDb(){
    return new Promise((resolve,reject)=>{
      if(!('indexedDB' in window)){reject(new Error('IndexedDB indisponível'));return;}
      const request=indexedDB.open(DB_NAME,DB_VERSION);
      request.onupgradeneeded=()=>{
        const db=request.result;
        if(!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      };
      request.onsuccess=()=>resolve(request.result);
      request.onerror=()=>reject(request.error||new Error('Não foi possível abrir o armazenamento local.'));
    });
  }
  async function saveSnapshot(data){
    let db;
    try{
      db=await openDb();
      await new Promise((resolve,reject)=>{
        const tx=db.transaction(STORE,'readwrite');
        tx.objectStore(STORE).put({data,savedAt:new Date().toISOString()},'latest');
        tx.oncomplete=resolve;
        tx.onerror=()=>reject(tx.error||new Error('Falha ao salvar os dados locais.'));
        tx.onabort=()=>reject(tx.error||new Error('Salvamento local cancelado.'));
      });
      return true;
    }catch(error){
      console.warn('[CEC offline] Não foi possível salvar o cache local:',error);
      return false;
    }finally{if(db)db.close();}
  }
  async function readSnapshot(){
    let db;
    try{
      db=await openDb();
      return await new Promise((resolve,reject)=>{
        const tx=db.transaction(STORE,'readonly');
        const request=tx.objectStore(STORE).get('latest');
        request.onsuccess=()=>resolve(request.result||null);
        request.onerror=()=>reject(request.error||new Error('Falha ao ler o cache local.'));
      });
    }catch(error){
      console.warn('[CEC offline] Não foi possível ler o cache local:',error);
      return null;
    }finally{if(db)db.close();}
  }
  window.CECOffline={saveSnapshot,readSnapshot};
})();