"use strict";

// Window positions refer to persistent desktops. Full-screen slots are rebuilt on login.
function windowRecord(w,slots=desktopSlots){
  const state={...w.state};
  if(state.privateWindow||w.app==="class")return;
  if(w.app==="text"&&state.file){delete state.body;delete state.rich;}
  delete state.pdfHistory;
  if(w.app==="finder"){
    const list=$(".filearea",w.el);
    if(list&&list.isConnected&&!w.el.hidden)storePosition(w);
  }
  const field=$(".editor",w.el);
  const caret=field?editorPosition(field):null;
  const home=slots[w.homeSpace||w.space]||"main";
  return {app:w.app,state,caret,home,mode:w.mode,screen:immersed(w)?w.space:null,side:w.side,splitRatio:w.splitRatio,
    tileX:w.tileX,tileY:w.tileY,stageGroup:w.stageGroup,positioned:w.positioned,rect:w.rect,
    min:w.min,hidden:w.hidden,layer:Number(w.el.style.zIndex)};
}
function captureSession(){
  const workspace=training?freeWorkspace:null;
  const list=training?workspace?.items||[]:[...wins.values()];
  const slots=workspace?.desktopSlots||desktopSlots;
  const windows=list.map(w=>windowRecord(w,slots)).filter(Boolean).sort((a,b)=>a.layer-b.layer);
  return {windows};
}
function savedApplication(app){
  if(data.prefs.closeWindows||app==="class"||app==="finder")return;
  const rows=[...wins.values()].filter(w=>w.app===app).map(w=>windowRecord(w)).filter(Boolean);
  if(!rows.length)return;
  (data.closedApps??={})[app]=rows.sort((a,b)=>a.layer-b.layer);
}
function restoreWindowRecords(records,login=false){
  const restored=[],screens=new Map();
  for(const item of records){
    const {app,state}=item;
    if(!appInfo[app]||!isInstalled(app)||!state||state.privateWindow)continue;
    if(state.webApp&&!data.webApps?.[state.webApp])continue;
    if(state.file&&(!data.files[state.file]||trashed(state.file)||disconnectedFile(state.file)))continue;
    if(app==="finder"){
      for(const tab of state.tabs){
        tab.path=tab.path.map(id=>disconnectedFile(id)?"network":places[id]||data.smart?.[id]||tagIndex(id)>=0||data.files[id]?.kind==="folder"?id:"home");
        tab.selected=(tab.selected||[]).filter(id=>virtualItem(id));
      }
    }
    if(app==="phone"&&state.screen==="file"&&!inPhone(state.selected))state.screen="files";
    const w=freshWindow(app);
    const home=Math.max(1,desktopSlots.indexOf(item.home));
    Object.assign(w,{state,rect:item.rect,positioned:item.positioned,space:home,stageGroup:item.stageGroup,
      offset:0,mode:item.mode,side:item.side,splitRatio:item.splitRatio,tileX:item.tileX,tileY:item.tileY,
      min:login&&item.min,hidden:login&&item.hidden});
    if(immersed(w)){
      if(!screens.has(item.screen)){
        screens.set(item.screen,++spaces);
        desktopSlots.push(null);
      }
      w.homeSpace=home;w.space=screens.get(item.screen);
    }
    w.el.style.zIndex=++z;
    running.add(app);
    fit(w);draw(w);
    if(app==="finder")restorePosition(w);
    restored.push({w,caret:item.caret});
  }
  for(const {w} of restored)if(w.mode==="split"&&!partnerOf(w))w.mode="full";
  const last=restored.findLast(({w})=>!w.min&&!w.hidden);
  if(!last){syncChrome();return;}
  const {w,caret}=last;
  focusWin(w);
  if(caret){
    const editor=$(".editor",w.el);
    if(editor?.matches(".editor.rich")||editor?.isContentEditable)applyNotePosition(editor,caret);
    else editor?.setSelectionRange(caret.start,caret.end);
    if(editor)editor.scrollTop=caret.scroll;
  }
  return w;
}
function reopenApp(app,params){
  const rows=data.closedApps?.[app];
  if(!rows)return;
  if(params.privateWindow||params.webApp)return;
  delete data.closedApps[app];save();
  if(data.prefs.closeWindows||!rows.length||Object.keys(params).length)return;
  const w=restoreWindowRecords(rows);
  if(!w)return;
  rememberApp(app);signal("open",app);signal("reopened",app);
  return w;
}
function restoreLogin(){
  const previous=data.loginSession;
  delete data.loginSession;
  if(!previous?.windows?.length||!data.prefs.reopenDesktop)return;
  restoreWindowRecords(previous.windows,true);
  save();
}
