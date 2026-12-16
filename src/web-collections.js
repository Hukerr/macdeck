"use strict";

function siteTiles(ids){
  const rows=ids.map(key=>{
    const site=siteDetails(key);
    if(!site)return "";
    return `<button data-do="visit:${esc(key)}" draggable="true" title="${esc(site.title)}">
      <i style="background-color:${site.color}">${icon(site.glyph,29)}</i><span>${esc(site.title)}</span></button>`;
  });
  return `<div class="sites">${rows.join("")}</div>`;
}
function favoriteSites(){
  return data.safariFavorites||["guide","trip","photo","keys"];
}
function safariStart(s,home,current){
  const prefs=data.startPage||{};
  if(!home){
    const matches=Object.keys(pages).filter(key=>{
      const page=pages[key];
      return (key+page.title+page.sub+page.body).toLowerCase().includes(current.toLowerCase());
    });
    const search=training?"":button("searchOnline","使用必应在线搜索","search","在线搜索「"+esc(current.slice(0,28))+"」","soft");
    return `<div class="startpage"><h2>${matches.length?"搜索结果":"没有匹配的练习网站"}</h2>
      ${siteTiles(matches.length?matches:favoriteSites())}<div>${search}</div>
      <p>试试输入「旅行」「摄影」或 guide.mac</p></div>`;
  }
  const recent=s.privateWindow?[]:(data.visits||[]);
  const reading=(data.reading||[]).filter(key=>!data.safariRead?.includes(key));
  const art=prefs.image&&Object.hasOwn(walls,prefs.image)?` style="background:${esc(wallpaper(prefs.image))}"`:"";
  function cards(label,keys){
    const tiles=keys.slice(0,3).map(key=>{
      const page=siteDetails(key);
      if(!page)return "";
      return `<button data-do="visit:${esc(key)}" title="${esc(page.title)}">
        <img src="assets/${page.hero||"tahoe"}.webp" alt=""><span>${esc(page.title)}</span></button>`;
    }).join("");
    return tiles?`<h2>${label}</h2><div class="reading">${tiles}</div>`:"";
  }
  return `<div class="startpage safari-start ${art?"has-photo":""}"${art}>
    ${s.privateWindow?`<div class="private-info">${icon("glasses",22)}<span>无痕浏览<small>此窗口的访问不会添加到模拟历史记录。</small></span></div>`:""}
    ${!prefs.noFavorites?`<h2>个人收藏</h2>${siteTiles(favoriteSites())}`:""}
    ${typeof safariLiveStartSection==="function"?safariLiveStartSection():""}
    ${!prefs.noRecent?cards(recent.length?"最近访问":"为你推荐",recent.length?recent:["trip","photo","guide"]):""}
    ${!prefs.noReading?cards("阅读列表",reading):""}
    ${button("startControls","编辑起始页","sliders-horizontal","","start-adjust")}
  </div>`;
}
function editStart(w,anchor){
  const prefs=data.startPage||{};
  const check=(key,name)=>`<label><input type="checkbox" data-start-option="${key}" ${prefs[key]?"":"checked"}>${name}</label>`;
  const images=["","mount","lake","sea","peaks","moon"].map(id=>{
    const style=id?`style="background:${esc(wallpaper(id))}"`:"";
    return `<button data-do="startImage:${id}" aria-pressed="${(prefs.image||"")===id}" title="${walls[id]||"无背景图像"}" ${style}>${id?"":icon("x",17)}</button>`;
  }).join("");
  menuFor(anchor,`${check("noFavorites","个人收藏")}${check("noRecent","最近访问")}${check("noReading","阅读列表")}
    <hr><b>背景图像</b><div>${images}</div>`,"start-options",true);
  for(const field of $$("[data-start-option]",pop)){
    field.onchange=()=>{
      (data.startPage??={})[field.dataset.startOption]=!field.checked;
      draw(w);save();signal("startOption",field.dataset.startOption);
    };
  }
  signal("startPanel");
}
function safariTabsMarkup(s){
  if(s.browser.length===1&&!s.browser[0].pinned&&!s.group)return "";
  const rows=s.browser.map((tab,i)=>{
    const site=siteDetails(tabSite(tab),tab);
    const name=esc(tabCaption(tab));
    return `<button draggable="true" data-tab="${i}" title="${name}" class="${i===s.slot?"here":""} ${tab.pinned?"pinned":""}" data-do="stab:${i}">${icon(site?.glyph||"globe",14)}
      <b>${name}</b>${tab.pinned?"":`<span data-do="sclose:${i}" aria-label="关闭标签页">×</span>`}</button>`;
  }).join("");
  return `<nav class="tabs">${rows}</nav>`;
}
function safariSidebar(s){
  if(!s.panel)return "";
  const sections=[["bookmarks","书签","book-open"],["reading","阅读列表","glasses"],["visits","历史记录","history"]];
  const head=sections.map(([key,label,glyph])=>button("spanel:"+key,label,glyph,label,"side "+(s.panel===key?"current":""))).join("");
  const rows=(data[s.panel]||[]).map(id=>{
    const site=siteDetails(id);
    if(!site)return "";
    const read=data.safariRead?.includes(id);
    if(s.panel==="reading"&&s.onlyUnread&&read)return "";
    const mark=s.panel==="reading"?button("markReading:"+id,read?"标记为未读":"标记为已读",read?"circle-check":"circle"):"";
    return `<div class="bookmark-row ${read&&s.panel==="reading"?"was-read":""} ${data.savedArticles?.[id]?"offline-saved":""}">
      ${button("visit:"+id,site.title,site.glyph,"<span>"+esc(site.title)+"</span>","side")}
      ${mark}${button("forget:"+id,"移除","x")}</div>`;
  }).join("");
  const groups=(data.tabGroups||[]).map(group=>groupButton(group.id,group.name,group.tabs.length,s.group===group.id)).join("");
  const ordinary=s.group?s.ordinary?.tabs.length:s.browser.length;
  const groupsPanel=s.privateWindow?"":`<header><b>标签页组</b>${button("tabGroupMenu","添加标签页组","plus")}</header>
    ${groupButton("normal","未分组",ordinary||1,!s.group)}${groups}<hr>`;
  const filter=s.panel==="reading"?button("onlyUnread",s.onlyUnread?"显示全部":"只显示未读","",s.onlyUnread?"显示全部":"只显示未读","reading-filter"):"";
  return `<aside class="safari-side">${groupsPanel}${head}<hr>${filter}${s.panel==="bookmarks"?bookmarkLibrary(s):s.panel==="groups"?"":rows||"<small>暂无项目</small>"}</aside>`;
}
function groupButton(id,name,count,selected){
  return `<button class="side web-group ${selected?"selected":""}" data-do="switchTabGroup:${id}" title="${esc(name)}">
    ${icon(id==="normal"?"copy":"panels-top-left",16)}<span>${esc(name)}</span><small>${count}</small></button>`;
}
function currentSafariGroup(s){
  return data.tabGroups?.find(group=>group.id===s.group);
}
function restoreSafariTabs(w){
  const s=w.state;
  if(s.group&&!currentSafariGroup(s)){delete s.group;delete s.ordinary;}
  if(!s.didLoadPins&&!s.group&&!s.privateWindow&&!s.webApp&&s.browser.length===1&&tabSite(s.browser[0])==="home"){
    const alreadyOpen=[...wins.values()].some(other=>other!==w&&other.app==="safari"&&!other.state.privateWindow&&!other.state.webApp);
    if(!alreadyOpen&&data.pinnedSites?.length){
      const tabs=data.pinnedSites.filter(key=>siteDetails(key)).map(key=>({...safariTab(key),pinned:true}));
      s.browser.unshift(...tabs);s.slot=tabs.length;
    }
  }
  s.didLoadPins=true;
  const current=s.browser[s.slot];
  s.browser.sort((a,b)=>Number(!!b.pinned)-Number(!!a.pinned));
  s.slot=Math.max(0,s.browser.indexOf(current));
}
function storeTabGroup(w){
  const s=w.state,group=currentSafariGroup(s);
  if(!s.browser?.length||s.privateWindow||s.webApp)return;
  if(group){
    group.tabs=structuredClone(s.browser);group.slot=s.slot;
    save();
  }else{
    const pins=s.browser.filter(t=>t.pinned&&siteDetails(tabSite(t))).map(tabSite);
    if(pins.length||s.hadPins){data.pinnedSites=pins;save();}
    s.hadPins=!!pins.length;
  }
}
function restoreGroup(w,id){
  const s=w.state;
  if(s.privateWindow||s.webApp)return;
  const target=id==="normal"?s.ordinary:data.tabGroups?.find(g=>g.id===id);
  if(!target){
    if(id==="normal"&&!s.group)signal("tabGroup","normal");
    return;
  }
  const owner=id==="normal"?null:[...wins.values()].find(win=>win!==w&&win.app==="safari"&&win.state.group===id);
  if(owner){focusWin(owner);signal("tabGroup",id);return;}
  if(id===s.group)return;
  storeTabGroup(w);
  if(!s.group)s.ordinary={tabs:s.browser,slot:s.slot,closed:s.closed};
  s.browser=id==="normal"?target.tabs:structuredClone(target.tabs);
  s.slot=target.slot||0;s.closed=target.closed||[];s.overview=false;
  if(id==="normal"){delete s.group;delete s.ordinary;}
  else s.group=id;
  draw(w);signal("tabGroup",id);
}
function newBrowserGroup(w,mode){
  const s=w.state;
  if(s.privateWindow||s.webApp)return;
  dialog("新建标签页组",mode==="all"?"保存当前打开的 "+s.browser.length+" 个标签页。":"为一起使用的网页取个名字。","创建",name=>{
    if(!wins.has(w.id))return;
    const id=uid();
    const tabs=mode==="all"?structuredClone(s.browser):[safariTab()];
    const group={id,name,tabs,slot:mode==="all"?s.slot:0};
    (data.tabGroups??=[]).push(group);
    if(mode==="all"&&!s.group){
      s.browser=[safariTab()];s.slot=0;s.closed=[];
    }
    s.panel="groups";
    restoreGroup(w,id);save();signal("createdGroup",mode,group);
  },"未命名","safari");
}
function changeGroupName(w,id){
  const group=data.tabGroups?.find(g=>g.id===id);
  if(!group)return;
  dialog("重新命名标签页组","","完成",name=>{
    group.name=name;save();draw(w);signal("renamedGroup",id);
  },group.name,"safari");
}
function removeBrowserGroup(w,id){
  const group=data.tabGroups?.find(g=>g.id===id);
  if(!group)return;
  dialog("删除「"+group.name+"」？","将关闭组内的 "+group.tabs.length+" 个标签页。","删除",()=>{
    for(const win of wins.values())if(win.app==="safari"&&win.state.group===id)restoreGroup(win,"normal");
    data.tabGroups=data.tabGroups.filter(g=>g!==group);
    save();
    for(const win of wins.values())if(win.app==="safari"&&win.state.panel)draw(win);
    signal("removedGroup",id);
  },null,"safari");
}
function changePin(w,index){
  const s=w.state,tab=s.browser[index];
  if(!tab||s.privateWindow||!siteDetails(tabSite(tab)))return;
  tab.pinned=!tab.pinned;
  s.slot=index;
  draw(w);signal("pinSite",tab.pinned?"on":"off",tabSite(tab));
}
function closePinnedOrGrouped(w,index){
  const s=w.state,i=index==null?s.slot:Number(index);
  const tab=s.browser[i];
  if(!tab)return true;
  if(tab.pinned){
    const next=s.browser.findIndex(t=>!t.pinned);
    if(next>=0){s.slot=next;draw(w);}
    else appAction("snew",null,w);
    return true;
  }
  if(s.group&&s.browser.length===1){
    s.closed.push(tab);s.browser=[safariTab()];s.slot=0;
    draw(w);signal("tabclose");return true;
  }
  return false;
}
function transferToGroup(w,index,id){
  const s=w.state,tab=s.browser[index],group=data.tabGroups?.find(g=>g.id===id);
  if(!tab||!group||s.privateWindow||id===s.group)return;
  const owner=[...wins.values()].find(win=>win.app==="safari"&&win.state.group===id);
  s.browser.splice(index,1);
  if(!s.browser.length)s.browser.push(safariTab());
  s.slot=clamp(s.slot-Number(s.slot>index),0,s.browser.length-1);
  if(owner){owner.state.browser.push(tab);draw(owner);}
  else group.tabs.push(structuredClone(tab));
  s.panel="groups";
  draw(w);save();signal("sentToGroup",id,tabSite(tab));
}
function safariTabMenu(w,index,event){
  const s=w.state,tab=s.browser[index];
  focusWin(w);
  const destinations=(data.tabGroups||[]).filter(g=>g.id!==s.group);
  const options=s.privateWindow?[]:[
    ["pinSite:"+index,tab.pinned?"取消固定标签页":"固定标签页","",!siteDetails(tabSite(tab))],
    ...destinations.map(g=>["sendToGroup:"+index+"@"+g.id,"移至「"+g.name+"」"]),null
  ];
  menuAt(event.clientX,event.clientY,[...options,["cloneTab:"+index,"复制标签页"],["soloTab:"+index,"关闭其他标签页","",s.browser.length===1],
    ["tearSafari:"+index,"将标签页移到新窗口","",s.browser.length===1],null,["sclose:"+index,"关闭标签页","⌘W",!!tab.pinned]]);
  signal("siteMenu",tabSite(tab));
}
document.addEventListener("contextmenu",event=>{
  const el=event.target.closest(".web-group,.safari .sites button,.safari .bookmark-row .side");
  if(!el)return;
  event.stopImmediatePropagation();event.preventDefault();
  focusWin(getWin(el));
  const id=el.dataset.do.split(":")[1];
  if(el.matches(".web-group")){
    if(id!=="normal")menuAt(event.clientX,event.clientY,[["renameTabGroup:"+id,"重新命名"],["deleteTabGroup:"+id,"删除"]]);
    return;
  }
  const reading=getWin(el).state.panel==="reading"&&el.closest(".bookmark-row");
  const readingChoices=reading?[["markReading:"+id,data.safariRead?.includes(id)?"标记为未读":"标记为已读"],
    [data.savedArticles?.[id]?"dropArticle:"+id:"saveArticle:"+id,data.savedArticles?.[id]?"移除离线副本":"离线保存"],["forget:"+id,"移除"],null]:[];
  menuAt(event.clientX,event.clientY,[...readingChoices,["visitNew:"+id,"在新标签页中打开"],["toggleFavoriteSite:"+id,favoriteSites().includes(id)?"从个人收藏移除":"添加到个人收藏"]]);
});
let siteDrag;
document.addEventListener("dragstart",event=>{
  const tile=event.target.closest(".safari .sites button");
  if(!tile)return;
  siteDrag=tile.dataset.do.slice(6);
  event.dataTransfer.setData("text/plain",webUrl(siteDrag)||siteDrag+".mac");
  event.dataTransfer.effectAllowed="copyMove";
});
document.addEventListener("dragend",()=>siteDrag=null);
document.addEventListener("dragover",event=>{
  if(siteDrag&&event.target.closest(".safari .sites button"))event.preventDefault();
});
document.addEventListener("drop",event=>{
  const tile=event.target.closest(".safari .sites button");
  if(!siteDrag||!tile)return;
  event.preventDefault();
  const list=[...favoriteSites()],i=list.indexOf(siteDrag),next=list.indexOf(tile.dataset.do.slice(6));
  if(i<0||next<0||i===next)return;
  list.splice(i,1);list.splice(next,0,siteDrag);
  data.safariFavorites=list;siteDrag=null;save();draw(getWin(tile));signal("favoriteOrder",list[0]);
});

function addressChoices(field){
  const w=getWin(field),s=w.state;
  const input=field.value.trim();
  const query=input.toLowerCase();
  if(!query){if(popupType==="address-choices")closePop();return;}
  const matches=site=>{
    const details=siteDetails(site);
    return details&&(details.title+" "+details.sub+" "+(details.url||site+".mac")).toLowerCase().includes(query);
  };
  const results=[];
  const add=(action,label,glyph,detail)=>{
    results.push(`<button data-do="${esc(action)}">${icon(glyph,17)}<span>${esc(label)}</span><small>${esc(detail)}</small></button>`);
  };
  for(const [i,tab] of s.browser.entries())if(i!==s.slot&&matches(tabSite(tab)))add("switchSite:"+i,tabCaption(tab),"copy","切换到标签页");
  const sites=new Set([...data.bookmarks,...(s.privateWindow?[]:data.visits||[]),...Object.keys(pages)]);
  for(const id of sites){
    if(!matches(id)||results.length>=6)continue;
    const details=siteDetails(id);
    add("visit:"+id,details.title,details.glyph,data.bookmarks.includes(id)?"书签":details.sub);
  }
  if(!training&&!webUrl(siteId(input)))add("searchOnline",input,"search","必应搜索");
  if(!results.length){if(popupType==="address-choices")closePop();return;}
  const box=field.parentElement.getBoundingClientRect();
  const width=clamp(box.width,Math.min(330,innerWidth-20),innerWidth-16);
  const html=`<section style="width:${width-18}px">${results.slice(0,7).join("")}</section>`;
  menuAt(box.x+(box.width-width)/2,box.bottom+5,html,"address-choices");
  signal("addressResults",input);
}
document.addEventListener("input",event=>{
  if(!event.isComposing&&event.target.matches(".safari .address"))addressChoices(event.target);
});
document.addEventListener("pointerdown",event=>{
  if(event.target.closest(".address-choices button"))event.preventDefault();
},true);
function addressChoiceKey(event,w,key,cmd){
  if(!event.target.matches(".address")||popupType!=="address-choices")return false;
  if(["arrowup","arrowdown"].includes(key)&&!cmd){
    cycle(pop,key==="arrowdown"?1:-1);return true;
  }
  if(key==="enter"){
    const chosen=$("button.current",pop);
    if(chosen&&!cmd){chosen.click();return true;}
    closePop();
  }
  return false;
}
function safariCollectionCommand(action,arg,w,el){
  if(w?.app!=="safari")return false;
  const s=w.state;
  if(bookmarkAction(w,action,arg)||readerAction(w,action,arg,el))return true;
  switch(action){
    case "tabGroupMenu":
      menuFor(el,[["newTabGroup:empty","新建空白标签页组","⌃⌘N"],["newTabGroup:all","用 "+s.browser.length+" 个标签页新建标签页组"]]);
      signal("groupMenu");break;
    case "newTabGroup":newBrowserGroup(w,arg);break;
    case "switchTabGroup":restoreGroup(w,arg);break;
    case "renameTabGroup":changeGroupName(w,arg);break;
    case "deleteTabGroup":removeBrowserGroup(w,arg);break;
    case "pinSite":changePin(w,Number(arg));break;
    case "sendToGroup":{
      const [index,id]=arg.split("@");transferToGroup(w,Number(index),id);break;
    }
    case "tearSafari":tearTab(w,Number(arg));break;
    case "switchSite":appAction("stab",arg,w);signal("switchSite",safariPage(s));break;
    case "startControls":editStart(w,el);break;
    case "startImage":
      (data.startPage??={}).image=arg;draw(w);save();signal("startImage",arg);break;
    case "toggleFavoriteSite":{
      const favorites=favoriteSites();
      data.safariFavorites=favorites.includes(arg)?favorites.filter(id=>id!==arg):[...favorites,arg];
      save();draw(w);signal("favoriteSite",data.safariFavorites.includes(arg)?"on":"off",arg);break;
    }
    case "visitNew":openInTab(w,arg,true);break;
    case "markReading":{
      const read=new Set(data.safariRead);
      if(read.has(arg))read.delete(arg);else read.add(arg);
      data.safariRead=[...read];save();draw(w);signal("readingMarked",read.has(arg)?"read":"unread",arg);break;
    }
    case "onlyUnread":s.onlyUnread=!s.onlyUnread;draw(w);signal("unreadOnly",s.onlyUnread);break;
    default:return false;
  }
  return true;
}


const readerArticles=new WeakMap();
function readerSource(tab){
  const site=tabSite(tab);
  const previous=readerArticles.get(tab);
  if(previous?.site===site)return previous;
  if(data.savedArticles?.[site])return data.savedArticles[site];
  if(!Object.hasOwn(pages,site))return;
  const page=pages[site];
  return {site,title:page.sub,body:page.body};
}
function readerMarkup(article){
  const options=data.readerStyle||{};
  const size=clamp(Number(options.size)||18,13,30);
  const paper=["cream","white","gray","night"].includes(options.paper)?options.paper:"system";
  const source=webUrl(article.site);
  const label=source?new URL(source).hostname:article.site+".mac";
  return `<div class="reader-paper ${paper}" style="--reader-font:${size}px">
    <article class="reader-view ${options.sans?"sans":""}"><small>${esc(label)}</small>
    <h1>${esc(article.title)}</h1>${article.body.split(/\n{2,}/).map(text=>`<p>${esc(text)}</p>`).join("")}</article></div>`;
}
function keepArticle(w,article){
  const saved=data.savedArticles??={};
  saved[article.site]=article;
  data.reading=[article.site,...(data.reading||[]).filter(id=>id!==article.site)];
  if(webUrl(article.site))(data.webTitles??={})[article.site]=article.title;
  save();draw(w);toast("这篇文章已存入阅读列表，离线时可以继续阅读。");signal("offlineArticle",article.site);
}
function receiveArticle(session,value){
  const request=session.articleRequest;
  delete session.articleRequest;
  if(!request||request.site!==tabSite(session.tab))return;
  let body;
  try{body=JSON.parse(value);}catch{body="";}
  if(typeof body!=="string"||!body.trim())return toast("这一页没有可提取的文章正文。");
  const article={site:request.site,title:tabCaption(session.tab),body:body.slice(0,160000)};
  readerArticles.set(session.tab,article);
  if(request.save)keepArticle(session.w,article);
  else{
    session.tab.reader=true;
    if(session.tab===session.w.state.browser[session.w.state.slot])draw(session.w);
    signal("reader","on");
  }
}
function readerOptions(w,anchor){
  const opts=data.readerStyle||{};
  const colors=[["system","跟随系统"],["white","白色"],["cream","米色"],["gray","灰色"],["night","夜间"]];
  const choices=colors.map(([id,label])=>`<button data-do="readerPaper:${id}" class="${id}" title="${label}" aria-label="${label}" aria-pressed="${(opts.paper||"system")===id}">${(opts.paper||"system")===id?icon("check",15):""}</button>`).join("");
  const html=`<div class="reader-sizes">${button("readerSize:less","减小字号","","A") }<small>${opts.size||18} 磅</small>${button("readerSize:more","增大字号","","A")}</div>
    <div class="reader-papers">${choices}</div>
    <button data-do="readerFont:serif">宋体${!opts.sans?icon("check",15):""}</button>
    <button data-do="readerFont:sans">无衬线体${opts.sans?icon("check",15):""}</button>
    <hr>${button("saveArticle","离线保存","download","离线保存","side")}${button("reader","隐藏阅读器","book-open","隐藏阅读器","side")}`;
  menuFor(anchor,html,"reader-options");
  signal("readerOptions");
}
function readerAction(w,action,arg,el){
  const s=w.state,tab=s.browser[s.slot],site=tabSite(tab);
  switch(action){
    case "readerOptions":readerOptions(w,el);break;
    case "readerSize":case "readerPaper":case "readerFont":{
      const style=data.readerStyle??={};
      if(action==="readerSize")style.size=clamp((style.size||18)+(arg==="more"?2:-2),13,30);
      if(action==="readerPaper")style.paper=arg;
      if(action==="readerFont")style.sans=arg==="sans";
      save();draw(w);
      const anchor=$("[data-do=readerOptions]",w.el);
      if(anchor)readerOptions(w,anchor);
      signal(action,arg);break;
    }
    case "dropArticle":delete data.savedArticles[arg];save();draw(w);break;
    case "saveArticle":case "reader":{
      const saveCopy=action==="saveArticle";
      const key=arg||site;
      if(!saveCopy&&$(".reader-view",w.el)){
        if(!practiceOnline())return toast("离线阅读时可以从阅读列表切换文章。");
        tab.reader=false;draw(w);signal("reader","off");break;
      }
      const content=readerSource(key===site?tab:safariTab(key));
      if(content){
        if(saveCopy)keepArticle(w,content);
        else{tab.reader=true;s.overview=false;draw(w);signal("reader","on");}
        break;
      }
      if(!practiceOnline()||!webUrl(key))return true;
      if(key!==site)browse(w,key);
      const session=activeWeb(w);
      if(!session||session.error)return toast("请先打开这篇网页。");
      session.articleRequest={site:key,save:saveCopy};
      if(!session.loading)sendWeb(session,"article");
      break;
    }
    default:return false;
  }
  return true;
}

