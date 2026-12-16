"use strict";

const fontLabels={
  "Microsoft YaHei":"微软雅黑",SimSun:"宋体",FangSong:"仿宋",KaiTi:"楷体",SimHei:"黑体"
};
const typeColors=["#1d1d1f","#626873","#c73932","#bd6600","#157046","#0878df","#7251c8","#a5276a"];
function typeField(w,position){
  let field=$(".editor",w.el);
  if(!field||field.readOnly)return;
  if(!field.isContentEditable&&w.app==="notes"){
    if(position)field.setSelectionRange(position.start,position.end);
    return editableNote(w);
  }
  if(!field.isContentEditable)field=richEditor(w,field);
  field.focus({preventScroll:true});
  if(position)applyNotePosition(field,position);
  return field;
}
function fontAtSelection(field){
  const selection=getSelection();
  const node=selection.anchorNode;
  const target=field.isContentEditable&&field.contains(node)?node:field;
  const css=getComputedStyle(target.nodeType===3?target.parentElement:target);
  return {font:documentFont(css.fontFamily)||"Microsoft YaHei",size:documentPoints(css.fontSize)||12,
    bold:Number(css.fontWeight)>=600,italic:css.fontStyle==="italic",color:documentColor(css.color)||typeColors[0]};
}
function applyFont(w,position,choice,changed){
  const editor=typeField(w,position);
  if(!editor)return;
  rememberNote(editor);
  const sel=getSelection();
  document.execCommand("styleWithCSS",false,false);
  if(changed.includes("font"))document.execCommand("fontName",false,choice.font);
  if(changed.includes("face")){
    for(const name of ["bold","italic"])if(document.queryCommandState(name)!==choice[name])document.execCommand(name);
  }
  if(changed.includes("color"))document.execCommand("foreColor",false,choice.color);
  if(changed.includes("size")){
    if(sel.isCollapsed)editor.nextPoints=choice.size;
    else{
      // Wrapping individual text fragments keeps separate paragraphs and table cells intact.
      const range=sel.getRangeAt(0);
      const walker=document.createTreeWalker(editor,NodeFilter.SHOW_TEXT);
      const fragments=[];
      while(walker.nextNode()){
        const node=walker.currentNode;
        if(!range.intersectsNode(node)||node.parentElement.closest("[contenteditable=false]"))continue;
        const from=range.startContainer===node?range.startOffset:0;
        const to=range.endContainer===node?range.endOffset:node.length;
        if(to>from)fragments.push({node,from,to});
      }
      for(const {node,from,to} of fragments){
        const segment=document.createRange();
        segment.setStart(node,from);segment.setEnd(node,to);
        const wrapper=document.createElement("span");
        setRunStyle(wrapper,{size:choice.size});
        segment.surroundContents(wrapper);
      }
      if(position)richRange(editor,position.start,position.end);
    }
  }
  storeRich(w,editor);
  signal("fontApplied",choice.size,{choice,changed});
}
function applyTypingSize(editor,event){
  if(!editor.nextPoints||event.isComposing||!event.inputType.startsWith("insert"))return;
  const selection=getSelection(),node=selection.anchorNode;
  if(node?.nodeType!==3||!editor.contains(node))return;
  const end=selection.anchorOffset;
  const begin=Math.max(0,end-(event.data?.length||0));
  if(begin===end)return;
  const range=document.createRange();
  range.setStart(node,begin);range.setEnd(node,end);
  const span=document.createElement("span");
  setRunStyle(span,{size:editor.nextPoints});
  range.surroundContents(span);
  selection.collapse(span.firstChild,span.firstChild.length);
  delete editor.nextPoints;
}
function fontPanel(w,snapshot){
  const editor=$(".editor",w.el);
  if(!editor||editor.readOnly)return;
  editor.focus();
  const position=snapshot?.position||editorPosition(editor);
  const choice=snapshot?.choice||fontAtSelection(editor);
  const changed=new Set(snapshot?.changed||[]);
  const families=docFonts.map(font=>`<button type="button" data-face="${font}" style="font-family:'${font}'">${fontLabels[font]||font}</button>`).join("");
  const faces=["常规","粗体","斜体","粗斜体"].map((face,i)=>`<button type="button" data-weight="${i}">${face}</button>`).join("");
  const sizes=[9,10,11,12,13,14,16,18,20,24,28,32,36,48,64,72].map(n=>`<button type="button" data-points="${n}">${n}</button>`).join("");
  const colors=typeColors.map(color=>`<button type="button" style="background:${color}" aria-label="文字颜色 ${color}" data-ink="${color}"></button>`).join("");
  overlay("font-panel",`<form class="glass" role="dialog" aria-label="字体">
    <header>${button("dismiss","关闭","x")}<b>字体</b></header>
    <div class="font-preview"></div>
    <div class="type-options">
      <section><b>字体</b><input type="search" placeholder="搜索字体" aria-label="搜索字体"><div class="scroll">${families}</div></section>
      <section><b>字样</b><div class="scroll">${faces}</div></section>
      <section><b>大小</b><input type="number" min="6" max="96" step=".5" aria-label="字号" required value="${choice.size}"><div class="scroll">${sizes}</div></section>
    </div>
    <div class="font-ink">${colors}<label>自定颜色<input type="color" value="${choice.color}"></label></div>
    <footer><small role="alert"></small><button type="button" class="soft" data-do="dismiss">取消</button><button type="submit" class="primary">应用</button></footer>
  </form>`);
  const form=$("form",shade),preview=$(".font-preview",form),size=$("[type=number]",form);
  const color=$("[type=color]",form);
  $("header button",form).type="button";
  preview.textContent=(editor.isContentEditable?getSelection().toString():editor.value.slice(editor.selectionStart,editor.selectionEnd)).trim().slice(0,90)||"湖畔小径　Aa 123";
  form.record=()=>({position,choice,changed:[...changed]});
  function update(){
    $("[role=alert]",form).textContent="";
    setRunStyle(preview,choice);
    preview.style.fontWeight=choice.bold?"bold":"normal";
    preview.style.fontStyle=choice.italic?"italic":"normal";
    preview.classList.toggle("light-ink",parseInt(choice.color.slice(1,3),16)>200&&parseInt(choice.color.slice(3,5),16)>190);
    const weight=Number(choice.bold)+Number(choice.italic)*2;
    for(const button of $$(".type-options button,.font-ink button",form)){
      const active=button.dataset.face===choice.font||Number(button.dataset.weight)===weight||
        Number(button.dataset.points)===choice.size||button.dataset.ink===choice.color;
      button.setAttribute("aria-pressed",String(active));
    }
  }
  form.addEventListener("click",event=>{
    const button=event.target.closest(".type-options button,.font-ink button");
    if(!button)return;
    const {face,weight,points,ink}=button.dataset;
    if(face){choice.font=face;changed.add("font");}
    if(weight!=null){
      choice.bold=!!(Number(weight)&1);choice.italic=!!(Number(weight)&2);changed.add("face");
    }
    if(points){size.value=points;choice.size=Number(points);changed.add("size");}
    if(ink){choice.color=color.value=ink;changed.add("color");}
    update();
    if(event.detail===2)form.requestSubmit();
  });
  size.oninput=()=>{
    if(!size.validity.valid)return;
    choice.size=Number(size.value);changed.add("size");update();
  };
  color.oninput=()=>{choice.color=color.value;changed.add("color");update();};
  $("[type=search]",form).oninput=event=>{
    const query=event.target.value.trim().toLowerCase();
    for(const button of $$("[data-face]",form))button.hidden=!(button.textContent+button.dataset.face).toLowerCase().includes(query);
  };
  form.onsubmit=event=>{
    event.preventDefault();event.stopPropagation();
    if(documentTask()==="fontApplied:24"&&(choice.size!==24||choice.color!=="#0878df")){
      $("[role=alert]",form).textContent=choice.size!==24?"将字号调到 24 磅。":"点左起第六个蓝色圆点。";
      return;
    }
    closeModal();
    if(changed.size)applyFont(w,position,choice,[...changed]);
    else editor.focus();
  };
  update();
  for(const btn of $$(".type-options [aria-pressed=true]",form))btn.scrollIntoView({block:"nearest"});
  signal("fontPanel",w.app);
}
function textLink(w,state){
  const field=$(".editor",w.el);
  if(!field||field.readOnly)return;
  field.focus();
  const pos=state?.position||editorPosition(field);
  const text=(field.isContentEditable?getSelection().toString():field.value.slice(field.selectionStart,field.selectionEnd));
  const url=state?.url||(externalSite(text)?text:"https://");
  overlay("text-link",`<form class="sheet glass" role="dialog"><h3>添加链接</h3>
    <input type="url" required maxlength="2048" aria-label="网页地址" placeholder="https://" value="${esc(url)}">
    <small role="alert"></small>
    <footer><button type="button" data-do="dismiss">取消</button><button class="primary">好</button></footer></form>`);
  const form=$("form",shade),input=$("input",form);
  form.record=()=>({position:pos,url:input.value});
  form.onsubmit=event=>{
    event.preventDefault();event.stopPropagation();
    const url=webUrl(externalSite(input.value));
    if(!url){$("small",form).textContent="请输入完整的 HTTPS 网页地址。";return;}
    if(documentTask()==="textLink:trip"&&siteId(url)!=="trip"){
      $("small",form).textContent="这份行程的地址是 https://trip.mac，请检查拼写。";return;
    }
    closeModal();
    const editor=typeField(w,pos);
    if(!editor)return;
    rememberNote(editor);
    if(getSelection().isCollapsed){
      const start=editorPosition(editor)?.start||0;
      insertAtCaret(editor,url);
      richRange(editor,start,start+url.length);
    }
    document.execCommand("createLink",false,url);
    getSelection().collapseToEnd();storeRich(w,editor);signal("textLink",siteId(url));
  };
  input.focus();input.setSelectionRange(input.value.length,input.value.length);
  signal("linkSheet");
}
function fontCommand(action,w){
  if(!w||!["notes","text"].includes(w.app))return false;
  switch(action){
    case "fonts":fontPanel(w);break;
    case "textLink":textLink(w);break;
    case "removeTextLink":{
      const field=$(".editor",w.el);
      if(!field?.isContentEditable)break;
      field.focus();rememberNote(field);document.execCommand("unlink");storeRich(w,field);break;
    }
    case "typeLarger":case "typeSmaller":{
      const field=$(".editor",w.el);
      if(!field||field.readOnly)break;
      field.focus();
      const settings=fontAtSelection(field);
      settings.size=clamp(settings.size+(action==="typeLarger"?1:-1),6,96);
      applyFont(w,editorPosition(field),settings,["size"]);break;
    }
    default:return false;
  }
  return true;
}
document.addEventListener("click",event=>{
  const link=event.target.closest(".editor a[href],.quickbox pre a[href],.file-preview pre a[href],.version pre a[href]");
  if(!link)return;
  event.preventDefault();
  if(link.isContentEditable&&!event.ctrlKey&&!event.metaKey)return;
  const url=webUrl(externalSite(link.getAttribute("href")));
  if(url){
    closeModal();browse(launch("safari"),url);signal("followTextLink",siteId(url));
  }
});
document.addEventListener("keydown",event=>{
  if(modalType||!board.hidden||event.isComposing||event.key!=="Tab"||event.ctrlKey||event.altKey||
    !event.target.matches(".text .editor.rich"))return;
  const cell=noteBlock(event.target);
  if(!cell?.matches("td"))return;
  const cells=$$("td",cell.closest("table")),n=cells.indexOf(cell);
  const target=cells[n+(event.shiftKey?-1:1)];
  if(!target)return;
  event.preventDefault();noteCaret(target,true);
});
