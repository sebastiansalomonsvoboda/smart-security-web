import {createSign} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {classify} from './frontend-policy.mjs';

const target='sebastiansalomonsvoboda/smart-security-web';
const branch='v135-auto-release';
const event=JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH,'utf8'));
const runner=process.env.GITHUB_REF==='refs/heads/v135-review-runner';
const dispatched=runner && process.env.GITHUB_EVENT_NAME==='workflow_dispatch';
const recovery=runner && (dispatched || process.env.GITHUB_EVENT_NAME==='push');
const pr=dispatched ? {
  number: /^[1-9][0-9]*$/.test(event.inputs?.pr_number??'') ? Number(event.inputs.pr_number) : null,
  base:{ref:branch},
  head:{sha:event.inputs?.head_sha}
} : recovery ? JSON.parse(readFileSync(new URL('./review-request.json',import.meta.url),'utf8')) : event.pull_request;
const appId=process.env.REVIEW_APP_ID;
const privateKey=process.env.REVIEW_APP_PRIVATE_KEY;
// Only the protected dispatch job may request merge permissions. Push recovery remains read-only.
const mergeEnabled=dispatched && process.env.ENABLE_AUTO_MERGE==='true';
const b64=value=>Buffer.from(JSON.stringify(value)).toString('base64url');
async function request(token,path,method='GET',body){
  const response=await fetch('https://api.github.com'+path,{
    method,redirect:'error',signal:AbortSignal.timeout(15000),
    headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','Content-Type':'application/json',
      'X-GitHub-Api-Version':'2022-11-28'},
    ...(body===undefined?{}:{body:JSON.stringify(body)})
  });
  const data=await response.json().catch(()=>null);
  if(!response.ok || !data) throw Error('GitHub operation failed (HTTP '+response.status+').');
  return data;
}

async function main(){
  if(process.env.GITHUB_REPOSITORY!==target || (!recovery && process.env.GITHUB_EVENT_NAME!=='pull_request_target') ||
     pr?.base?.ref!==branch || !Number.isSafeInteger(pr?.number) || !/^[a-f0-9]{40}$/.test(pr?.head?.sha??'')) {
    throw Error('Unexpected review target.');
  }
  if(!/^\d+$/.test(appId??'') || !privateKey) throw Error('Independent GitHub App credentials are missing.');
  const now=Math.floor(Date.now()/1000);
  const unsigned=b64({alg:'RS256',typ:'JWT'})+'.'+b64({iat:now-30,exp:now+300,iss:appId});
  const jwt=unsigned+'.'+createSign('RSA-SHA256').update(unsigned).sign(privateKey,'base64url');
  const repo='/repos/'+target;
  const installation=await request(jwt,repo+'/installation');
  if(!Number.isSafeInteger(installation.id)) throw Error('GitHub App installation missing.');
  const {token}=await request(jwt,'/app/installations/'+installation.id+'/access_tokens','POST',{
    repositories:['smart-security-web'],permissions:{checks:'write',contents:mergeEnabled?'write':'read',pull_requests:mergeEnabled?'write':'read'}
  });
  const path=repo+'/pulls/'+pr.number;
  const current=await request(token,path);
  if (current.state!=='open' || current.head.sha!==pr.head.sha || current.base.ref!==branch) return;
  const files=current.changed_files===1 ? await request(token,path+'/files?per_page=2') : [];
  const accepted=classify(files);
  const updated=await request(token,path);
  if(updated.state!=='open' || updated.head.sha!==pr.head.sha || updated.base.ref!==branch ||
     updated.base.sha!==current.base.sha) return;
  await request(token,repo+'/check-runs','POST',{
    name:'ALPINE EYE independent frontend gate',head_sha:pr.head.sha,status:'completed',
    conclusion:accepted?'success':'failure',
    output:{title:accepted?'Presentation-only change':'Protected review required',
      summary:accepted?'Only permitted stylesheet declaration values changed.':'This change is outside the independent automatic release policy.'}
  });
  if(!mergeEnabled || !accepted || updated.draft || updated.auto_merge) return;
  // The App has no ruleset bypass. GitHub still requires this check and the regression suite.
  const result=await request(token,'/graphql','POST',{
    query:'mutation($id:ID!){ enablePullRequestAutoMerge(input:{pullRequestId:$id,mergeMethod:SQUASH}){pullRequest{id}} }',
    variables:{id:updated.node_id}
  });
  if(result.errors?.length){
    const verify=await request(token,path);
    if(verify.head.sha!==pr.head.sha || verify.base.ref!==branch || verify.base.sha!==updated.base.sha || verify.state!=='open' || verify.draft) return;
    // GitHub rejects enabling auto-merge when the PR is already mergeable.
    if(verify.mergeable!==true || verify.mergeable_state!=='clean') throw Error('Auto-merge is unavailable.');
    await request(token,path+'/merge','PUT',{sha:pr.head.sha,merge_method:'squash'});
  }
}
main().catch(()=>{console.error('Independent frontend review stopped. Check App installation and branch rules.');process.exitCode=1;});
