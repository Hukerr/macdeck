"use strict";

const officeTypes=["docx","rtf"];
function documentTypeName(file){
  const ext=fileExtension(file.name||"");
  if(ext==="docx")return "Word 文稿";
  if(ext==="rtf")return "多信息文本文稿";
  return file.rich?"富文本文稿":"纯文本文稿";
}
const wordMime="application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const wordNamespace="http://schemas.openxmlformats.org/wordprocessingml/2006/main";
const docFonts=["Microsoft YaHei","SimSun","KaiTi","SimHei","FangSong","Arial","Times New Roman","Georgia","Calibri","Cambria","Consolas","Courier New","Segoe UI"];
function documentFont(raw){
  const font=String(raw||"").replaceAll(/["']/g,"").split(",")[0].trim();
  const chinese={"微软雅黑":"Microsoft YaHei","宋体":"SimSun","楷体":"KaiTi","仿宋":"FangSong","黑体":"SimHei"};
  if(Object.hasOwn(chinese,font))return chinese[font];
  return docFonts.find(f=>f.toLowerCase()===font.toLowerCase());
}
function documentColor(value){
  if(!value)return;
  if(/^#[a-f0-9]{6}$/i.test(value))return value.toLowerCase();
  const rgb=value.match(/^rgb\(\s*(\d+),\s*(\d+),\s*(\d+)\)$/);
  if(rgb)return "#"+rgb.slice(1).map(n=>clamp(Number(n),0,255).toString(16).padStart(2,"0")).join("");
}
function documentPoints(size){
  const match=String(size||"").match(/^(\d+(?:\.\d+)?)(pt|px)$/);
  if(match)return clamp(Math.round(Number(match[1])*(match[2]==="px"?1.5:2))/2,6,96);
}
function setRunStyle(node,style){
  const font=documentFont(style.font),color=documentColor(style.color);
  if(font)node.style.fontFamily=font;
  if(color)node.style.color=color;
  if(style.size&&Number.isFinite(style.size))node.style.fontSize=clamp(style.size,6,96)+"pt";
}
function richOfficeDocument(blocks){
  const container=document.createElement("div");
  function paragraph(block){
    const row=document.createElement(block.level===1?"h2":block.level===2?"h3":"div");
    setParagraphValues(row,block);
    for(const run of block.runs){
      if(run.picture){row.append(pictureNode(run.picture));continue;}
      if(!run.text)continue;
      let part=row;
      if(run.href){
        part=document.createElement("a");part.setAttribute("href",run.href);row.append(part);
      }
      if(run.font||run.color||run.size){
        const span=document.createElement("span");setRunStyle(span,run);
        part.append(span);part=span;
      }
      for(const tag of ["b","i","u","s"])if(run[tag]){
        const wrapper=document.createElement(tag);part.append(wrapper);part=wrapper;
      }
      part.append(document.createTextNode(run.text));
    }
    if(!row.firstChild)row.append(document.createElement("br"));
    return row;
  }
  function append(parent,rows){
    const lines=[];
    for(const block of rows){
      if(!block.table){
        parent.append(paragraph(block));
        lines.push(block.runs.map(run=>run.text).join(""));continue;
      }
      const table=document.createElement("table");
      for(const cells of block.table){
        const row=table.insertRow();
        lines.push(cells.map(cell=>append(row.insertCell(),cell)).join("\t"));
      }
      parent.append(table);
    }
    return lines.join("\n");
  }
  const text=append(container,blocks);
  return {text,rich:cleanRichContent(container)||"<div><br></div>"};
}
function officeBlocks(file,root=document.createElement("div")){
  const simple=text=>text.split("\n").map(line=>({runs:[{text:line}]}));
  if(!file.rich)return simple(file.text||"");
  root.innerHTML=formattedText(file.text,file.rich);
  function scan(parent){
    let line=null;
    const blocks=[];
    function flush(){
      if(line)blocks.push(line);
      line=null;
    }
    function add(text,style){
      line??={runs:[]};
      line.runs.push({...style,text});
    }
    function visit(node,style){
      if(node.nodeType===3){add(node.data,style);return;}
      const tag=node.localName;
      if(tag==="img"){
        const picture=pictureInfo(node);
        if(picture)add("",{picture});
        return;
      }
      if(tag==="table"){
        flush();
        blocks.push({table:Array.from(node.rows,row=>Array.from(row.cells,cell=>scan(cell)))});
        return;
      }
      if(tag==="br"){
        if(node.previousSibling||node.nextSibling)add("\n",style);
        return;
      }
      const block=["div","p","h2","h3","li"].includes(tag);
      const next={...style};
      if(tag==="a")next.href=node.getAttribute("href");
      if(tag==="b"||tag==="strong")next.b=true;
      if(tag==="i"||tag==="em")next.i=true;
      if(tag==="u"||tag==="a"||node.dataset.noteId)next.u=true;
      if(tag==="s"||tag==="strike")next.s=true;
      if(node.style.fontSize)next.size=documentPoints(node.style.fontSize);
      if(node.style.fontFamily)next.font=documentFont(node.style.fontFamily);
      if(node.style.color)next.color=documentColor(node.style.color);
      if(block){
        flush();
        line={runs:[],...paragraphValues(node)};
        if(tag==="h2"||tag==="h3"){
          line.level=tag==="h2"?1:2;
          next.b=true;next.size=line.level===1?20:16;
        }
        if(node.dataset.tick)add("\t".repeat(Number(node.dataset.depth)||0)+(node.dataset.tick==="on"?"☑ ":"☐ "),next);
        if(tag==="li"){
          const list=node.parentElement;
          add(list.localName==="ol"?(Array.from(list.children).indexOf(node)+1)+". ":"• ",next);
        }
      }
      for(const child of node.childNodes)visit(child,next);
      if(block)flush();
    }
    for(const node of parent.childNodes)visit(node,{});
    flush();
    return blocks.length?blocks:[{runs:[]}];
  }
  return scan(root);
}
async function wordPart(files,path){
  const entry=files.get(path);
  if(!entry)return null;
  if(entry.length>12582912)throw new Error("这份 Word 文稿的正文过大。");
  const bytes=await entry.read();
  const encoding=bytes[0]===255&&bytes[1]===254?"utf-16le":bytes[0]===254&&bytes[1]===255?"utf-16be":"utf-8";
  const text=new TextDecoder(encoding,{fatal:true}).decode(bytes);
  if(/<!DOCTYPE|<!ENTITY/i.test(text))throw new Error("无法读取包含外部定义的文稿。");
  const xml=new DOMParser().parseFromString(text,"application/xml");
  if(xml.querySelector("parsererror"))throw new Error("Word 文稿的结构已损坏。");
  return xml;
}
function wordAttribute(node,attr="val"){
  return node?.getAttributeNS(node.namespaceURI,attr)??node?.getAttribute("w:"+attr)??node?.getAttribute(attr);
}
function wordChild(node,name){
  if(node)for(const child of node.children)if(child.localName===name)return child;
}
function wordRunStyle(properties){
  const style={};
  if(!properties)return style;
  for(const part of properties.children){
    const name=part.localName,value=wordAttribute(part);
    const enabled=!["0","false","none","off"].includes(value);
    if(name==="b"||name==="i"||name==="u")style[name]=enabled;
    if(name==="strike")style.s=enabled;
    if(name==="sz"&&Number(value)>0)style.size=Number(value)/2;
    if(name==="color"&&/^[a-f0-9]{6}$/i.test(value))style.color="#"+value;
    if(name==="rFonts"){
      const font=documentFont(wordAttribute(part,"eastAsia"))||documentFont(wordAttribute(part,"ascii"));
      if(font)style.font=font;
    }
  }
  return style;
}
async function readWordFile(bytes,blobs=new Map()){
  const files=readZip(bytes);
  const doc=await wordPart(files,"word/document.xml");
  const body=wordChild(doc?.documentElement,"body");
  if(!body)throw new Error("没有找到可读取的 Word 正文。");
  const relations=documentRelationships(await wordPart(files,"word/_rels/document.xml.rels"));
  const pictures=await readDocumentPictures(body,files,relations,blobs);
  const definitions=await wordPart(files,"word/styles.xml");
  const styles=new Map();
  for(const style of definitions?.documentElement.children||[]){
    if(style.localName!=="style")continue;
    const key=wordAttribute(style,"styleId");
    styles.set(key,{name:wordAttribute(wordChild(style,"name")),base:wordAttribute(wordChild(style,"basedOn")),
      format:wordRunStyle(wordChild(style,"rPr")),align:wordAttribute(wordChild(wordChild(style,"pPr"),"jc"))});
  }
  function resolve(key,seen=new Set()){
    if(!key||!styles.has(key)||seen.has(key)||seen.size>=16)return {};
    seen.add(key);
    const own=styles.get(key),parent=resolve(own.base,seen);
    return {...parent,...own.format,align:own.align||parent.align};
  }
  function paragraph(node){
    const pPr=wordChild(node,"pPr"),key=wordAttribute(wordChild(pPr,"pStyle"));
    const base=resolve(key||"Normal");
    const align=wordAttribute(wordChild(pPr,"jc"))||base.align;
    const name=styles.get(key)?.name||key||"";
    const level=/^(title|heading ?1|标题 ?1)$/i.test(name)?1:/^(subtitle|heading ?2|标题 ?2)$/i.test(name)?2:0;
    const runs=[];
    if(wordChild(pPr,"numPr"))runs.push({text:"• "});
    for(const run of node.getElementsByTagNameNS(node.namespaceURI,"r")){
      if(run.closest("del,moveFrom"))continue;
      const props=wordChild(run,"rPr"),charStyle=wordAttribute(wordChild(props,"rStyle"));
      const link=run.closest("hyperlink");
      const href=relations.get(relationAttribute(link,"id"))?.url;
      const style={...base,...resolve(charStyle),...wordRunStyle(props),href};
      let text="";
      for(const el of run.children){
        if(el.localName==="drawing"){
          if(text)runs.push({...style,text});
          text="";
          const picture=pictures.get(el);
          if(picture)runs.push({picture,text:""});
          else runs.push({text:"〔插图〕"});
        }
        if(el.localName==="t")text+=el.textContent;
        if(el.localName==="br"||el.localName==="cr")text+="\n";
        if(el.localName==="tab")text+="\t";
        if(el.localName==="noBreakHyphen")text+="‑";
      }
      if(text)runs.push({...style,text});
    }
    const ind=wordChild(pPr,"ind");
    const indent=key=>(Number(wordAttribute(ind,key))||0)/15;
    return {level,align,runs,left:indent("left")||indent("start"),right:indent("right")||indent("end"),
      first:indent("firstLine")||-indent("hanging")};
  }
  function blocks(root,depth=0){
    if(depth>24)throw new Error("文稿中的嵌套表格过多。");
    const rows=[];
    for(const child of root.children){
      if(child.localName==="p")rows.push(paragraph(child));
      if(child.localName==="sdt"&&wordChild(child,"sdtContent"))rows.push(...blocks(wordChild(child,"sdtContent"),depth+1));
      if(child.localName==="tbl"){
        const table=[];
        for(const row of child.children){
          if(row.localName!=="tr")continue;
          const cells=[];
          for(const cell of row.children)if(cell.localName==="tc")cells.push(blocks(cell,depth+1));
          if(cells.length)table.push(cells);
        }
        if(table.length)rows.push({table});
      }
    }
    return rows;
  }
  const rows=blocks(body);
  if(!rows.length)throw new Error("未找到可编辑的段落或表格。");
  return richOfficeDocument(rows);
}
function officeXML(text){
  return esc(text.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g,""));
}
async function writeWordFile(file){
  const declaration='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const root=document.createElement("div");
  const blocks=officeBlocks(file,root);
  const {media,references,pictures,links}=await wordMedia(root);
  let pictureNumber=0;
  const types="application/vnd.openxmlformats-officedocument.wordprocessingml";
  function runXML(run){
    if(run.picture)return wordDrawing(run.picture,pictures.get(run.picture.id),++pictureNumber);
    const style=[];
    if(run.font)style.push(`<w:rFonts w:ascii="${esc(run.font)}" w:hAnsi="${esc(run.font)}" w:eastAsia="${esc(run.font)}"/>`);
    for(const name of ["b","i"])if(run[name])style.push(`<w:${name}/>`);
    if(run.s)style.push("<w:strike/>");
    if(run.color)style.push(`<w:color w:val="${run.color.slice(1)}"/>`);
    if(run.size)style.push(`<w:sz w:val="${Math.round(run.size*2)}"/>`);
    if(run.u)style.push('<w:u w:val="single"/>');
    const text=run.text.split(/([\t\n])/).map(part=>{
      if(part==="\n")return "<w:br/>";
      if(part==="\t")return "<w:tab/>";
      return part?`<w:t xml:space="preserve">${officeXML(part)}</w:t>`:"";
    }).join("");
    const content=`<w:r><w:rPr>${style.join("")}</w:rPr>${text}</w:r>`;
    return run.href?`<w:hyperlink r:id="${links.get(run.href)}">${content}</w:hyperlink>`:content;
  }
  function blockXML(block){
    if(block.table){
      const columns=Math.max(1,...block.table.map(row=>row.length));
      const width=Math.floor(9200/columns);
      const borders=["top","left","bottom","right","insideH","insideV"].map(side=>`<w:${side} w:val="single" w:sz="4" w:color="BBBBBB"/>`).join("");
      const rows=block.table.map(row=>"<w:tr>"+row.map(cell=>{
        const content=cell.map(blockXML).join("");
        return `<w:tc><w:tcPr><w:tcW w:w="${width}" w:type="dxa"/></w:tcPr>${content}${content.endsWith("</w:p>")?"":"<w:p/>"}</w:tc>`;
      }).join("")+"</w:tr>").join("");
      return `<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/><w:tblBorders>${borders}</w:tblBorders></w:tblPr><w:tblGrid>${('<w:gridCol w:w="'+width+'"/>').repeat(columns)}</w:tblGrid>${rows}</w:tbl>`;
    }
    const style=block.level?`<w:pStyle w:val="Heading${block.level}"/>`:"";
    const align=block.align?`<w:jc w:val="${block.align}"/>`:"";
    const indent=block.left||block.right||block.first?`<w:ind w:left="${Math.round((block.left||0)*15)}" w:right="${Math.round((block.right||0)*15)}" w:${block.first<0?"hanging":"firstLine"}="${Math.round(Math.abs(block.first||0)*15)}"/>`:"";
    return `<w:p><w:pPr>${style}${indent}${align}</w:pPr>${block.runs.map(runXML).join("")}</w:p>`;
  }
  const body=blocks.map(blockXML).join("");
  const xmlFiles={
    "[Content_Types].xml":`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
      <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
      <Default Extension="xml" ContentType="application/xml"/>
      <Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/>
      <Override PartName="/word/document.xml" ContentType="${types}.document.main+xml"/>
      <Override PartName="/word/styles.xml" ContentType="${types}.styles+xml"/></Types>`,
    "_rels/.rels":`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
      <Relationship Id="rId1" Type="${wordRelations}/officeDocument" Target="word/document.xml"/></Relationships>`,
    "word/_rels/document.xml.rels":`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
      <Relationship Id="rId1" Type="${wordRelations}/styles" Target="styles.xml"/>${references.join("")}</Relationships>`,
    "word/styles.xml":`<w:styles xmlns:w="${wordNamespace}">
      <w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
      ${[1,2].map(n=>`<w:style w:type="paragraph" w:styleId="Heading${n}"><w:name w:val="heading ${n}"/><w:basedOn w:val="Normal"/><w:rPr><w:b/><w:sz w:val="${n===1?40:32}"/></w:rPr></w:style>`).join("")}</w:styles>`,
    "word/document.xml":`<w:document xmlns:w="${wordNamespace}" xmlns:r="${wordRelations}" xmlns:wp="${drawingNamespace}/wordprocessingDrawing"
      xmlns:a="${drawingNamespace}/main" xmlns:pic="${drawingNamespace}/picture"><w:body>${body}
      <w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1320" w:right="1320" w:bottom="1320" w:left="1320" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>`
  };
  const parts=Object.entries(xmlFiles).map(([path,xml])=>({path,body:new Blob([declaration,xml])}));
  const zip=await writeZip([...parts,...media]);
  return new Blob([zip],{type:wordMime});
}
async function officeDigest(file){
  const bytes=zipEncoder.encode(JSON.stringify([file.text,file.rich||""]));
  const hash=await crypto.subtle.digest("SHA-256",bytes);
  return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,"0")).join("");
}
async function officeImport(file,record,blobs){
  if(file.size>33554432)throw new Error("这份文稿超过 32 MB，请拆分后导入。");
  const bytes=new Uint8Array(await file.arrayBuffer());
  const word=record.extension==="docx";
  const pictures=new Map();
  const content=word?await readWordFile(bytes,pictures):readRtfFile(bytes);
  const shot=uid();
  const digest=await officeDigest(content);
  for(const [id,blob] of pictures)blobs.set(id,blob);
  blobs.set(shot,new Blob([bytes],{type:word?wordMime:"application/rtf"}));
  return {...record,...content,kind:"text",shot,originalFormat:record.extension,originalContent:digest};
}
async function officeExport(file,format){
  if(file.shot&&file.originalFormat===format&&file.originalContent===await officeDigest(file)){
    return storedBlob(file.shot);
  }
  return format==="docx"?writeWordFile(file):writeRtfFile(file);
}
