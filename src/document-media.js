"use strict";

const wordRelations="http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const drawingNamespace="http://schemas.openxmlformats.org/drawingml/2006";
const documentPictureId=/^dx[0-9a-f]{32}$/;
function pictureNode({id,width,height,alt}){
  const image=document.createElement("img");
  image.dataset.docImage=id;
  image.width=clamp(Math.round(Number(width)||1),1,4096);
  image.height=clamp(Math.round(Number(height)||1),1,4096);
  image.alt=(alt||"文稿插图").slice(0,180);
  return image;
}
function pictureInfo(node){
  const id=node.dataset.docImage;
  if(!documentPictureId.test(id))return;
  return {id,width:Number(node.getAttribute("width")),height:Number(node.getAttribute("height")),alt:node.alt};
}
function retainDocumentPictures(html,used){
  if(!html?.includes("data-doc-image"))return;
  for(const match of html.matchAll(/data-doc-image="(dx[0-9a-f]{32})"/g))used.add(match[1]);
}
function documentRelationships(xml){
  const map=new Map();
  for(const entry of xml?.documentElement.children||[]){
    const id=entry.getAttribute("Id"),target=entry.getAttribute("Target");
    if(!id||!target)continue;
    const type=entry.getAttribute("Type")?.split("/").at(-1);
    const external=entry.getAttribute("TargetMode")==="External";
    if(type==="hyperlink"&&external){
      const url=webUrl(externalSite(target));
      if(url)map.set(id,{url});
    }
    if(type==="image"&&!external){
      const path=target.startsWith("/")?target.slice(1):"word/"+target;
      if(/^word\/media\/[^/\\:]+\.(png|jpg|jpeg)$/i.test(path))map.set(id,{path});
    }
  }
  return map;
}
function relationAttribute(node,name){
  return node?.getAttributeNS(wordRelations,name)||node?.getAttribute("r:"+name);
}
async function readDocumentPictures(body,files,relations,blobs){
  // Read referenced local image parts only. No external images, objects or document scripts.
  const pictures=new Map(),decoded=new Map();
  let bytes=0,pixels=0;
  for(const drawing of body.getElementsByTagNameNS(body.namespaceURI,"drawing")){
    const blip=drawing.getElementsByTagNameNS("*","blip")[0];
    const link=relations.get(relationAttribute(blip,"embed"));
    const part=files.get(link?.path);
    if(!part)continue;
    let image=decoded.get(link.path);
    if(!image){
      if(bytes+part.length>33554432||part.length>12582912||decoded.size>=100)continue;
      bytes+=part.length;
      const raw=await part.read();
      const png=[137,80,78,71,13,10,26,10].every((v,i)=>raw[i]===v);
      if(!png&&!(raw[0]===255&&raw[1]===216&&raw[2]===255))continue;
      const blob=new Blob([raw],{type:png?"image/png":"image/jpeg"});
      let bitmap;
      try{bitmap=await createImageBitmap(blob);}catch{continue;}
      const {width,height}=bitmap;
      bitmap.close();
      if(pixels+width*height>67108864)continue;
      pixels+=width*height;
      image={id:"d"+uid(),width,height};
      blobs.set(image.id,blob);decoded.set(link.path,image);
    }
    const extent=drawing.getElementsByTagNameNS("*","extent")[0];
    const props=drawing.getElementsByTagNameNS("*","docPr")[0];
    const width=Number(extent?.getAttribute("cx"))/9525||image.width;
    const height=Number(extent?.getAttribute("cy"))/9525||image.height;
    const alt=props?.getAttribute("descr")||props?.getAttribute("name");
    pictures.set(drawing,{id:image.id,width,height,alt});
  }
  return pictures;
}
async function wordMedia(root){
  const media=[],references=[],pictures=new Map(),links=new Map();
  for(const img of $$("img[data-doc-image]",root)){
    const key=img.dataset.docImage;
    if(pictures.has(key))continue;
    const body=await storedBlob(key);
    const ext=body.type==="image/png"?"png":"jpeg";
    const target="media/image"+(media.length+1)+"."+ext;
    const id="rId"+(references.length+2);
    media.push({path:"word/"+target,body});
    pictures.set(key,id);
    references.push(`<Relationship Id="${id}" Type="${wordRelations}/image" Target="${target}"/>`);
  }
  for(const link of $$("a[href]",root)){
    const url=link.getAttribute("href");
    if(links.has(url))continue;
    const id="rId"+(references.length+2);
    links.set(url,id);
    references.push(`<Relationship Id="${id}" Type="${wordRelations}/hyperlink" Target="${officeXML(url)}" TargetMode="External"/>`);
  }
  return {media,references,pictures,links};
}
function wordDrawing(pic,relation,number){
  const cx=pic.width*9525,cy=pic.height*9525;
  const title=officeXML(pic.alt||"图片 "+number);
  return `<w:r><w:drawing><wp:inline>
    <wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${number}" name="Picture ${number}" descr="${title}"/>
    <a:graphic><a:graphicData uri="${drawingNamespace}/picture"><pic:pic>
      <pic:nvPicPr><pic:cNvPr id="${number}" name="${title}"/><pic:cNvPicPr/></pic:nvPicPr>
      <pic:blipFill><a:blip r:embed="${relation}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>
      <pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm>
      <a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>
    </pic:pic></a:graphicData></a:graphic>
  </wp:inline></w:drawing></w:r>`;
}
async function embedDocumentPictures(page){
  for(const img of $$("img[data-doc-image]",page)){
    const blob=await storedBlob(img.dataset.docImage);
    img.src=await new Promise((resolve,reject)=>{
      const reader=new FileReader();
      reader.onload=()=>resolve(reader.result);
      reader.onerror=()=>reject(reader.error);
      reader.readAsDataURL(blob);
    });
    img.removeAttribute("data-doc-image");
  }
}
