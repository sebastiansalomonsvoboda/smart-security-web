const {test}=require('node:test');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {mkdtemp,readFile,rm,writeFile}=require('node:fs/promises');
const {tmpdir}=require('node:os');
const {join}=require('node:path');
const {pathToFileURL}=require('node:url');

test('the four draft languages are self-contained and disabled for publication',async()=>{
  const {renderPrivacy,privacyResponse}=await import('../legal/privacy.mjs');
  for(const language of ['de','en','fr','it']){
    const html=renderPrivacy(language);
    assert.match(html,new RegExp('<html lang="'+language+'">'));
    assert.equal((html.match(/<section(?:>| id="kontakt">)/g)||[]).length,8);
    assert.match(html,/<section id="kontakt">/);
    assert.equal((html.match(/aria-current="page"/g)||[]).length,1);
    assert.doesNotMatch(html,/<script|<iframe|<img|<link|\bhttps?:/i);
  }
  assert.equal(privacyResponse(new Request('https://security.alpine-eye.com/datenschutz'),{ALPINE_PRIVACY_PUBLIC:'true'}),null);
  assert.throws(()=>execFileSync(process.execPath,['staging/build.mjs','--domain','--enable-privacy'],{stdio:'pipe'}),/not been approved/);
});

test('approval fixture allows only exact production privacy GET and HEAD',async t=>{
  const directory=await mkdtemp(join(tmpdir(),'privacy-route-'));
  t.after(()=>rm(directory,{recursive:true,force:true}));
  const copy=await readFile(new URL('../legal/privacy-copy.mjs',pathToFileURL(__filename)),'utf8');
  const handler=await readFile(new URL('../legal/privacy.mjs',pathToFileURL(__filename)),'utf8');
  await writeFile(join(directory,'privacy-copy.mjs'),copy.replace('privacyPublicationReady = false','privacyPublicationReady = true'));
  const file=join(directory,'privacy.mjs');
  await writeFile(file,handler);
  const {privacyResponse}=await import(pathToFileURL(file).href);
  const url='https://security.alpine-eye.com/datenschutz';
  const env={ALPINE_PRIVACY_PUBLIC:'true'};
  const response=privacyResponse(new Request(url+'?lang=fr'),env);
  assert.equal(response.status,200);
  assert.match(response.headers.get('Content-Security-Policy'),/default-src 'none'/);
  assert.equal(response.headers.get('Set-Cookie'),null);
  assert.match(await response.text(),/<html lang="fr">/);
  assert.equal(await privacyResponse(new Request(url,{method:'HEAD'}),env).text(),'');
  assert.equal(privacyResponse(new Request(url,{method:'POST'}),env).status,405);
  for(const denied of [url+'/',url+'/api',url+'.html','https://v138-test.alpine-eye.com/datenschutz','https://security.alpine-eye.com/api/v135/staging/health']){
    assert.equal(privacyResponse(new Request(denied),env),null);
  }
  assert.equal(privacyResponse(new Request(url),{}),null);
});
