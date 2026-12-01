/* Immutable revision graph; no last-writer-wins. */
(function(root){
  function heads(events){
    const groups = new Map();
    for(const e of events){if(!groups.has(e.recordId))groups.set(e.recordId,[]);groups.get(e.recordId).push(e);}
    return [...groups].map(([id,rows])=>{const superseded=new Set(rows.flatMap(e=>e.parents));return {id,heads:rows.filter(e=>!superseded.has(e.id)).sort((a,b)=>b.at.localeCompare(a.at)||a.id.localeCompare(b.id))};});
  }
  function valid(e){return e&&e.schema===1&&typeof e.id==='string'&&typeof e.recordId==='string'&&Array.isArray(e.parents)&&e.parents.every(p=>typeof p==='string'&&p!==e.id)&&typeof e.at==='string'&&typeof e.name==='string'&&typeof e.note==='string'&&Array.isArray(e.media)&&e.media.every(m=>m&&typeof m.id==='string'&&typeof m.name==='string'&&typeof m.type==='string'&&Number.isFinite(m.size))&&typeof e.deleted==='boolean';}
  function syncDecision({base,hash,empty,heads}){const changed=base?hash!==base.hash:!empty;if(heads.length>1)return 'conflict';if(changed){if(heads.length&&!heads.some(e=>e.id===base?.id))return 'conflict';if(base&&!heads.length)return 'missing';return 'push';}if(heads.length===1&&heads[0].id!==base?.id)return 'pull';if(base&&!heads.length)return 'missing';return 'idle';}
  const api={heads,valid,syncDecision}; if(typeof module!=='undefined')module.exports=api;else root.CloudCore=api;
})(globalThis);
