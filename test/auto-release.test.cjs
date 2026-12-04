const assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process');
const {mkdtempSync,mkdirSync,writeFileSync,rmSync}=require('node:fs');
const {tmpdir}=require('node:os');
const {join,resolve}=require('node:path');
const {test}=require('node:test');

const script=resolve('automation/auto-release.mjs');
const baseline='a'.repeat(40);
const fixture=`
import assert from 'node:assert/strict';
const old='00000000-0000-4000-8000-000000000001';
const next='00000000-0000-4000-8000-000000000002';
let active=old;
let rejected=false;
globalThis.fetch=async (url,options)=>{
  url=new URL(url);
  if(url.hostname==='security.alpine-eye.com'){
    assert.equal(options.headers,undefined);
    if(active===next && process.env.FAIL_INGRESS==='1' && !rejected){
      rejected=true;
      return new Response(null,{status:200});
    }
    return new Response(null,{status:302,headers:{Location:'https://team.cloudflareaccess.com/login'}});
  }
  assert.equal(url.hostname,'api.cloudflare.com');
  assert.ok(['scripts','workers'].some(kind=>url.pathname.includes('/workers/'+kind+'/alpine-eye-security-v135/')));
  let result;
  if(url.pathname.endsWith('/versions')) result=[{id:next,annotations:{'workers/tag':'alpine-auto-'+'a'.repeat(40)+'-100-1'}}];
  else if(url.pathname.endsWith('/versions/'+old)) result={annotations:{'workers/tag':'unrelated-release'}};
  else if(url.pathname.endsWith('/deployments') && options.method==='GET') result={deployments:[{versions:[{version_id:active,percentage:100}]}]};
  else if(url.pathname.endsWith('/deployments') && options.method==='POST'){
    const version=JSON.parse(options.body).versions[0];
    assert.equal(version.percentage,100);
    assert.equal(version.version_id,active===old?next:old);
    active=version.version_id;
    result={};
  } else assert.fail('unexpected operation');
  return Response.json({success:true,result});
};
`;

for(const [title,changed,fail,mode,code,expected] of [
  ['security files require review','staging/worker.mjs',false,'check',1,/protected review/],
  ['presentation stylesheet passes classification','v135.css',false,'check',0,/^$/],
  ['a passing Access check confirms the active version','v135.css',false,'publish',0,/release active/],
  ['a different Worker baseline stops before upload','v135.css',false,'publish',1,/another release baseline/],
  ['a failed Access check restores the previous version','v135.css',true,'publish',1,/was rolled back/]
]){
  test(title,t=>{
    const cwd=mkdtempSync(join(tmpdir(),'alpine-auto-'));
    t.after(()=>rmSync(cwd,{recursive:true,force:true}));
    mkdirSync(join(cwd,'staging'));
    writeFileSync(join(cwd,'staging','wrangler.security.toml'),'service = "smart-security-intelligence-staging"\n');
    writeFileSync(join(cwd,'git'),'#!/bin/sh\ncase "$1" in diff) printf "%s\\000" "$CHANGED";; merge-base) exit 0;; *) exit 1;; esac\n',{mode:0o700});
    writeFileSync(join(cwd,'npx'),'#!/bin/sh\ntest "$3 $4" = "versions upload"\n',{mode:0o700});
    const result=spawnSync(process.execPath,['--import','data:text/javascript,'+encodeURIComponent(fixture),script,mode],{
      cwd,encoding:'utf8',env:{...process.env,PATH:cwd+':'+process.env.PATH,CHANGED:changed,FAIL_INGRESS:fail?'1':'0',
        ALPINE_AUTO_BASELINE:baseline,
        ALPINE_AUTO_BASELINE_VERSION:title.includes('different Worker')?'00000000-0000-4000-8000-000000000003':'00000000-0000-4000-8000-000000000001',
        CLOUDFLARE_ACCOUNT_ID:'a'.repeat(32),CLOUDFLARE_API_TOKEN:'fixture-only',
        ACCESS_ISSUER:'https://team.cloudflareaccess.com',GITHUB_RUN_ID:'100',GITHUB_RUN_ATTEMPT:'1'}
    });
    assert.equal(result.status,code,result.stderr);
    assert.match(result.stdout+result.stderr,expected);
    assert.doesNotMatch(result.stdout+result.stderr,/fixture-only/);
  });
}
