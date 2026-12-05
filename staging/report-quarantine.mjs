// Serialized into both visitor and private HTML by the staging build.
export async function quarantineLegacyReports(){
  const key='ss135-reports';
  const encode=bytes=>btoa(Array.from(new Uint8Array(bytes),byte=>String.fromCharCode(byte)).join(''));
  const marker=document.querySelector('meta[name="alpine-report-archive-key"]');
  try{
    const raw=localStorage.getItem(key);
    if(raw===null) return true;
    let existing;
    try{existing=JSON.parse(raw);}catch{}
    if(existing?.format==='AE-LEGACY-SEALED-1'&&typeof existing.wrapped==='string'&&typeof existing.data==='string') return true;
    const publicKey=await crypto.subtle.importKey('jwk',JSON.parse(marker.content),{name:'RSA-OAEP',hash:'SHA-256'},false,['wrapKey']);
    const archiveKey=await crypto.subtle.generateKey({name:'AES-GCM',length:256},true,['encrypt']);
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const [wrapped,data]=await Promise.all([
      crypto.subtle.wrapKey('raw',archiveKey,publicKey,{name:'RSA-OAEP'}),
      crypto.subtle.encrypt({name:'AES-GCM',iv},archiveKey,new TextEncoder().encode(raw))
    ]);
    if(localStorage.getItem(key)!==raw) return false;
    // setItem is atomic. A quota or cryptography failure preserves the original.
    localStorage.setItem(key,JSON.stringify({format:'AE-LEGACY-SEALED-1',wrapped:encode(wrapped),iv:encode(iv),data:encode(data)}));
    return true;
  }catch{
    return false;
  }
}
