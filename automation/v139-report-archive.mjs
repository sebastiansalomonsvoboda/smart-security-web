import {generateKeyPairSync,randomBytes} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';

const [command,keyFile,archiveFile,output]=process.argv.slice(2);
try{
  if(command==='create'&&keyFile){
    const {privateKey}=generateKeyPairSync('rsa',{modulusLength:3072});
    const bundle={accounts:randomBytes(32).toString('base64url'),archive:privateKey.export({format:'jwk'})};
    writeFileSync(keyFile,JSON.stringify(bundle),{mode:0o600,flag:'wx'});
  }else if(command==='recover'&&keyFile&&archiveFile&&output){
    const {archive}=JSON.parse(readFileSync(keyFile,'utf8'));
    const envelope=JSON.parse(readFileSync(archiveFile,'utf8'));
    if(envelope.format!=='AE-LEGACY-SEALED-1')throw Error('Invalid archive format');
    const key=await crypto.subtle.importKey('jwk',archive,{name:'RSA-OAEP',hash:'SHA-256'},false,['unwrapKey']);
    const aes=await crypto.subtle.unwrapKey('raw',Buffer.from(envelope.wrapped,'base64'),key,'RSA-OAEP','AES-GCM',false,['decrypt']);
    const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:Buffer.from(envelope.iv,'base64')},aes,Buffer.from(envelope.data,'base64'));
    writeFileSync(output,Buffer.from(raw),{mode:0o600,flag:'wx'});
  }else{
    throw Error('Use create KEY_FILE or recover KEY_FILE SEALED_FILE OUTPUT_FILE');
  }
}catch{
  console.error('Report archive operation failed. No output file was overwritten.');
  process.exitCode=1;
}
