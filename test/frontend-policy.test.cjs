const assert=require('node:assert/strict');
const {test}=require('node:test');
function css(patch){return {filename:'v135.css',status:'modified',patch};}

test('independent gate accepts presentation declarations only',async()=>{
  const {classify}=await import('../automation/frontend-policy.mjs');
  const valid=css('@@ -1,2 +1,2 @@\n-  font-size:17px;\n+  font-size:18px;');
  assert.equal(classify([valid]),true);
  for(const file of [
    {...valid,filename:'.github/workflows/alpine-eye-auto.yml'},
    {...valid,filename:'occupancy/ui.mjs'},
    {...valid,status:'renamed'},
    {...valid,patch:undefined},
    css('+@import url(https://example.test);'),
    css('+color:red; background-image:url(example);'),
    css('+display:none;'),
    css('+content:"Login";'),
    css('+background-color:u\\72l(example);'),
    css('+.login {')
  ]) assert.equal(classify([file]),false);
  assert.equal(classify([valid,{filename:'staging/worker.mjs'}]),false);
});
