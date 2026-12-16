"use strict";

const rulerClipboard=new WeakMap();
function typeRibbon(w,file){
  const rich=!!file.rich;
  const tools=["b","i","u","strike"].map((id,i)=>button("style:"+id,editStyles[id][0],"",["B","I","U","S"][i],"type-mark")).join("");
  const positions=["left","center","right"].map(id=>button("style:"+id,editStyles[id][0],"","<i></i><i></i><i></i><i></i>","align-icon "+id)).join("");
  const ruler=`<div class="text-ruler" ${w.state.ruler?"":"hidden"}>
    <div class="ruler-scale">${Array.from({length:48},(_,i)=>`<small style="left:${i*48}px">${i}</small>`).join("")}</div>
    <button class="ruler-first" data-indent="first" title="首行缩进" aria-label="首行缩进"></button>
    <button class="ruler-left" data-indent="left" title="左缩进" aria-label="左缩进"></button>
    <button class="ruler-right" data-indent="right" title="右缩进" aria-label="右缩进"></button></div>`;
  return `<div class="type-ribbon" ${rich?"":"hidden"}><div class="type-strip">
    <button data-do="fonts" class="font-name"><span>微软雅黑</span>${icon("chevron-down",12)}</button>
    <button data-do="fonts" aria-label="调整字号" class="font-points">12</button>
    <button data-do="fonts" aria-label="文字颜色" class="font-color"></button>
    <div>${tools}</div><div>${positions}</div>
    ${button("style:bullets","项目符号","list","","tool")}${button("style:number","编号列表","","1.","tool")}
    <span class="grow"></span>${button("textRuler","显示或隐藏标尺","settings-2","","tool")}</div>
    ${ruler}</div>`;
}
function paragraphValues(node){
  const style=node?.style;
  return {left:parseFloat(style?.marginLeft)||0,right:parseFloat(style?.marginRight)||0,
    first:parseFloat(style?.textIndent)||0,align:style?.textAlign||"left"};
}
function setParagraphValues(node,values){
  const left=clamp(values.left||0,0,1100),right=clamp(values.right||0,0,1100);
  node.style.marginLeft=left?left+"px":"";
  node.style.marginRight=right?right+"px":"";
  node.style.textIndent=values.first?clamp(values.first,-left,1100)+"px":"";
  if(["left","center","right"].includes(values.align))node.style.textAlign=values.align;
}
function selectedParagraphs(field){
  const selection=getSelection();
  if(!selection.rangeCount||!field.contains(selection.anchorNode))return [];
  const range=selection.getRangeAt(0);
  const selected=Array.from(field.children).filter(row=>row.matches("div,h2,h3,p")&&range.intersectsNode(row));
  if(selected.length>1&&range.endOffset===0&&selected.at(-1).contains(range.endContainer))selected.pop();
  return selected;
}
function prepareParagraphs(field){
  field.focus({preventScroll:true});
  let rows=selectedParagraphs(field);
  if(!rows.length&&!noteBlock(field)?.matches("td,li")){
    document.execCommand("formatBlock",false,"div");
    rows=selectedParagraphs(field);
  }
  return rows;
}
function paintIndent(ruler,style){
  ruler.style.setProperty("--indent-left",style.left+"px");
  ruler.style.setProperty("--indent-right",style.right+"px");
  ruler.style.setProperty("--indent-first",(style.first+style.left)+"px");
}
function updateRibbon(w){
  const bar=$(".type-ribbon",w.el),field=$(".editor",w.el);
  if(!bar||!field)return;
  bar.hidden=!field.matches(".rich")||!!field.readOnly;
  if(bar.hidden)return;
  const font=fontAtSelection(field);
  $(".font-name span",bar).textContent=fontLabels[font.font]||font.font;
  $(".font-points",bar).textContent=font.size;
  $(".font-color",bar).style.background=font.color;
  for(const btn of $$("[data-do^='style:']",bar)){
    const key=btn.dataset.do.split(":")[1];
    btn.setAttribute("aria-pressed",String(field===document.activeElement&&document.queryCommandState(editStyles[key][1])));
  }
  paintIndent($(".text-ruler",bar),paragraphValues(selectedParagraphs(field)[0]));
}
function renderRuler(w){
  const ruler=$(".text-ruler",w.el);
  if(!ruler)return;
  ruler.hidden=!w.state.ruler;
  updateRibbon(w);save();
}
function rulerCommand(action,w){
  if(w?.app!=="text")return false;
  if(!["makeRich","textRuler","copyRuler","pasteRuler"].includes(action))return false;
  let field=$(".editor",w.el);
  if(!field||field.readOnly)return true;
  if(!field.isContentEditable){
    beforeTextChange(w);
    const position=editorPosition(field);
    field=typeField(w,position);
    if(!field.hasChildNodes())field.append(newNoteLine());
    storeRich(w,field);
  }
  if(action==="makeRich"){updateRibbon(w);signal("makeRich");return true;}
  field.focus({preventScroll:true});
  if(action==="textRuler"){
    w.state.ruler=!w.state.ruler;
    renderRuler(w);signal("textRuler",w.state.ruler?"on":"off");return true;
  }
  if(action==="copyRuler"){
    rulerClipboard.set(data,paragraphValues(selectedParagraphs(field)[0]));
    signal("copyRuler");return true;
  }
  const info=rulerClipboard.get(data);
  if(!info)return true;
  rememberNote(field);
  for(const row of prepareParagraphs(field))setParagraphValues(row,info);
  storeRich(w,field);updateRibbon(w);signal("pasteRuler");return true;
}
document.addEventListener("pointerdown",event=>{
  const button=event.target.closest(".type-ribbon button");
  if(!button)return;
  event.preventDefault();
  if(!button.dataset.indent)return;
  const w=getWin(button),field=$(".editor",w.el);
  if(!field?.isContentEditable)return;
  const ruler=button.parentElement;
  const rows=prepareParagraphs(field);
  if(!rows.length)return;
  const initial=paragraphValues(rows[0]);
  const key=button.dataset.indent;
  const limit=ruler.offsetWidth-50;
  let moved=false;
  button.setPointerCapture(event.pointerId);
  drag(event,dx=>{
    if(!moved){rememberNote(field);moved=true;}
    const next={...initial};
    if(key==="left")next.left=clamp(Math.round(initial.left+dx),0,limit-initial.right-Math.max(0,initial.first));
    if(key==="right")next.right=clamp(Math.round(initial.right-dx),0,limit-initial.left-Math.max(0,initial.first));
    if(key==="first")next.first=clamp(Math.round(initial.first+dx),-initial.left,limit-initial.left-initial.right);
    for(const row of rows)setParagraphValues(row,next);
    paintIndent(ruler,next);
  },()=>{
    if(!moved||!field.isConnected)return;
    storeRich(w,field);updateRibbon(w);
    signal("indent",key,paragraphValues(rows[0]));
  });
},true);
document.addEventListener("selectionchange",()=>{
  if(front?.app==="text"&&!modalType&&document.activeElement?.matches(".editor.rich"))updateRibbon(front);
});
