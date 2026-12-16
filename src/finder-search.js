"use strict";

const searchFields=[
  ["kind","种类"],["name","名称"],["extension","扩展名"],["contents","内容"],["tag","标签"],["comment","注释"],
  ["size","文件大小"],["date","修改日期"],["added","添加日期"],["opened","上次打开日期"]
];
const kindFilters=[["","任何"],["folder","文件夹"],["image","图像"],["pdf","PDF 文稿"],["text","文稿"],
  ["movie","影片"],["zip","归档"],["alias","替身"],["dmg","磁盘映像"],["app","应用程序"]];
const matchModes=[["all","全部"],["any","任一"],["none","无一"]];
const textComparisons=[["has","包含"],["starts","开头是"],["ends","结尾是"],["is","是"],["not","不包含"]];
const dateComparisons=[["today","今天"],["yesterday","昨天"],["within","在过去"],["on","是"],["before","早于"],["after","晚于"]];
const dateFields=["date","opened","added"];
function folderIsSearching(t){
  return !!(t.query?.trim()||t.rules?.length||t.editSmart);
}
function clearFileSearch(t){
  t.query="";
  for(const key of ["rules","searchMode","showRules","editSmart","scopeFolder","localSearch"])delete t[key];
}
function newSearchRule(field="kind"){
  if(dateFields.includes(field))return {field,op:"today",value:7,day:today()};
  if(field==="size")return {field,op:"gt",value:100,unit:1000};
  return {field,op:"has",value:""};
}
function normalizedTerm(value){
  return String(value??"").normalize("NFC").toLocaleLowerCase();
}
function matchesSearchRule(rule,f){
  const {field,op,value}=rule;
  if(rule.rules)return matchesRuleGroup(rule,f);
  if(field==="kind")return !value||f.kind===value;
  if(field==="tag")return value===""||f.tags?.includes(Number(value))||false;
  if(field==="size"){
    if(value==="")return true;
    const bytes=fileBytes(f),amount=Number(value)*Number(rule.unit);
    if(bytes==null)return false;
    return op==="gt"?bytes>amount:op==="lt"?bytes<amount:bytes===amount;
  }
  if(dateFields.includes(field)){
    const timestamp=f[field]||(field==="added"&&f.date);
    if(!timestamp)return false;
    const day=today(new Date(timestamp));
    if(op==="today")return day===today();
    if(op==="yesterday")return day===afterDays(today(),-1);
    if(op==="within")return day>=afterDays(today(),1-Math.max(1,Number(value)))&&day<=today();
    if(!rule.day)return true;
    return op==="before"?day<rule.day:op==="after"?day>rule.day:day===rule.day;
  }
  const term=normalizedTerm(value).trim();
  if(!term)return true;
  if(field==="contents"){
    if(!["text","pdf"].includes(f.kind))return false;
    if(f.kind==="pdf"&&(!pdfIndexes.has(f)||pdfIndexes.get(f).order!==f.pdfOrder))return false;
    const found=f.kind==="text"?normalizedTerm(f.text).includes(term):findPdfText(f,{text:term})>=0;
    return op==="not"?!found:found;
  }
  const source=field==="extension"?(f.kind==="folder"?"":fileExtension(f.name)):field==="comment"?f.comment:f.name;
  const text=normalizedTerm(source);
  if(op==="starts")return text.startsWith(term);
  if(op==="ends")return text.endsWith(term);
  if(op==="is")return text===term;
  return op==="not"?!text.includes(term):text.includes(term);
}
function filledRule(rule){
  if(rule.rules)return rule.rules.some(filledRule);
  return dateFields.includes(rule.field)||String(rule.value??"").trim()!=="";
}
function matchesRuleGroup(model,file){
  const rules=(model.rules||[]).filter(filledRule);
  if(!rules.length)return true;
  if(model.searchMode==="any")return rules.some(rule=>matchesSearchRule(rule,file));
  if(model.searchMode==="none")return !rules.some(rule=>matchesSearchRule(rule,file));
  return rules.every(rule=>matchesSearchRule(rule,file));
}
function searchFiles(model,folder){
  const parsed=documentQuery(model.query||"");
  const scope=model.localSearch?(model.scopeFolder||folder):null;
  return entries().filter(([id,f])=>!trashed(id)&&(!scope||parents(f.parent).includes(scope))&&
    matchesDocument(f,parsed)&&matchesRuleGroup(model,f));
}
function finderSearchModel(w){
  const t=tabOf(w);
  return folderIsSearching(t)?t:data.smart?.[currentDir(w)]?.search;
}
function contentTerm(model){
  if(!model)return "";
  const direct=documentQuery(model.query||"").text;
  if(direct)return direct;
  for(const rule of model.rules||[]){
    if(rule.rules){
      const child=contentTerm(rule);if(child)return child;
    }else if(rule.field==="contents"&&rule.value&&rule.op!=="not")return normalizedTerm(rule.value);
  }
  return "";
}
function indexFinderSearch(w){
  const model=finderSearchModel(w);
  if(!model)return;
  const needsPdf=rules=>rules?.some(r=>r.rules?needsPdf(r.rules):r.field==="contents"&&r.value.trim());
  searchPdfContents(tabOf(w).query,w.el,!!needsPdf(model.rules)||!!(model!==tabOf(w)&&model.query));
}
function filterControl(name,options,value,label){
  return `<select data-rule-key="${name}" aria-label="${esc(label)}">${optionsMarkup(options,String(value))}</select>`;
}
function criterionMarkup(rule,index){
  const remove=button("removeCondition:"+index,"移除条件","circle-minus");
  if(rule.rules){
    return `<div class="nested-search" data-rule="${index}">
      <div class="rule-row">满足以下${filterControl("searchMode",matchModes,rule.searchMode,"组合条件")}条件
      <span class="grow"></span>${remove}${button("addCondition:"+index,"添加子条件","circle-plus")}</div>
      ${rule.rules.map((r,i)=>criterionMarkup(r,index+"."+i)).join("")}</div>`;
  }
  const {field,op,value}=rule;
  const text=`<input data-rule-key="value" aria-label="搜索值" maxlength="180" value="${esc(value)}" placeholder="输入文字">`;
  const number=min=>`<input data-rule-key="value" aria-label="数值" type="number" min="${min}" value="${esc(value)}">`;
  let control;
  if(field==="kind")control=filterControl("value",kindFilters,value,"项目种类");
  else if(field==="tag")control=filterControl("value",[["","任何"],...finderTags().map(t=>[String(t.id),t.name])],value,"选择标签");
  else if(field==="size")control=filterControl("op",[["gt","大于"],["lt","小于"],["eq","等于"]],op,"大小比较")+number(0)+
    filterControl("unit",[["1","字节"],["1000","KB"],["1000000","MB"],["1000000000","GB"]],rule.unit,"文件大小单位");
  else if(dateFields.includes(field)){
    const date=`<input data-rule-key="day" aria-label="日期" type="date" value="${esc(rule.day)}">`;
    control=filterControl("op",dateComparisons,op,"日期范围")+(op==="within"?number(1)+" 天":["on","before","after"].includes(op)?date:"");
  }else control=filterControl("op",field==="contents"?[textComparisons[0],textComparisons.at(-1)]:textComparisons,op,"文本比较")+text;
  return `<div class="rule-row" data-rule="${index}">${filterControl("field",searchFields,field,"搜索属性")}${control}<span class="grow"></span>${remove}</div>`;
}
function finderSearchOptions(w){
  const t=tabOf(w),dir=t.scopeFolder||currentDir(w),rules=t.rules||[];
  const local=targetFolder(dir);
  if(t.localSearch==null)t.localSearch=local&&(data.prefs.searchAt==="here"||data.prefs.searchAt==="last"&&data.lastFinderSearch==="here");
  return `<div class="search-where" ${folderIsSearching(t)||t.showRules?"":"hidden"}>
    <div class="search-scope"><small>搜索</small>
      <button class="${!local||!t.localSearch?"here":""}" data-do="searchWhere:all">这台 Mac</button>
      ${local?`<button class="${t.localSearch?"here":""}" data-do="searchWhere:here">“${esc(placeName(dir))}”</button>`:""}
      <span class="grow"></span>
      ${button("saveSearch","将搜索存为智能文件夹","","存储","save-search")}
      ${button("addCondition","添加搜索条件，按住 Alt 添加条件组","plus")}
      ${button("closeSearch","结束搜索","circle-x")}</div>
    <div class="condition-list">${rules.length>1?`<div class="rule-row mode-row">满足以下${filterControl("searchMode",matchModes,t.searchMode||"all","匹配方式")}条件</div>`:""}
      ${rules.map((rule,i)=>criterionMarkup(rule,String(i))).join("")}</div></div>`;
}
function updateSearchResults(w){
  const t=tabOf(w),area=$(".filearea",w.el);
  if(!area)return;
  const where=$(".search-where",w.el);
  where.hidden=!(folderIsSearching(t)||t.showRules);
  area.classList.toggle("searching",folderIsSearching(t));
  setSelection(w,[]);
  delete t.anchor;delete t.last;
  area.innerHTML=fileList(w);
  refreshInspector(w);indexFinderSearch(w);
  save();
  if(training)signal("fileResults",contents(w).length,w);
}
function renderConditions(w,scrollEnd=false){
  const panel=$(".search-where",w.el);
  const scroll=$(".condition-list",panel).scrollTop;
  panel.outerHTML=finderSearchOptions(w);
  const next=$(".condition-list",w.el);
  next.scrollTop=scrollEnd?next.scrollHeight:scroll;
  updateSearchResults(w);
}
function ruleAt(t,index){
  const [parent,child]=index.split(".").map(Number);
  return child==null?[t.rules,parent]:[t.rules[parent].rules,child];
}
function changeCondition(event){
  const field=event.target;
  if(!field.matches(".finder [data-rule-key]")||event.isComposing)return;
  const w=getWin(field),t=tabOf(w),key=field.dataset.ruleKey;
  const index=field.closest("[data-rule]")?.dataset.rule;
  const [rules,at]=index==null?[null,null]:ruleAt(t,index);
  const item=rules?rules[at]:t;
  if(!item)return;
  if(key==="field")rules[at]=newSearchRule(field.value);
  else item[key]=field.value;
  if(key==="field"||key==="op"&&dateFields.includes(item.field))renderConditions(w);
  else updateSearchResults(w);
  signal("searchCriterion",field.value,{index,key,field:item.field,w});
}
document.addEventListener("input",changeCondition);
document.addEventListener("compositionend",changeCondition);
function storeSearch(w){
  const t=tabOf(w);
  if(!t.query?.trim()&&!t.rules?.some(filledRule))return toast("请输入搜索词或设置一个有效条件。");
  const previous=data.smart?.[t.editSmart];
  const model={query:t.query||"",rules:structuredClone(t.rules||[]),searchMode:t.searchMode||"all",localSearch:!!t.localSearch};
  if(model.localSearch)model.scopeFolder=t.scopeFolder||currentDir(w);
  dialog("存储智能文件夹","结果会随着文件内容和位置自动更新。","存储",name=>{
    if(!wins.has(w.id))return;
    if(!validFilename(name)||Object.entries(data.smart||{}).some(([id,folder])=>id!==t.editSmart&&folder.name===name)){
      toast("请使用有效且未被占用的名称。");return;
    }
    const id=t.editSmart||uid();
    (data.smart??={})[id]={name,search:model};
    clearFileSearch(t);
    syncFiles();go(w,id);signal("savedSearch",id,model);
  },previous?.name||t.query?.trim()||"未命名","finder");
}
function editSearch(id){
  const model=data.smart[id].search;
  const w=front?.app==="finder"?front:launch("finder");
  const dir=model.localSearch&&targetFolder(model.scopeFolder)?model.scopeFolder:"home";
  go(w,dir);
  Object.assign(tabOf(w),structuredClone(model),{editSmart:id,showRules:true});
  draw(w);
  signal("editSearch",id);
}
function finderSearchAction(action,arg,w){
  if(w?.app!=="finder")return false;
  const t=tabOf(w);
  switch(action){
    case "startSearch":
      if(w.state.noToolbar){w.state.noToolbar=false;draw(w);}
      if(currentDir(w)==="airdrop")go(w,"home");
      t.showRules=true;
      $(".search-where",w.el).hidden=false;
      $("[data-input=files]",w.el).select();
      signal("startSearch");break;
    case "closeSearch":
      clearFileSearch(t);draw(w);selectFiles(w,[]);signal("endSearch");break;
    case "addCondition":case "addConditionGroup":{
      t.showRules=true;
      const rules=arg!=null?t.rules[Number(arg)].rules:(t.rules??=[]);
      const group=action==="addConditionGroup";
      rules.push(group?{rules:[newSearchRule()],searchMode:"any"}:newSearchRule());
      renderConditions(w,true);signal("newCondition",group?"group":arg!=null?"child":"row");break;
    }
    case "removeCondition":{
      const [rows,index]=ruleAt(t,arg);rows.splice(index,1);
      renderConditions(w);signal("removedCondition");break;
    }
    case "saveSearch":storeSearch(w);break;
    case "revealResult":{
      const id=chosen[0];
      if(data.files[id]){go(w,data.files[id].parent);selectFiles(w,[id]);$(".item.selected",w.el)?.scrollIntoView({block:"nearest"});signal("foundOriginal",id);}
      break;
    }
    default:return false;
  }
  return true;
}
