import {lstat,readdir,readFile,mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';

const maxBytes=1024*1024;
const maxImages=32;
const namePattern=/^[a-z0-9][a-z0-9-]{0,79}\.(png|jpg|webp)$/;
export function validImage(name,bytes){
  if(!namePattern.test(name)||bytes.length===0||bytes.length>maxBytes) return false;
  if(name.endsWith('.png')) return bytes.length>=33 &&
    bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])) && bytes.toString('ascii',12,16)==='IHDR';
  if(name.endsWith('.jpg')) return bytes.length>=7 && bytes[0]===255 && bytes[1]===216 && bytes[2]===255 &&
    bytes.at(-2)===255 && bytes.at(-1)===217;
  return bytes.length>=16 && bytes.toString('ascii',0,4)==='RIFF' && bytes.toString('ascii',8,12)==='WEBP' &&
    bytes.readUInt32LE(4)===bytes.length-8;
}
export async function copyApprovedImages(input,output){
  let files;
  try {files=await readdir(input,{withFileTypes:true});}
  catch(error){if(error.code==='ENOENT') return;throw error;}
  if(files.length>maxImages) throw Error('Too many approved images.');
  await mkdir(output,{recursive:true});
  for(const entry of files){
    if(!entry.isFile()||!namePattern.test(entry.name)) throw Error('Unsupported upload in approved-images.');
    const path=join(input,entry.name);
    if((await lstat(path)).size>maxBytes) throw Error('Approved image exceeds size limit.');
    const bytes=await readFile(path);
    if(!validImage(entry.name,bytes)) throw Error('Invalid approved image content.');
    await writeFile(join(output,entry.name),bytes,{flag:'wx'});
  }
}
