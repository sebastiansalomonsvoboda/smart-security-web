import {resolve4,resolve6,resolveNs} from 'node:dns/promises';
import {connect} from 'node:tls';

const host='security.alpine-eye.com';
const apex='alpine-eye.com';
const notice=(label,value)=>console.log('::notice title='+label+'::'+value);
const dns=await Promise.allSettled([resolve4(host),resolve6(host),resolveNs(apex)]);
for (const [index,label] of ['DNS A','DNS AAAA','DNS delegation'].entries()) {
  const answer=dns[index];
  notice(label,answer.status==='fulfilled' ? answer.value.join(', ') : 'Unavailable ('+(answer.reason?.code ?? 'error')+').');
}

await new Promise(resolve=>{
  const socket=connect({host,port:443,servername:host,rejectUnauthorized:true},()=>{
    const cert=socket.getPeerCertificate();
    notice('HTTPS certificate', 'Validated '+socket.getProtocol()+'; certificate expires '+cert.valid_to+'.');
    socket.end();
    resolve();
  });
  socket.setTimeout(8000,()=>socket.destroy(new Error('timeout')));
  socket.on('error',error=>{
    notice('HTTPS certificate','Not verified ('+(error.code ?? 'timeout')+').');
    resolve();
  });
});

const checks=await Promise.allSettled(['/','/sw.js','/v135.webmanifest','/api/v135/staging/health'].map(async path=>{
  const response=await fetch('https://'+host+path,{redirect:'manual',signal:AbortSignal.timeout(8000)});
  const location=response.headers.get('location');
  const target=location ? new URL(location,'https://'+host) : null;
  const access=target?.protocol==='https:' && /^[a-z0-9-]+\.cloudflareaccess\.com$/.test(target.hostname);
  await response.body?.cancel();
  notice('Anonymous '+path,'HTTP '+response.status+(access?' redirect to a Cloudflare Access team host':target?' other redirect':''));
  return response.status>=300 && response.status<400 && access;
}));
const redirects=checks.filter(result=>result.status==='fulfilled' && result.value).length;
notice('Anonymous Access result',redirects+' of '+checks.length+' paths redirected to a Cloudflare Access team host.');

const results=await Promise.allSettled([
  fetch('https://rdap.verisign.com/com/v1/domain/'+apex,{redirect:'error',signal:AbortSignal.timeout(8000)}).then(r=>r.ok?r.json():null),
  fetch('https://archive.org/wayback/available?url='+apex+'&timestamp=20261101',{redirect:'error',signal:AbortSignal.timeout(8000)}).then(r=>r.ok?r.json():null)
]);
const registered=results[0].value?.events?.find(event=>event.eventAction==='registration')?.eventDate;
notice('Registry registration',typeof registered==='string' && !Number.isNaN(Date.parse(registered))?
  new Date(registered).toISOString():'No registration date verified.');
const snapshot=results[1].value?.archived_snapshots?.closest;
notice('Historical archive',snapshot?.available && /^\d{14}$/.test(snapshot.timestamp)?
  'Archive reports a snapshot timestamp '+snapshot.timestamp+'. Historical ownership remains unverified.':
  'No historical snapshot verified by the availability query.');
