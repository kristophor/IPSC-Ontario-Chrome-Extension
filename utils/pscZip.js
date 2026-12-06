async function readPscFile(file){
 if(file.size>10*1024*1024)throw Error('文件超过 10 MB，请使用单场比赛导出');
 const bytes=new Uint8Array(await file.arrayBuffer()),view=new DataView(bytes.buffer),u16=p=>view.getUint16(p,true),u32=p=>view.getUint32(p,true);
 let end=-1;for(let p=bytes.length-22;p>=Math.max(0,bytes.length-65557);p--)if(u32(p)===0x06054b50&&p+22+u16(p+20)===bytes.length){end=p;break;}
 if(end<0)throw Error('不是有效的 PSC / ZIP 文件');
 if(u16(end+4)||u16(end+6)||u16(end+8)!==u16(end+10)||u16(end+10)>64)throw Error('不支持此压缩包结构');
 const wanted=new Set(['match_def.json','match_scores.json']),output={};let p=u32(end+16),expanded=0;
 for(let i=0;i<u16(end+10);i++){
  if(p+46>bytes.length||u32(p)!==0x02014b50)throw Error('压缩目录损坏');
  const flags=u16(p+8),method=u16(p+10),crc=u32(p+16),size=u32(p+20),original=u32(p+24),nameLen=u16(p+28),extra=u16(p+30),comment=u16(p+32),offset=u32(p+42);
  const name=new TextDecoder().decode(bytes.subarray(p+46,p+46+nameLen));p+=46+nameLen+extra+comment;
  if(!wanted.has(name))continue;
  if(output[name]||flags&1||original>10*1024*1024||offset+30>bytes.length||u32(offset)!==0x04034b50)throw Error('文件加密、过大或结构无效');
  const start=offset+30+u16(offset+26)+u16(offset+28);if(start+size>bytes.length)throw Error('压缩数据不完整');
  const compressed=bytes.slice(start,start+size);let data;
  if(method===0)data=compressed;
  else if(method===8){
   // Safari's isolated extension world can reject Blob.stream() Uint8Array
   // chunks. Feed an owned, exact-length ArrayBuffer to the decoder instead.
   const input=new ReadableStream({start(controller){controller.enqueue(compressed.buffer.slice(compressed.byteOffset,compressed.byteOffset+compressed.byteLength));controller.close();}});
   const reader=input.pipeThrough(new DecompressionStream('deflate-raw')).getReader(),chunks=[];let n=0;
   try{while(true){const chunk=await reader.read();if(chunk.done)break;n+=chunk.value.length;if(n+expanded>10*1024*1024)throw Error('解压后文件过大');chunks.push(chunk.value);}}finally{await reader.cancel().catch(()=>{});}
   data=new Uint8Array(n);let at=0;for(const chunk of chunks){data.set(chunk,at);at+=chunk.length;}
  }else throw Error('不支持此压缩算法');
  expanded+=data.length;if(data.length!==original||expanded>10*1024*1024)throw Error('文件长度校验失败');
  let sum=0xffffffff;for(const byte of data){sum^=byte;for(let b=0;b<8;b++)sum=(sum>>>1)^((sum&1)?0xedb88320:0);}
  if(((sum^0xffffffff)>>>0)!==crc)throw Error('文件校验失败');
  output[name]=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(data));
 }
 if(!output['match_def.json']||!output['match_scores.json'])throw Error('缺少 PSC 比赛或成绩 JSON');
 return IPSCResults.fromPSC(output['match_def.json'],output['match_scores.json']);
}
if(typeof module!=='undefined')module.exports=readPscFile;
