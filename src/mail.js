"use strict";

function unreadMail(){
  return data.mail.filter(m=>!m.sent&&!m.deleted&&!m.read);
}
function writeMail(w,reply=false){
  const s=w.state,letter=data.mail[s.mail];
  s.to=reply&&letter?letter.from.replace(/^已发送给 /,""):"";
  s.reply=reply;
  s.compose=true;
  s.draftId=uid();
  draw(w);
  $(reply?".compose textarea":".compose input",w.el).focus();
  signal("composeMail",reply?"reply":"new");
}
function mailComposer(s,letter){
  const draft=data.mailDrafts?.find(d=>d.id===s.draftId);
  const subject=draft?.subject??(s.reply&&letter?"回复 "+letter.title:"");
  return `<form class="compose" autocomplete="off">
    <input required placeholder="收件人" aria-label="收件人" value="${esc(draft?.to??s.to)}">
    <input required placeholder="主题" aria-label="主题" value="${esc(subject)}">
    <textarea required placeholder="写一封练习邮件" aria-label="邮件内容">${esc(draft?.body)}</textarea>
    ${attachmentChips(draft,true)}
    <footer><button type="button" data-do="discardMail" title="放弃草稿" aria-label="放弃草稿">${icon("trash-2")}</button>
    <button type="button" data-do="wtOpen:mail" title="写作工具" aria-label="写作工具" class="soft">${icon("audio-lines",15)}写作工具</button>
    <span class="grow"></span><button type="button" data-do="saveMail" title="存储草稿　⌘S" class="soft">存储草稿</button>
    <button class="primary" type="submit">发送到模拟邮箱</button></footer></form>`;
}
function storeMailDraft(w){
  const form=$(".compose",w.el);
  if(!form)return;
  const s=w.state;
  const [to,subject,body]=[...form.elements].map(field=>field.value);
  s.draftId??=uid();
  const drafts=data.mailDrafts??=[];
  let draft=drafts.find(d=>d.id===s.draftId);
  if(!draft){
    draft={id:s.draftId};
    drafts.unshift(draft);
  }
  Object.assign(draft,{to,subject,body,reply:s.reply});
  save();
  if(body.trim())signal("draftBody",draft.id);
  return draft;
}
function draftList(s){
  return (data.mailDrafts||[]).map(d=>`<button data-do="editDraft:${d.id}" class="note ${s.compose&&d.id===s.draftId?"current":""}">
    <b>${esc(d.to||"无收件人")}${d.attachments?.length?icon("paperclip",13):""}</b><strong>${esc(d.subject||"无主题")}</strong>
    <small>${esc(d.body||"空白邮件")}</small></button>`).join("");
}
function removeMailDraft(s){
  data.mailDrafts=data.mailDrafts?.filter(d=>d.id!==s.draftId)||[];
  delete s.draftId;s.compose=false;s.reply=false;s.to="";
}
function mailCommand(w,action,arg){
  if(w?.app!=="mail")return false;
  const s=w.state;
  switch(action){
    case "saveMail":{
      const draft=storeMailDraft(w);
      if(!draft)return true;
      s.box="drafts";s.compose=false;
      draw(w);signal("savedDraft",draft.id);break;
    }
    case "discardMail":
      dialog("丢弃这封草稿？","这封模拟邮件将从草稿箱中移除。","丢弃",()=>{
        removeMailDraft(s);save();draw(w);pruneShots();
      },null,"mail");break;
    case "editDraft":{
      const draft=data.mailDrafts?.find(d=>d.id===arg);
      if(!draft)break;
      Object.assign(s,{draftId:arg,to:draft.to,compose:true,reply:draft.reply});
      draw(w);$(".compose textarea",w.el).focus();
      signal("editDraft",arg);break;
    }
    case "markRead":{
      const m=data.mail[s.mail];
      if(!m)return true;
      m.read=!m.read;
      if(!m.read)delete m.dismissed;
      drawDock();save();draw(w);signal("markRead",m.read?"read":"unread");
      break;
    }
    default:return false;
  }
  return true;
}
document.addEventListener("input",e=>{
  if(!e.isComposing&&e.target.closest(".compose"))storeMailDraft(getWin(e.target));
});

function notificationsForToday(){
  const mail=unreadMail().filter(m=>!m.dismissed).map(m=>({
    app:"mail",title:m.from,text:m.title,id:data.mail.indexOf(m),command:"mailOpen:"+data.mail.indexOf(m)
  }));
  const plans=(app,rows)=>rows.filter(r=>r.dismissedOn!==today()).map(r=>({
    app,title:nameOf(app),text:(r.start?r.start+" ":"")+r.title,command:"openPlan:"+r.id,id:r.id
  }));
  return [...mail,...plans("calendar",upcomingPlans().map(row=>row.event)),...plans("reminders",activeTasks())]
    .filter(item=>noticeOptions(item.app).enabled);
}
function clearSingleNotice(key){
  const [app,id]=key.split("|");
  if(app==="mail"){
    const letter=data.mail[Number(id)];
    if(letter)letter.dismissed=true;
  }else{
    const plan=recordById(id);
    if(plan)plan.dismissedOn=today();
  }
  save();showNotifications(app);signal("noticeCleared",app);
}
function notificationCards(app,items,expanded){
  const list=items.filter(item=>item.app===app);
  if(!list.length)return "";
  const options=noticeOptions(app),stacked=options.group&&list.length>1;
  const open=app===expanded,collapsed=stacked&&!open;
  const cards=(collapsed?list.slice(0,1):list).map(({title,text,id,command})=>{
    const clear=collapsed?"hideNotice:"+app:"clearNotice:"+app+"|"+id;
    const count=collapsed?button("noticeGroup:"+app,"展开"+nameOf(app)+"通知","",list.length+icon("chevron-down",12),"notice-more"):"";
    return `<section class="notice ${collapsed?"grouped":""}"><button data-do="${command}">${art(app,40)}
      <span><strong>${esc(options.previews?title:nameOf(app))}</strong>${esc(options.previews?text:"收到一条通知")}</span></button>
      ${count}${button(clear,"清除通知","x")}</section>`;
  });
  const label=open&&stacked?`<header><b>${nameOf(app)}</b>
    ${button("noticeGroup:collapse","收起","","收起","soft")}${button("hideNotice:"+app,"清除这组","","清除这组","soft")}</header>`:"";
  return label+cards.join("");
}
function showNotifications(expanded){
  const items=notificationsForToday();
  const notices=notifyingApps.map(app=>notificationCards(app,items,expanded)).join("");
  menuAt(innerWidth-343,36,`<article class="notification-stack" data-expanded="${expanded||""}">
   ${notices?`<header><strong>通知中心</strong>${button("hideNotice:all","清除全部通知","","清除全部","soft")}</header>${notices}`:""}
   <button data-do="learn:catalog">${art("class",38)}<span><strong>Mac 课堂</strong>已完成 ${progress.length} / ${lessons.length} 课</span></button>
   <div class="notice-widgets">${noticeWidgets().map(id=>widgetMarkup(id,"notice")).join("")}</div>
   ${button("widgets","编辑小组件…","","编辑小组件…","soft")}</article>`,"notifications");
  for(const node of $$(".notice-widgets .widget",pop))node.draggable=true;
  refreshClocks();pop.style.top="35px";
  signal("notifications");
}
function hideNotice(app){
  if(app==="mail"||app==="all")for(const m of unreadMail())m.dismissed=true;
  if(app==="calendar"||app==="all")for(const {event} of upcomingPlans())event.dismissedOn=today();
  if(app==="reminders"||app==="all")for(const r of activeTasks())r.dismissedOn=today();
  save();showNotifications();signal("hideNotice",app);
}
