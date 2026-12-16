"use strict";

const storageKey="mac-training-v1";
let storageReady=false;
let writePending=Promise.resolve(true);
let database;
let nextWrite=0;
let revision=0;
let lastSavedJson=null;

function readSmallSnapshot(){
  try{return JSON.parse(localStorage.getItem(storageKey));}
  catch{return null;}
}
function openArchive(){
  if(database)return database;
  database=new Promise((resolve,reject)=>{
    const open=indexedDB.open("MacPracticeWorkspaces",1);
    open.onupgradeneeded=()=>open.result.createObjectStore("workspaces");
    open.onsuccess=()=>resolve(open.result);
    open.onerror=()=>reject(open.error);
  });
  database.catch(()=>{database=null;});
  return database;
}
function saveLarge(snapshot,sequence){
  return openArchive().then(db=>new Promise((resolve,reject)=>{
    if(sequence!==nextWrite){resolve(true);return;}
    const tx=db.transaction("workspaces","readwrite");
    const store=tx.objectStore("workspaces");
    const slot=1-revision;
    store.put(snapshot,slot);
    tx.onabort=()=>reject(tx.error);
    tx.oncomplete=()=>{
      if(sequence!==nextWrite){resolve(true);return;}
      try{
        localStorage.setItem(storageKey,JSON.stringify({large:true,revision:slot}));
        revision=slot;
        resolve(true);
      }catch(error){reject(error);}
    };
  }));
}
function persistSnapshot(state){
  const snapshot=JSON.stringify(state);
  if(snapshot===lastSavedJson){
    writePending=Promise.resolve(true);
    return writePending;
  }
  const sequence=++nextWrite;
  lastSavedJson=null;
  if(snapshot.length<1800000){
    try{
      localStorage.setItem(storageKey,snapshot);
      lastSavedJson=snapshot;
      writePending=Promise.resolve(true);
      return writePending;
    }catch{}
  }
  // Update the pointer only after the inactive slot commits. A failed update leaves the previous revision readable.
  writePending=saveLarge(snapshot,sequence).then(ok=>{
    if(ok&&sequence===nextWrite)lastSavedJson=snapshot;
    return ok;
  }).catch(()=>{
    if(sequence!==nextWrite)return true;
    toast("本地空间不足，请减少练习文件后再保存。");
    return false;
  });
  return writePending;
}
async function restoreLargeSnapshot(pointer){
  document.body.inert=true;
  try{
    const db=await openArchive();
    revision=pointer.revision;
    const raw=await new Promise((resolve,reject)=>{
      const tx=db.transaction("workspaces","readonly");
      const read=tx.objectStore("workspaces").get(revision);
      read.onsuccess=()=>resolve(read.result);
      read.onerror=()=>reject(read.error);
    });
    const snapshot=JSON.parse(raw);
    if(!snapshot?.space?.files)throw new Error("Invalid workspace");
    useSnapshot(snapshot);
    startDesktop();
  }catch{
    byId("toast").textContent="上次的练习资料暂时无法读取，请重新打开练习室。";
    byId("toast").hidden=false;
  }finally{document.body.inert=false;}
}
async function prepareClose(){
  try{
    if(!storageReady){native.postMessage("flushed");return;}
    document.body.inert=true;
    if(transferJob)await transferJob.done;
    await stopRecording();
    if(shotDB){
      const tx=shotDB.transaction("images","readonly");
      tx.objectStore("images").count();
      await new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onabort=reject;});
    }
    let pending=flush();
    let ok=await pending;
    while(pending!==writePending){
      pending=writePending;ok=await pending;
    }
    native.postMessage(ok?"flushed":"saveFailed");
  }catch{native.postMessage("saveFailed");}
  finally{document.body.inert=false;}
}
