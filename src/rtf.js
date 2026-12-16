"use strict";

// RTF control words are ASCII. Decode ordinary and hex-escaped bytes in runs so
// that a Chinese multibyte character is never split between decoding calls.
function readRtfFile(bytes){
  if(bytes.length>12582912)throw new Error("这份 RTF 文稿的正文过大。");
  const source=new TextDecoder("windows-1252").decode(bytes.subarray(0,10));
  if(!/^\{\\rtf1\b/.test(source))throw new Error("RTF 文稿的开头无效。");
  const stack=[],rows=[],fonts=[],colors=[];
  const ignored=new Set(["stylesheet","info","generator","object","pict","filetbl","header","footer","footerl","footerr","headerl","headerr",
    "listtable","listoverridetable","datastore","themedata","xmlnstbl","fldinst","annotation","nonshppict","shp","shppict","fontemb","fontfile","colortblraw"]);
  const symbols={emdash:"—",endash:"–",lquote:"‘",rquote:"’",ldblquote:"“",rdblquote:"”",bullet:"•",tab:"\t",line:"\n",page:"\n"};
  let state={uc:1,encoding:"windows-1252",align:"left"},rgb=[0,0,0],fallback=0;
  let text="",pending=[],runs=[],cells=[],table=[],fontName="",cursor=0;
  const decoders=new Map();
  function append(value){
    if(state.skip||!value)return;
    if(state.destination==="fonttbl"){
      for(const ch of value){
        if(ch===";"){fonts[state.fontIndex]=documentFont(fontName.trim());fontName="";}
        else fontName+=ch;
      }
    }else if(state.destination==="colortbl"){
      for(const ch of value)if(ch===";"){
        colors.push("#"+rgb.map(n=>clamp(n,0,255).toString(16).padStart(2,"0")).join(""));rgb=[0,0,0];
      }
    }else text+=value;
  }
  function decode(){
    if(!pending.length)return;
    if(!state.skip){
      if(!decoders.has(state.encoding))decoders.set(state.encoding,new TextDecoder(state.encoding));
      append(decoders.get(state.encoding).decode(Uint8Array.from(pending)));
    }
    pending=[];
  }
  function byte(value){
    if(fallback){fallback--;return;}
    if(state.skip)return;
    pending.push(value);
  }
  function flush(){
    decode();
    if(!text)return;
    const {b,i,u,s,size,fg,fontIndex}=state;
    runs.push({text,b,i,u,s,size,color:fg?colors[fg]:null,font:fonts[fontIndex]});
    text="";
    if(runs.length>150000)throw new Error("RTF 中的格式片段过多。");
  }
  function flushTable(){
    if(table.length)rows.push({table});
    table=[];
  }
  function endParagraph(cell=false){
    flush();
    const paragraph={align:state.align,left:state.left,right:state.right,first:state.first,runs};
    if(cell)cells.push([paragraph]);
    else{flushTable();rows.push(paragraph);}
    runs=[];
    if(rows.length>150000)throw new Error("RTF 中的段落过多。");
  }
  const alpha=n=>n>=65&&n<=90||n>=97&&n<=122;
  const digit=n=>n>=48&&n<=57;
  while(cursor<bytes.length){
    const c=bytes[cursor++];
    if(c===13||c===10)continue;
    if(c===123){
      flush();fallback=0;
      if(stack.length>256)throw new Error("RTF 中的嵌套层数过多。");
      stack.push(state);state={...state};continue;
    }
    if(c===125){
      flush();fallback=0;
      if(!stack.length)throw new Error("RTF 文稿的括号不完整。");
      if(stack.length===1&&runs.length)endParagraph();
      state=stack.pop();continue;
    }
    if(c!==92){byte(c);continue;}
    const token=bytes[cursor];
    if(token===39){
      if(cursor+2>=bytes.length)throw new Error("RTF 字符不完整。");
      const pair=String.fromCharCode(bytes[cursor+1],bytes[cursor+2]);
      if(!/^[a-f\d]{2}$/i.test(pair))throw new Error("RTF 字符编码有误。");
      byte(parseInt(pair,16));cursor+=3;continue;
    }
    if(!alpha(token)){
      cursor++;
      if(token===92||token===123||token===125)byte(token);
      if(token===42){flush();state.skip=true;}
      if(token===126){decode();append("\u00a0");}
      if(token===95){decode();append("‑");}
      continue;
    }
    let word="";
    while(alpha(bytes[cursor])){
      if(word.length>64)throw new Error("RTF 格式指令有误。");
      word+=String.fromCharCode(bytes[cursor++]);
    }
    const sign=bytes[cursor]===45?-1:1;
    if(sign<0)cursor++;
    let number=0;
    const hasNumber=digit(bytes[cursor]);
    while(digit(bytes[cursor])){
      number=number*10+bytes[cursor++]-48;
      if(number>4294967295)throw new Error("RTF 参数超出范围。");
    }
    number*=sign;
    if(bytes[cursor]===32)cursor++;
    if(word==="bin"){cursor+=Math.max(0,number);continue;}
    if(state.skip)continue;
    if(word==="u"){decode();append(String.fromCharCode(number&65535));fallback=state.uc;continue;}
    if(Object.hasOwn(symbols,word)){decode();append(symbols[word]);continue;}
    flush();
    if(ignored.has(word)){state.skip=true;continue;}
    if(word==="fonttbl"||word==="colortbl"){state.destination=word;continue;}
    if(word==="ansicpg"){
      const encoding={936:"gb18030",950:"big5",932:"shift_jis",949:"euc-kr",65001:"utf-8"}[number];
      state.encoding=encoding||(number>=1250&&number<=1258?"windows-"+number:"windows-1252");
    }
    if(word==="uc")state.uc=clamp(number,0,16);
    if(word==="f")state.fontIndex=clamp(number,0,16384);
    if(word==="red")rgb[0]=number;
    if(word==="green")rgb[1]=number;
    if(word==="blue")rgb[2]=number;
    if(state.destination)continue;
    if(word==="par")endParagraph();
    if(word==="cell")endParagraph(true);
    if(word==="row"&&cells.length){table.push(cells);cells=[];}
    if(word==="plain")Object.assign(state,{b:false,i:false,u:false,s:false,fg:0,fontIndex:0,size:null});
    if(word==="pard")Object.assign(state,{align:"left",left:0,right:0,first:0});
    if(["li","ri","fi"].includes(word))state[{li:"left",ri:"right",fi:"first"}[word]]=number/15;
    if(["ql","qr","qc"].includes(word))state.align={ql:"left",qr:"right",qc:"center"}[word];
    if(["b","i","ul","strike"].includes(word))state[word==="ul"?"u":word==="strike"?"s":word]=!hasNumber||number!==0;
    if(word==="ulnone")state.u=false;
    if(word==="fs"&&number>0)state.size=number/2;
    if(word==="cf")state.fg=number;
  }
  if(stack.length)throw new Error("RTF 文稿不完整。");
  flushTable();
  return richOfficeDocument(rows);
}
function rtfCharacters(text){
  const parts=[];
  for(let i=0;i<text.length;i++){
    const c=text.charCodeAt(i);
    if(c===9)parts.push("\\tab ");
    else if(c===10)parts.push("\\line ");
    else if(c===92||c===123||c===125)parts.push("\\"+text[i]);
    else if(c>=32&&c<127)parts.push(text[i]);
    else if(c>=127)parts.push("\\u"+(c>32767?c-65536:c)+"?");
  }
  return parts.join("");
}
function writeRtfFile(file){
  const fonts=["Microsoft YaHei"],colors=[];
  function runMarkup(run){
    const tags=[];
    if(run.font){
      if(!fonts.includes(run.font))fonts.push(run.font);
      tags.push("f"+fonts.indexOf(run.font));
    }
    if(run.size)tags.push("fs"+Math.round(run.size*2));
    if(run.color){
      if(!colors.includes(run.color))colors.push(run.color);
      tags.push("cf"+(colors.indexOf(run.color)+1));
    }
    if(run.b)tags.push("b");
    if(run.i)tags.push("i");
    if(run.u)tags.push("ul");
    if(run.s)tags.push("strike");
    return "{"+(tags.length?"\\"+tags.join("\\")+" ":"")+rtfCharacters(run.text)+"}";
  }
  function paragraph(block,cell=false){
    const align={right:"qr",center:"qc"}[block.align]||"ql";
    const indent="\\li"+Math.round((block.left||0)*15)+"\\ri"+Math.round((block.right||0)*15)+"\\fi"+Math.round((block.first||0)*15);
    return "\\pard\\plain\\fs24"+indent+"\\"+align+(cell?"\\intbl ":" ")+block.runs.map(runMarkup).join("");
  }
  const lines=[];
  for(const block of officeBlocks(file)){
    if(!block.table){lines.push(paragraph(block)+"\\par");continue;}
    for(const row of block.table){
      if(!row.length)continue;
      const bounds=row.map((_,i)=>"\\cellx"+Math.round(9000*(i+1)/row.length)).join("");
      const cells=row.map(cell=>cell.filter(p=>p.runs).map(p=>paragraph(p,true)).join("\\line ")+"\\cell").join("");
      lines.push("\\trowd"+bounds+" "+cells+"\\row");
    }
  }
  const fontTable=fonts.map((font,i)=>"{\\f"+i+"\\fnil "+font+";}").join("");
  const colorTable=colors.map(color=>"\\red"+parseInt(color.slice(1,3),16)+"\\green"+parseInt(color.slice(3,5),16)+"\\blue"+parseInt(color.slice(5),16)+";").join("");
  return new Blob(["{\\rtf1\\ansi\\ansicpg1252\\deff0\\uc1{\\fonttbl"+fontTable+"}{\\colortbl;"+colorTable+"}\n"+lines.join("\n")+"}"],{type:"application/rtf"});
}
