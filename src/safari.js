"use strict";

function safariFindBar(){
  return `<div class="page-find" hidden>
    <label>${icon("search",15)}<input data-input="findPage" type="search" placeholder="查找" aria-label="在网页中查找">
      <small aria-live="polite"></small></label>
    ${button("pagePrevious","上一个","chevron-left")}${button("pageNext","下一个","chevron-right")}
    ${button("endPageFind","完成","","完成","soft")}</div>`;
}
function webBody(w){
  return $(".browser-body>.scroll,.web-scroll",w.el);
}
function clearMatches(w){
  const root=webBody(w);
  for(const mark of $$("mark",root))mark.replaceWith(document.createTextNode(mark.textContent));
  root.normalize();
}
function nextMatch(w,move){
  const marks=$$("mark",webBody(w));
  const previous=marks.findIndex(el=>el.classList.contains("found"));
  if(previous!==-1)marks[previous].classList.remove("found");
  const next=(Math.max(0,previous)+move+marks.length)%(marks.length||1);
  const selected=marks[next];
  if(selected){
    selected.classList.add("found");
    selected.scrollIntoView({block:"nearest",inline:"nearest"});
  }
  const query=$(".page-find input",w.el).value;
  $(".page-find small",w.el).textContent=query?(marks.length?(next+1)+" / "+marks.length:"未找到"):"";
  if(selected)signal("webMatch",query);
}
function findOnPage(w,raw){
  const live=activeWeb(w);
  if(live){sendWeb(live,"find",raw);if(!raw)$(".page-find small",w.el).textContent="";return;}
  const term=raw.trim().toLocaleLowerCase();
  clearMatches(w);
  if(term){
    const nodes=[],walker=document.createTreeWalker(webBody(w),NodeFilter.SHOW_TEXT);
    while(walker.nextNode()){
      if(walker.currentNode.data.toLocaleLowerCase().includes(term))nodes.push(walker.currentNode);
    }
    for(const node of nodes){
      const text=node.data,lower=text.toLocaleLowerCase();
      let index=lower.indexOf(term),start=0;
      const content=document.createDocumentFragment();
      while(index!==-1){
        const mark=document.createElement("mark");
        mark.textContent=text.slice(index,index+term.length);
        content.append(text.slice(start,index),mark);
        start=index+term.length;
        index=lower.indexOf(term,start);
      }
      content.append(text.slice(start));
      node.replaceWith(content);
    }
  }
  nextMatch(w,0);
}
function visitPage(address,privateWindow){
  if(privateWindow||(!practiceOnline()&&!address?.startsWith("local~"))||!siteDetails(address))return;
  data.visits=[address,...(data.visits||[]).filter(k=>k!==address)].slice(0,30);
  save();
}
function openInTab(w,url,foreground){
  const s=w.state;
  const id=siteId(url);
  const dest=Math.max(s.slot+1,s.browser.filter(t=>t.pinned).length);
  s.browser.splice(dest,0,safariTab(id));
  if(foreground)s.slot=dest;
  s.overview=false;
  if(!webUrl(id))visitPage(id,s.privateWindow);
  draw(w);
  signal(foreground?"activeLink":"backgroundLink",id);
}
function siteId(url){
  const raw=url.trim().replace(/^https?:\/\//i,"").replace(/\/$/,"");
  const local=Object.keys(pages).find(k=>[k,k+".mac",pages[k].title].includes(raw.toLowerCase()));
  if(local)return local;
  if(typeof devLocalSiteKey==="function"){
    const lk=devLocalSiteKey(url);
    if(lk)return lk;
  }
  if(/^local~\d+/.test(url.trim()))return url.trim();
  if(webUrl(url))return url;
  if(typeof safariResolveInput==="function"){
    const resolved=safariResolveInput(url);
    if(resolved){
      const site=externalSite(resolved);
      if(site)return site;
    }
  }
  if(/^(?:https?:\/\/|(?:[^\s./]+\.)+[^\s./]{2,}(?:[/:?#]|$))/i.test(url.trim())){
    const site=externalSite("https://"+url.trim().replace(/^https?:\/\//i,""));
    if(site)return site;
  }
  return raw||"home";
}
function safariViewOptions(w){
  const current=w&&safariPage(w.state);
  const tab=w&&w.state.browser[w.state.slot];
  return [["bookmarks",w?.state.panel?"隐藏边栏":"显示边栏","",!w],["overview","显示所有标签页","⇧⌘\\",!w],["browserDownloads","显示下载项","⌥⌘L",!w],null,["reader",tab?.reader?"隐藏阅读器":"显示阅读器","⇧⌘R",!siteDetails(current)||!practiceOnline()&&!data.savedArticles?.[current]],
    ["pageZoom:more","放大","⌘+",!w],["pageZoom:less","缩小","⌘−",!w],["pageZoom:reset","实际大小","⌘0",!w],null];
}
function safariCommand(action,arg,w){
  if(action==="safariWindow"){
    const privateWindow=arg==="private";
    const win=launch("safari",{another:true,privateWindow});
    selectAddress(win);
    if(privateWindow)signal("privateWindow");
    return true;
  }
  if(w?.app!=="safari")return false;
  if(webCommand(w,action,arg))return true;
  const s=w.state,tab=s.browser[s.slot];
  switch(action){
    case "pageZoom":{
      const delta=arg==="more"?10:-10;
      tab.zoom=arg==="reset"?100:clamp((tab.zoom||100)+delta,60,220);
      webBody(w).style.zoom=tab.zoom+"%";
      toast("页面缩放　"+tab.zoom+"%");
      signal(action,tab.zoom);break;
    }
    case "pageFind":{
      const row=$(".page-find",w.el);
      row.hidden=false;
      $("input",row).select();signal("pageFind");break;
    }
    case "endPageFind":
      $(".page-find",w.el).hidden=true;clearMatches(w);signal("endPageFind");break;
    case "pagePrevious":case "pageNext":nextMatch(w,action==="pagePrevious"?-1:1);break;
    case "clearVisits":
      dialog("清除历史记录？","将清空练习室中的访问记录。要移除在线网站的 Cookie 和缓存，请打开 Safari 浏览器设置。","清除",()=>{
        data.visits=[];
        for(const key of Object.keys(data.webTitles||{})){
          if(!data.bookmarks.includes(key)&&!data.reading?.includes(key)&&!favoriteSites().includes(key))delete data.webTitles[key];
        }
        save();
        for(const win of wins.values())if(win.app==="safari")draw(win);
      },null,"safari");break;
    case "cloneTab":{
      const copy=structuredClone(s.browser[Number(arg)]);delete copy.pinned;
      s.browser.splice(Number(arg)+1,0,copy);s.slot=Number(arg)+1;
      draw(w);break;
    }
    case "soloTab":closeOtherTabs(w,Number(arg));break;
    default:return false;
  }
  return true;
}
function safariShortcut(e,key,cmd){
  const w=front;
  if(w?.app!=="safari")return false;
  const s=w.state;
  const field=e.target;
  if(!cmd&&field.closest(".bookmark-tree")&&bookmarkKey(w,field,key))return true;
  if(addressChoiceKey(e,w,key,cmd))return true;
  if(cmd&&e.shiftKey&&key==="h"){route("shome");return true;}
  if(cmd&&key===","){browserSettings();return true;}
  if(cmd&&e.altKey&&key==="l"){route("browserDownloads");return true;}
  if(cmd&&e.altKey&&key==="n"&&!s.privateWindow){route("newTabGroup:empty");return true;}
  if(field.matches(".page-find input")&&["enter","escape"].includes(key)){
    route(key==="escape"?"endPageFind":e.shiftKey?"pagePrevious":"pageNext");
    return true;
  }
  if(field.matches(".address")){
    if(key==="escape"){
      field.value=field.defaultValue;field.blur();return true;
    }
    if(cmd&&key==="enter"){
      openInTab(w,field.value,e.shiftKey);return true;
    }
  }
  if(key==="escape"&&!$(".page-find",w.el).hidden){route("endPageFind");return true;}
  if(key==="escape"&&$(".reader-view",w.el)){route("reader");return true;}
  if(cmd&&e.altKey&&["1","2"].includes(key)){
    const panel=key==="1"?"bookmarks":"reading";
    route(s.panel===panel?"bookmarks":"spanel:"+panel);return true;
  }
  if(!cmd||e.altKey)return false;
  if(["arrowup","arrowdown"].includes(key)&&!field.matches("input")){
    const body=webBody(w);
    body.scrollTop=key==="arrowup"?0:body.scrollHeight;return true;
  }
  if(key==="f"){route("pageFind");return true;}
  if(key==="r"&&e.shiftKey){route("reader");return true;}
  if(key==="n"){route(e.shiftKey?"safariWindow:private":"safariWindow");return true;}
  if(key==="y"){route("spanel:visits");return true;}
  if(["=","+","-","0"].includes(key)){
    route("pageZoom:"+(key==="0"?"reset":key==="-"?"less":"more"));return true;
  }
  if(/^[1-9]$/.test(key)&&!s.webApp){
    const i=key==="9"?s.browser.length-1:Number(key)-1;
    if(s.browser[i])route("stab:"+i);
    return true;
  }
  return false;
}
document.addEventListener("input",e=>{
  if(e.target.matches(".page-find input")&&!e.isComposing)findOnPage(getWin(e.target),e.target.value);
});
document.addEventListener("contextmenu",e=>{
  const el=e.target.closest(".safari [data-tab]");
  if(!el)return;
  e.preventDefault();e.stopImmediatePropagation();
  const id=el.dataset.tab;
  safariTabMenu(getWin(el),Number(id),e);
});
document.addEventListener("auxclick",e=>{
  if(e.button!==1)return;
  const tab=e.target.closest(".safari [data-tab]");
  if(tab){closeTab(getWin(tab),tab.dataset.tab);return;}
  const link=e.target.closest(".safari [data-do^='visit:']");
  if(link)openInTab(getWin(link),link.dataset.do.split(":")[1],false);
});
document.addEventListener("scroll",e=>{
  const panel=e.target;
  if(!panel.matches?.(".safari .browser-body>.scroll,.safari .web-scroll"))return;
  const w=getWin(panel);
  if(!w?.el.isConnected||w.state.overview)return;
  const tab=w.state.browser[w.state.slot];
  tab.offsets??={};
  tab.offsets[tab.index]=panel.scrollTop;
},true);
function prepareSafari(w){
  const s=w.state,tab=s.browser[s.slot],root=webBody(w);
  storeTabGroup(w);
  $(".tabs .here",w.el)?.scrollIntoView({block:"nearest",inline:"nearest"});
  if(s.overview)return;
  root.style.zoom=$(".web-pane",w.el)?"100%":(tab.zoom||100)+"%";
  root.scrollTop=tab.offsets?.[tab.index]||0;
  const prev=$("[data-do=sprev]",w.el),next=$("[data-do=snext]",w.el);
  if(prev)prev.disabled=!tab.index;
  if(next)next.disabled=tab.index>=tab.history.length-1;
  prepareWeb(w);
}
