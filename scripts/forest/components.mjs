import { NodeIO } from "@gltf-transform/core";
import { KHRONOS_EXTENSIONS } from "@gltf-transform/extensions";
const io=new NodeIO().registerExtensions(KHRONOS_EXTENSIONS);const d=await io.read(process.argv[2]);
for(const p of d.getRoot().listMeshes()[0].listPrimitives()){ if(!p.getMaterial().getName().endsWith('leaves'))continue;
 const idx=p.getIndices().getArray(),n=p.getAttribute('POSITION').getCount();const par=new Int32Array(n).map((_,i)=>i);
 const f=x=>{while(par[x]!==x){par[x]=par[par[x]];x=par[x]}return x};
 for(let i=0;i<idx.length;i+=3){const a=f(idx[i]),b=f(idx[i+1]),c=f(idx[i+2]);par[b]=a;par[c]=a}
 const cnt=new Map();for(let i=0;i<idx.length;i+=3){const r=f(idx[i]);cnt.set(r,(cnt.get(r)||0)+1)}
 const v=[...cnt.values()].sort((a,b)=>a-b);console.log('components',v.length,'tris/comp min',v[0],'median',v[v.length>>1],'max',v.at(-1));}
