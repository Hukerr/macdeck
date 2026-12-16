"use strict";

// Standard ZIP records. Stored and DEFLATE entries cover Finder and Explorer archives.
const zipEncoder=new TextEncoder();
const crcTable=Uint32Array.from({length:256},(_,n)=>{
  for(let i=0;i<8;i++)n=(n>>>1)^((n&1)?0xedb88320:0);
  return n;
});
function zipCrc(bytes){
  let value=0xffffffff;
  for(const b of bytes)value=(value>>>8)^crcTable[(value^b)&255];
  return (value^0xffffffff)>>>0;
}
function archivePath(name){
  const path=name.replaceAll("\\","/").normalize("NFC");
  const parts=path.replace(/\/$/,"").split("/");
  if(!path||parts.length>80||parts.some(part=>!part||part==="."||part===".."||/[:\u0000-\u001f]/.test(part))){
    throw new Error("压缩包里的路径无效。");
  }
  return path;
}
function readZip(bytes){
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.length);
  const small=offset=>view.getUint16(offset,true),large=offset=>view.getUint32(offset,true);
  const bad=()=>{throw new Error("无法读取 ZIP 目录，请检查压缩包是否完整。");};
  const files=new Map();
  let end=bytes.length-22;
  while(end>=Math.max(0,bytes.length-65557)){
    if(large(end)===0x06054b50&&end+22+small(end+20)===bytes.length)break;
    end--;
  }
  if(end<Math.max(0,bytes.length-65557))bad();
  const count=small(end+10),size=large(end+12);
  if(small(end+4)||small(end+6)||count!==small(end+8)||count===65535||size===0xffffffff)
    throw new Error("请使用普通单卷 ZIP 归档。");
  let cursor=large(end+16);
  if(cursor+size>end)bad();
  const usedNames=new Set();
  let total=0;
  for(let i=0;i<count;i++){
    if(cursor+46>end||large(cursor)!==0x02014b50)bad();
    const start=cursor+46,nameLength=small(cursor+28);
    const flags=small(cursor+8),method=small(cursor+10);
    const crc=large(cursor+16),compressed=large(cursor+20),length=large(cursor+24);
    const local=large(cursor+42);
    cursor=start+nameLength+small(cursor+30)+small(cursor+32);
    if(cursor>end||local+30>large(end+16)||large(local)!==0x04034b50||small(local+8)!==method)bad();
    const raw=bytes.subarray(start,start+nameLength);
    let name;
    try{name=new TextDecoder("utf-8",{fatal:true}).decode(raw);}
    catch{
      if(flags&0x800)bad();
      name=new TextDecoder("gb18030").decode(raw);
    }
    const key=archivePath(name);
    if(usedNames.has(key))throw new Error("压缩包中有重复的路径。");
    usedNames.add(key);
    if((flags|small(local+6))&1)throw new Error("请先在 Windows 中解锁加密的 ZIP。");
    if(![0,8].includes(method))throw new Error("此 ZIP 使用的压缩方式暂时无法读取。");
    if((large(start-8)>>>28)===10)throw new Error("请先在 Windows 中展开含符号链接的压缩包。");
    const content=local+30+small(local+26)+small(local+28);
    if(content+compressed>large(end+16)||!method&&length!==compressed)bad();
    total+=length;
    if(total>536870912||count>10000)throw new Error("这个压缩包展开后太大，请分批导入。");
    const packed=bytes.subarray(content,content+compressed);
    files.set(key,{length,async read(){
      let unpacked=packed;
      if(method===8){
        const stream=new Blob([packed]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
        const reader=stream.getReader();
        const out=new Uint8Array(length);
        let offset=0;
        for(;;){
          const {value,done}=await reader.read();
          if(done)break;
          if(offset+value.length>length){await reader.cancel();bad();}
          out.set(value,offset);offset+=value.length;
        }
        if(offset!==length)bad();
        unpacked=out;
      }
      if(zipCrc(unpacked)!==crc)throw new Error("ZIP 内容校验失败，文件可能已经损坏。");
      return unpacked;
    }});
  }
  if(cursor!==large(end+16)+size)bad();
  return files;
}
function zipRecord(length){
  const bytes=new Uint8Array(length),view=new DataView(bytes.buffer);
  return {
    bytes,
    small:(at,value)=>view.setUint16(at,value,true),
    large:(at,value)=>view.setUint32(at,value,true)
  };
}
async function writeZip(records){
  if(records.length>65534)throw new Error("文件太多，请分几次导出。");
  const chunks=[],directory=[];
  let offset=0,dirSize=0;
  for(const {path,body,date} of records){
    const name=zipEncoder.encode(archivePath(path));
    const raw=new Uint8Array(await body.arrayBuffer());
    let packed=raw;
    if(raw.length>64&&typeof CompressionStream==="function"){
      try{
        const stream=body.stream().pipeThrough(new CompressionStream("deflate-raw"));
        const shorter=new Uint8Array(await new Response(stream).arrayBuffer());
        if(shorter.length<raw.length)packed=shorter;
      }catch{/* A stored entry is also a valid ZIP member. */}
    }
    if(offset+packed.length>0xffffff00||name.length>65535)throw new Error("文件过大，请分批导出。");
    const stamp=new Date(date||Date.now()),crc=zipCrc(raw);
    const local=zipRecord(30);
    local.large(0,0x04034b50);
    local.small(4,20);local.small(6,0x800);local.small(8,packed===raw?0:8);
    local.small(10,(stamp.getHours()<<11)|(stamp.getMinutes()<<5)|(stamp.getSeconds()>>1));
    local.small(12,(clamp(stamp.getFullYear()-1980,0,127)<<9)|((stamp.getMonth()+1)<<5)|stamp.getDate());
    local.large(14,crc);local.large(18,packed.length);local.large(22,raw.length);
    local.small(26,name.length);
    const row=zipRecord(46);
    row.large(0,0x02014b50);row.small(4,20);
    row.bytes.set(local.bytes.subarray(4),6);
    row.large(38,path.endsWith("/")?16:0);row.large(42,offset);
    directory.push(row.bytes,name);
    dirSize+=46+name.length;
    chunks.push(local.bytes,name,packed);
    offset+=30+name.length+packed.length;
  }
  const end=zipRecord(22);
  end.large(0,0x06054b50);end.small(8,records.length);end.small(10,records.length);
  end.large(12,dirSize);end.large(16,offset);
  return new Blob([...chunks,...directory,end.bytes],{type:"application/zip"});
}
