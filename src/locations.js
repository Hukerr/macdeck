"use strict";

function pathChoices(raw,base){
  const text=raw.trim().normalize("NFC").toLowerCase();
  const placesList=["home","desktop","documents","downloads","pictures","apps","utilities","cloud","trash","musicFiles","movies","publicFiles","library",...libraryChildren];
  if(data.shareMounted)placesList.push("workshare");
  const recent=(data.folderHistory||[]).filter(id=>!disconnectedFile(id)&&(places[id]||data.files[id]?.kind==="folder"&&!trashed(id)));
  const folders=entries().filter(([id,f])=>f.kind==="folder"&&!trashed(id)).map(([id])=>id);
  const keys=[...new Set([...recent,...placesList,...folders])];
  const current=base||(front?.app==="finder"?currentDir(front):"home");
  const rows=[];
  for(const id of keys){
    const path=posixPath(id);
    const short=path.replace(/^\/Users\/guest(?=\/|$)/,"~");
    const names=[path,short,placeName(id),short.slice(short.lastIndexOf("/")+1)];
    if(id==="apps"||id==="utilities")names.push("~"+path);
    const ancestors=parents(id);
    const localized=ancestors.map(placeName).join("/");
    names.push(localized,"~/"+localized,"/Users/guest/"+localized);
    if(ancestors.includes(current))names.push(ancestors.slice(ancestors.indexOf(current)+1).map(placeName).join("/"));
    const normalized=names.map(name=>name.toLowerCase());
    const exact=!!text&&text!=="/"&&normalized.includes(text.replace(/\/$/,""));
    const prefix=normalized.some(name=>name.startsWith(text));
    if(!exact&&!prefix&&!normalized.some(name=>name.includes(text)))continue;
    rows.push({id,path,short,rank:exact?0:prefix?1:2});
  }
  return rows.sort((a,b)=>a.rank-b.rank).slice(0,12);
}
function resolveFolder(raw,w,base=currentDir(w)){
  const aliases={"~":"home",users:"home",guest:"home",...Object.fromEntries(Object.entries(directoryNames).map(([id,name])=>[name.toLowerCase(),id]))};
  let dir=raw.startsWith("/")?"drive":base;
  for(const part of raw.split("/").filter(Boolean)){
    if(part===".")continue;
    if(part===".."){dir=enclosingFolder(dir);continue;}
    const name=part.toLowerCase();
    const child=folderItems(dir).find(([,f])=>f.kind==="folder"&&f.name.toLowerCase()===name);
    if(child){dir=child[0];continue;}
    if(!places[dir])return;
    const place=Object.keys(places).find(id=>placeName(id).toLowerCase()===name);
    dir=place||(Object.hasOwn(aliases,name)?aliases[name]:null);
    if(!dir)return;
  }
  return dir;
}
function goToFolder(w,initial=""){
  overlay("path-picker",`<form class="glass" aria-label="前往文件夹">
    <header>前往文件夹</header><label>${icon("folder",19)}
      <input spellcheck="false" name="path" aria-label="文件夹路径" autocomplete="off" placeholder="输入路径，例如 ~/Downloads" value="${esc(initial)}">
    </label>
    <small class="path-section"></small><div class="path-choices scroll"></div>
    <small class="path-error" role="status"></small>
    <footer><small>Tab 补全路径</small><span class="grow"></span>
      <button type="button" class="soft" data-do="dismiss">取消</button><button type="submit" class="primary">前往</button></footer>
    </form>`);
  const root=$("form",shade),field=root.elements.path,choices=$(".path-choices",root),error=$(".path-error",root);
  let rows=[],selected=-1;
  function choose(index){
    selected=index;
    const buttons=$$("button",choices);
    buttons.forEach((button,i)=>button.classList.toggle("current",i===selected));
    buttons[index]?.scrollIntoView({block:"nearest"});
  }
  function update(){
    const value=field.value.trim();
    rows=pathChoices(value);
    selected=-1;error.textContent="";
    $(".path-section",root).textContent=value?"匹配的文件夹":data.folderHistory?.length?"最近前往和常用位置":"常用位置";
    choices.innerHTML=rows.map(({id,path},i)=>`<button type="button" data-index="${i}">${fileArt(id,virtualItem(id),26)}
      <span><b>${esc(placeName(id))}</b><small>${esc(path)}</small></span>${icon("chevron-right",15)}</button>`).join("");
    if(!rows.length)error.textContent="没有直接匹配的文件夹。按回车检查输入的路径。";
    if(rows[0]?.rank===0)choose(0);
  }
  function open(id){
    if(!id)return;
    data.folderHistory=[id,...(data.folderHistory||[]).filter(key=>key!==id)].slice(0,8);
    closeModal();go(w,id);save();signal("goto",id);
  }
  field.oninput=update;
  field.onkeydown=e=>{
    if(e.isComposing)return;
    if(e.key==="Tab"&&!e.shiftKey){
      e.preventDefault();
      const row=rows[Math.max(0,selected)];
      if(row){
        field.value=(field.value.startsWith("/")?row.path:row.short)+"/";
        update();signal("folderCompletion",row.id);
      }
    }else if(["ArrowDown","ArrowUp"].includes(e.key)&&rows.length){
      e.preventDefault();
      const delta=e.key==="ArrowDown"?1:-1;
      choose(selected<0?(delta<0?rows.length-1:0):(selected+delta+rows.length)%rows.length);
    }
  };
  choices.onclick=e=>{
    const btn=e.target.closest("button");
    if(btn)open(rows[Number(btn.dataset.index)].id);
  };
  root.onsubmit=e=>{
    e.preventDefault();e.stopPropagation();
    const raw=field.value.trim().normalize("NFC");
    const id=rows[selected]?.id||(raw&&resolveFolder(raw,w))||(rows.length===1&&rows[0].rank===1?rows[0].id:null);
    if(id)open(id);
    else{error.textContent="找不到这个文件夹，请检查路径。";field.focus();}
  };
  update();field.focus();field.select();signal("folderPicker");
}
