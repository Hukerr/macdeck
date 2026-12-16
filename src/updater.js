"use strict";

const appVersion="12.1.0";
const updateRepoUrl="https://github.com/Hukerr/macdeck/releases/latest";
const updateState={
  status:"idle",
  current:appVersion,
  latest:"",
  title:"",
  url:updateRepoUrl,
  publishedAt:"",
  notes:"",
  assetName:"",
  assetSize:0,
  canDownload:false,
  percent:0,
  downloaded:0,
  total:0,
  sha256:"",
  fileName:"",
  error:"",
  checkedAt:0
};

function formatByteCount(bytes){
  if(!bytes||bytes<0)return "—";
  if(bytes<1024*1024)return (bytes/1024).toFixed(0)+" KB";
  return (bytes/(1024*1024)).toFixed(2)+" MB";
}
function formatReleaseDate(iso){
  if(!iso)return "";
  const d=new Date(iso);
  if(Number.isNaN(d.getTime()))return iso.slice(0,10);
  return `${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日`;
}
function refreshUpdateView(){
  for(const w of wins.values()){
    if(w.app==="settings"&&["update","about"].includes(w.state.page))redrawSettings(w);
  }
}
function updateMessage(event){
  if(typeof event.data!=="string"||!event.data.startsWith("update|"))return;
  const raw=event.data.slice(7);
  const sep=raw.indexOf("|");
  const type=sep<0?raw:raw.slice(0,sep);
  const payload=sep<0?"":raw.slice(sep+1);
  if(type==="checking"){
    Object.assign(updateState,{status:"checking",error:""});
  }else if(type==="ready"){
    try{
      const info=JSON.parse(payload);
      Object.assign(updateState,{
        status:info.hasUpdate?"available":"current",
        current:info.current||appVersion,
        latest:info.latest||"",
        title:info.title||info.latest||"",
        url:info.url||updateRepoUrl,
        publishedAt:info.publishedAt||"",
        notes:info.notes||"",
        assetName:info.assetName||"",
        assetSize:Number(info.assetSize)||0,
        canDownload:!!info.canDownload,
        percent:0,downloaded:0,total:Number(info.assetSize)||0,
        sha256:"",fileName:"",error:"",checkedAt:Date.now()
      });
    }catch{
      Object.assign(updateState,{status:"error",error:"无法读取更新信息。"});
    }
  }else if(type==="progress"){
    const [pct,done,total]=payload.split("|").map(Number);
    Object.assign(updateState,{
      status:"downloading",
      percent:clamp(pct||0,0,100),
      downloaded:done||0,
      total:total||updateState.assetSize||0,
      error:""
    });
  }else if(type==="verifying"){
    Object.assign(updateState,{status:"verifying",percent:100,error:""});
  }else if(type==="downloaded"){
    const [sha,name]=payload.split("|");
    Object.assign(updateState,{status:"downloaded",percent:100,sha256:sha||"",fileName:name||"",error:""});
  }else if(type==="cancelled"){
    Object.assign(updateState,{status:updateState.latest&&updateState.latest!==updateState.current?"available":"idle",percent:0,downloaded:0,error:""});
  }else if(type==="error"){
    const bar=payload.indexOf("|");
    const msg=bar<0?payload:payload.slice(bar+1);
    Object.assign(updateState,{status:"error",error:msg||"检查更新失败，请稍后重试。"});
  }
  refreshUpdateView();
}
native?.addEventListener?.("message",updateMessage);

function softwareUpdateSettings(){
  const s=updateState;
  const supported=!!native?.addEventListener;
  const checking=s.status==="checking";
  const busy=checking||s.status==="downloading"||s.status==="verifying";
  let badge="",detail="",actions="",extra="";
  if(checking){
    badge=`<span class="update-pill checking spin">${icon("rotate-cw",14)}正在检查更新…</span>`;
    detail="正在连接 GitHub Releases（Hukerr/macdeck）核对最新版本…";
  }else if(s.status==="current"){
    badge=`<span class="update-pill ok">${icon("circle-check",14)}已是最新版本</span>`;
    detail=`MacDeck ${esc(s.current)} 已经是最新的正式版本${s.publishedAt?"（发布于 "+formatReleaseDate(s.publishedAt)+"）":""}。`;
    actions=`${button("checkUpdates","再次检查更新","rotate-cw","再次检查","soft")}${button("openRelease","在浏览器中查看发布页","move-up-right","查看发布页","soft")}`;
  }else if(s.status==="available"){
    badge=`<span class="update-pill found">${icon("cloud-download",14)}发现新版本 ${esc(s.latest)}</span>`;
    detail=`当前版本 ${esc(s.current)} → 新版本 ${esc(s.latest)}${s.assetSize?" · 更新包 "+formatByteCount(s.assetSize):""}${s.publishedAt?" · "+formatReleaseDate(s.publishedAt):""}`;
    actions=`${s.canDownload?button("downloadUpdate","立即下载并校验更新","download","立即下载并更新","primary"):""}${button("openRelease","在浏览器中打开发布页","move-up-right","打开发布页","soft")}`;
    if(s.notes)extra=`<div class="update-notes scroll"><h4>${esc(s.title||s.latest)}</h4><pre>${esc(s.notes)}</pre></div>`;
  }else if(s.status==="downloading"){
    badge=`<span class="update-pill checking">${icon("download",14)}正在下载 ${esc(s.latest)} · ${s.percent}%</span>`;
    detail=`已下载 ${formatByteCount(s.downloaded)}${s.total?" / "+formatByteCount(s.total):""}，下载完成后将自动校验 SHA-256。`;
    extra=`<div class="update-progress"><div style="width:${s.percent}%"></div></div>`;
    actions=button("cancelUpdate","取消下载","x","取消下载","soft");
  }else if(s.status==="verifying"){
    badge=`<span class="update-pill checking spin">${icon("rotate-cw",14)}正在校验完整性…</span>`;
    detail="正在校验 SHA-256 哈希并解包验证 Windows 可执行文件…";
    extra=`<div class="update-progress"><div style="width:100%"></div></div>`;
  }else if(s.status==="downloaded"){
    badge=`<span class="update-pill ok">${icon("circle-check",14)}已就绪 · 已通过 SHA-256 校验</span>`;
    detail=`${esc(s.fileName||"MacDeck.exe")} 已验证完整。安装前会自动保存所有练习进度并重启。`;
    extra=`<p class="update-sha">SHA-256：<code>${esc(s.sha256)}</code></p>`;
    actions=`${button("applyUpdate","保存进度并安装更新","rotate-cw","安装并重新启动","primary")}${button("openRelease","打开发布页","move-up-right","打开发布页","soft")}`;
  }else if(s.status==="error"){
    badge=`<span class="update-pill warn">${icon("octagon-x",14)}更新未完成</span>`;
    detail=esc(s.error||"检查更新失败。");
    actions=`${button("checkUpdates","重试检查更新","rotate-cw","重试","primary")}${button("openRelease","在浏览器中打开发布页","move-up-right","打开发布页","soft")}`;
  }else{
    badge=`<span class="update-pill">${icon("cloud-download",14)}手动检查</span>`;
    detail=supported?"点击下方按钮检查 GitHub Releases 是否有新版 MacDeck。":"软件更新需在 Windows 桌面版 MacDeck 中运行。";
    actions=`${button("checkUpdates","检查更新","rotate-cw","检查更新","primary")}${button("openRelease","在浏览器中打开发布页","move-up-right","打开发布页","soft")}`;
  }
  return `<div class="update-card">
      <div class="update-head">${art("class",56)}<div><h3>MacDeck</h3><small>当前版本 ${esc(s.current)} · Windows x64</small>${badge}</div></div>
      <p class="update-detail">${detail}</p>
      ${extra}
      <div class="update-actions">${busy&&!actions?"":actions}</div>
    </div>
    <p>MacDeck 不会在后台自动联网。仅当你点击「检查更新」时，才会向 <code>Hukerr/macdeck</code> 的 GitHub Releases 查询最新版本，并在安装前校验 SHA-256。</p>`;
}

function updateCommand(action){
  switch(action){
    case "checkUpdates":
      if(!native?.addEventListener){
        Object.assign(updateState,{status:"error",error:"软件更新仅在 Windows 桌面版 MacDeck 中可用。"});
        refreshUpdateView();return true;
      }
      if(["checking","downloading","verifying"].includes(updateState.status))return true;
      Object.assign(updateState,{status:"checking",error:""});
      refreshUpdateView();
      native.postMessage("update|check");
      return true;
    case "downloadUpdate":
      if(!native?.addEventListener)return true;
      native.postMessage("update|download");
      return true;
    case "cancelUpdate":
      native?.postMessage?.("update|cancel");
      return true;
    case "applyUpdate":
      if(!native?.addEventListener||updateState.status!=="downloaded")return true;
      dialog("安装 MacDeck "+updateState.latest+"？","程序会先保存当前练习进度与自由桌面，随后自动替换程序文件并重新启动。","安装并重启",()=>{
        native.postMessage("update|apply");
      },null,"class");
      return true;
    case "openRelease":
      if(native?.addEventListener)native.postMessage("update|open");
      else toast("发布页地址：github.com/Hukerr/macdeck/releases");
      return true;
    default:return false;
  }
}
