const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const {test}=require('node:test');

const fixture=`
import assert from 'node:assert/strict';
globalThis.fetch=async (target,options)=>{
  const url=new URL(target);
  if(url.pathname==='/cdn-cgi/access/certs'){
    assert.equal(options.headers,undefined);
    return Response.json({keys:process.env.COLLISION==='keys'?[]:[{kty:'RSA',kid:'fixture',n:'fixture',e:'AQAB'}]});
  }
  assert.equal(options.headers.Authorization,'Bearer fixture-only');
  if(url.pathname.endsWith('/query')){
    assert.equal(options.method,'POST');
    assert.match(JSON.parse(options.body).sql,/^SELECT COUNT/);
    return Response.json({success:true,result:[{success:true,results:[{n:process.env.COLLISION==='schema'?10:11}]}]});
  }
  assert.equal(options.method,'GET');
  let result;
  const account='00000000000000000000000000000001';
  const zone='00000000000000000000000000000002';
  if(url.pathname.endsWith('/zones')){
    if(process.env.COLLISION==='permission') return Response.json({
      success:false,errors:[{code:9109,message:'fixture-only test@example.test'}]
    },{status:403});
    result=[{id:zone,name:'alpine-eye.com',account:{id:account}}];
  }
  else if(url.pathname.endsWith('/d1/database')) result=[{name:'smart-security-v135-staging',uuid:'00000000-0000-4000-8000-000000000003'}];
  else if(url.pathname.endsWith('/workers/domains')) result=process.env.COLLISION==='route'?[{hostname:'security.alpine-eye.com',service:'app',zone_id:zone}]:[];
  else if(url.pathname.endsWith('/dns_records')) result=process.env.COLLISION==='dns'?[{name:'security.alpine-eye.com'}]:[];
  else if(url.pathname.endsWith('/access/organizations')) result={auth_domain:'team.cloudflareaccess.com'};
  else if(url.pathname.endsWith('/access/apps')) result=[];
  else assert.fail('unexpected endpoint');
  return Response.json({success:true,result});
};
`;
for(const [collision,expected] of [
  ['', 'Scoped Cloudflare preflight passed'],
  ['route', 'Target hostname already has another owner'],
  ['dns', 'Existing DNS record requires manual review'],
  ['schema', 'does not have the required V135 schema'],
  ['keys', 'Access signing keys unavailable'],
  ['permission','::error .*zone lookup failed .*HTTP 403, codes 9109']
]){
  test('Cloudflare preflight '+(collision||'is read-only'),()=>{
    const result=spawnSync(process.execPath,['--import','data:text/javascript,'+encodeURIComponent(fixture),'automation/cloudflare.mjs','check'],{
      encoding:'utf8',env:{...process.env,CLOUDFLARE_ACCOUNT_ID:'00000000000000000000000000000001',
        CLOUDFLARE_API_TOKEN:'fixture-only',ACCESS_ISSUER:'https://team.cloudflareaccess.com',
        ACCESS_EMAIL:'test@example.test',COLLISION:collision}
    });
    assert.equal(result.status,collision?1:0);
    assert.match(result.stdout+result.stderr,new RegExp(expected));
    assert.doesNotMatch(result.stdout+result.stderr,/fixture-only|test@example.test/);
  });
}
