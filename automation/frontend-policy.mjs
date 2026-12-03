const properties=new Set([
  'color','background-color','border-color','border-radius','box-shadow','font-size','font-weight',
  'letter-spacing','line-height','margin','margin-block','margin-inline','padding','padding-block',
  'padding-inline','gap','row-gap','column-gap','text-align','text-decoration','overflow-wrap'
]);

export function classify(files){
  if(files.length!==1 || files[0].filename!=='v135.css' || files[0].status!=='modified' || !files[0].patch) return false;
  const lines=files[0].patch.split('\n').filter(line=>/^[+-]/.test(line)).map(line=>line.slice(1).trim());
  if(!lines.length) return false;
  // Only declaration lines may change. Selectors, at-rules and network loads are never automatic.
  return lines.every(line=>{
    if(!line || /[{}@\\]/.test(line)) return false;
    return line.endsWith(';') && line.slice(0,-1).split(';').every(pair=>{
      const match=pair.trim().match(/^([a-z-]+):\s*([a-z0-9#,.% /-]+)$/i);
      return match && properties.has(match[1]) && !/\b(?:url|image|attr|expression)\b/i.test(match[2]);
    });
  });
}
