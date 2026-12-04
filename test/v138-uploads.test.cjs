const {test}=require('node:test');
const assert=require('node:assert/strict');
const {mkdtemp,writeFile,readFile,rm,mkdir,symlink}=require('node:fs/promises');
const {join}=require('node:path');
const {tmpdir}=require('node:os');

test('build copies only bounded raster uploads',async t=>{
  const {copyApprovedImages}=await import('../staging/approved-images.mjs');
  const temp=await mkdtemp(join(tmpdir(),'alpine-images-'));
  t.after(()=>rm(temp,{recursive:true,force:true}));
  const input=join(temp,'input'),out=join(temp,'out');
  await mkdir(input);
  const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l9sAAAAASUVORK5CYII=','base64');
  await writeFile(join(input,'example.png'),png);
  await copyApprovedImages(input,out);
  assert.deepEqual(await readFile(join(out,'example.png')),png);
  await writeFile(join(input,'example.png'),'<svg/>');
  await assert.rejects(copyApprovedImages(input,join(temp,'invalid')),/Invalid approved image/);
  await rm(join(input,'example.png'));
  await symlink(join(out,'example.png'),join(input,'linked.png'));
  await assert.rejects(copyApprovedImages(input,join(temp,'symlink')),/Unsupported upload/);
});
