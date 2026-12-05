const encoder=new TextEncoder();
export const REPORT_STORAGE_META='alpine-report-archive-key';
export const REPORT_STORAGE_PATH='/app/report-storage';
let current;
let imported;

function base64url(buffer){
  return btoa(String.fromCharCode(...new Uint8Array(buffer))).replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_');
}

export async function reportStorageMaterial(secret){
  if(typeof secret!=='string') throw Error('Missing report-storage configuration');
  if(secret===current&&imported) return imported;
  const {accounts,archive}=JSON.parse(secret);
  if(!/^[A-Za-z0-9_-]{43}$/.test(accounts??'')||archive?.kty!=='RSA'||!archive.d||
     !/^[A-Za-z0-9_-]{512}$/.test(archive.n??'')||archive.e!=='AQAB'){
    throw Error('Invalid report-storage configuration');
  }
  const publicArchive={kty:'RSA',n:archive.n,e:archive.e};
  await crypto.subtle.importKey('jwk',archive,{name:'RSA-OAEP',hash:'SHA-256'},false,['decrypt']);
  const master=await crypto.subtle.importKey('jwk',{kty:'oct',k:accounts,alg:'HS256'},{
    name:'HMAC',hash:'SHA-256'
  },false,['sign']);
  const material={master,publicArchive};
  current=secret;
  imported=material;
  return material;
}

// Only the exact assertion accepted by the existing backend may supply claims.
export async function accountReportStorage(assertion,secret){
  const claims=assertion.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');
  const {iss,sub}=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(claims),char=>char.charCodeAt(0))));
  if(typeof iss!=='string'||typeof sub!=='string'||!sub) throw Error('Missing verified account claims');
  const {master}=await reportStorageMaterial(secret);
  const derive=async purpose=>base64url(await crypto.subtle.sign('HMAC',master,encoder.encode(JSON.stringify([purpose,iss,sub]))));
  const [scope,key]=await Promise.all([derive('report-address-v1'),derive('report-aes-v1')]);
  return {scope,key};
}
