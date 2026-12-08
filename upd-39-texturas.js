'use strict';
// =====================================================================
//  ATUALIZAÇÃO · 39 — texturas realistas procedurais (sem arquivos de imagem)
//  Cada superfície do mundo (terreno, montanhas, colinas, pedras, ilhas, arena, troncos…) ganha detalhe
//  gerado na GPU a partir da posição no mundo (projeção sem UV, então não estica):
//  · CHÃO: grão de terra/grama no plano e estratos de rocha nas encostas, conforme a inclinação.
//  · ROCHA: camadas sedimentares, fissuras escuras e lascas.
//  · PEDRA LISA: grão fino e manchas suaves.
//  Em todas: variação de cor, rugosidade irregular e relevo (normal perturbada), que some com a
//  distância para não cintilar. Não mexe em personagens, chefes, armas, água, brilhos nem
//  materiais com textura própria. Mantém a paleta de cada material (só modula).
//  Desligar: ?semtextura na URL. Ajustes: TX_CFG.
// =====================================================================
{
const TX_CFG={
 ground:{scale:.32,bump:.9,albedo:.22},
 rock:{scale:.22,bump:1.05,albedo:.28},
 stone:{scale:.22,bump:.3,albedo:.1},
 fadeNear:70,fadeFar:240};
// teste: ?autostart aperta "Adentrar o Firmamento" sozinho assim que o botão libera (para capturas de tela)
if(new URLSearchParams(location.search).has('autostart')){const iv=setInterval(()=>{const b=$('goBtn');if(b&&!b.disabled&&!started){clearInterval(iv);b.click();}},200);}
if(new URLSearchParams(location.search).has('semtextura')){window.U39=false;}
else{
const KIND={ground:0,rock:1,stone:2};
const VERT_HEAD='varying vec3 vU39;\n';
const VERT_BODY=`#include <project_vertex>
#ifdef USE_INSTANCING
 vU39=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
#else
 vU39=(modelMatrix*vec4(transformed,1.)).xyz;
#endif`;
const FRAG_HEAD=`varying vec3 vU39;uniform vec4 u39P;uniform vec2 u39F;
float u39h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float u39n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(u39h(i),u39h(i+vec3(1.,0.,0.)),f.x),mix(u39h(i+vec3(0.,1.,0.)),u39h(i+vec3(1.,1.,0.)),f.x),f.y),
            mix(mix(u39h(i+vec3(0.,0.,1.)),u39h(i+vec3(1.,0.,1.)),f.x),mix(u39h(i+vec3(0.,1.,1.)),u39h(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}
float u39fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*u39n(p);p=p*2.07+vec3(1.7,9.2,3.1);a*=.5;}return s/.875;}
vec3 u39bump(vec3 sp,vec3 sn,vec2 dh){vec3 sx=dFdx(sp),sy=dFdy(sp),r1=cross(sy,sn),r2=cross(sn,sx);float det=dot(sx,r1)*(gl_FrontFacing?1.:-1.);
 vec3 g=sign(det)*(dh.x*r1+dh.y*r2);return normalize(abs(det)*sn-g);}
`;
// detalhe calculado uma vez (logo depois da cor) e reaproveitado na rugosidade e no relevo
const FRAG_COLOR=`#include <color_fragment>
 float u39H=.5,u39Fd=0.;
 {u39Fd=1.-smoothstep(u39F.x,u39F.y,length(vViewPosition));
  if(u39Fd>.001){vec3 gn=normalize(cross(dFdx(vU39),dFdy(vU39)));float slope=1.-abs(gn.y);vec3 p=vU39*u39P.x;int k=int(u39P.w+.5);
   float grain=u39fbm(p*3.1),big=u39n(p*.18),tone=1.;
   if(k==0){// chão: terra/grama no plano, estratos nas encostas
    float rk=smoothstep(.28,.55,slope);float strata=u39fbm(vec3(p.x*.3,p.y*2.4,p.z*.3));
    u39H=mix(grain*.65+big*.35,strata*.7+grain*.3,rk);
    float clump=smoothstep(.45,.75,u39n(p*1.4+7.3));tone=mix(.86+.28*grain,.78+.4*strata,rk)*mix(1.,.9,clump*(1.-rk));
   }else if(k==1){// rocha: camadas, fissuras e lascas
    float strata=u39fbm(vec3(p.x*.35,p.y*2.6+big*2.,p.z*.35));float cr=abs(u39n(p*1.25+3.7)-.5);float crack=smoothstep(.0,.06,cr);
    u39H=strata*.55+grain*.35+crack*.1;tone=(.8+.4*strata)*mix(.55,1.,crack)*(.92+.16*grain);
   }else{// pedra lisa: grão fino
    u39H=grain*.7+big*.3;tone=.9+.2*u39H;}
   diffuseColor.rgb*=mix(1.,mix(1.-u39P.z,1.+u39P.z,clamp((tone-.6)/.8,0.,1.)),u39Fd);}}`;
const FRAG_ROUGH=`#include <roughnessmap_fragment>
 roughnessFactor=clamp(roughnessFactor*mix(1.,.82+.36*u39H,u39Fd),.04,1.);`;
const FRAG_NORMAL=`#include <normal_fragment_maps>
 if(u39Fd>.001){vec2 dh=vec2(dFdx(u39H),dFdy(u39H))*u39P.y*u39Fd;normal=u39bump(-vViewPosition,normal,dh);}`;
function inject(sh,m){const c=m.userData.u39;
 if(sh.vertexShader.indexOf('#include <project_vertex>')<0||sh.fragmentShader.indexOf('#include <color_fragment>')<0||sh.fragmentShader.indexOf('#include <normal_fragment_maps>')<0)return;
 sh.uniforms.u39P={value:new THREE.Vector4(c.scale,c.bump,c.albedo,KIND[c.kind])};sh.uniforms.u39F={value:new THREE.Vector2(TX_CFG.fadeNear,TX_CFG.fadeFar)};
 sh.vertexShader=VERT_HEAD+sh.vertexShader.replace('#include <project_vertex>',VERT_BODY);
 sh.fragmentShader=FRAG_HEAD+sh.fragmentShader.replace('#include <color_fragment>',FRAG_COLOR).replace('#include <roughnessmap_fragment>',FRAG_ROUGH).replace('#include <normal_fragment_maps>',FRAG_NORMAL);}
function texturize(m,kind){if(m.userData.u39)return;const c=Object.assign({kind},TX_CFG[kind]);m.userData.u39=c;
 const o0=m.onBeforeCompile,k0=m.customProgramCacheKey;
 m.onBeforeCompile=function(sh,r){if(o0)o0.call(this,sh,r);inject(sh,this);};
 const key=(o0?String(o0):'')+'|u39'+kind;m.customProgramCacheKey=function(){return (k0?k0.call(this):'')+key;};
 m.extensions=Object.assign({},m.extensions,{derivatives:true});m.needsUpdate=true;}
// o que NÃO recebe textura: jogador, chefes, armas, NPCs com modelo próprio, brilhos e transparências
const skipRoots=()=>{const s=new Set();if(typeof player!=='undefined')s.add(player);
 if(typeof G!=='undefined'&&G.bosses)G.bosses.forEach(B=>B&&B.g&&s.add(B.g));if(typeof OM!=='undefined'&&OM.B&&OM.B.g)s.add(OM.B.g);return s;};
const under=(o,S)=>{for(let q=o;q;q=q.parent)if(S.has(q))return true;return false;};
const lum=c=>c?Math.max(c.r,c.g,c.b):0;
function pick(o,m){if(!(m.isMeshStandardMaterial||m.isMeshPhysicalMaterial))return null;if(m.userData.u39)return null;
 if(m.map||m.emissiveMap||m.transparent||m.alphaTest>0||m.wireframe)return null;if(o.isSkinnedMesh)return null;
 if(lum(m.emissive)*(m.emissiveIntensity||0)>.55)return null;if((m.metalness||0)>.6&&(m.roughness||1)<.35)return null;
 if(typeof terrain!=='undefined'&&o===terrain)return 'ground';
 if(m.flatShading||(typeof rockMat!=='undefined'&&m===rockMat))return 'rock';
 return 'stone';}
let n39=0;
function sweep(){const S=skipRoots(),busy=new Set(),mats=o=>Array.isArray(o.material)?o.material:[o.material];
 // materiais que aparecem em personagens/chefes ficam de fora mesmo se também forem usados no cenário
 S.forEach(r=>r.traverse(o=>{if(o.material)mats(o).forEach(m=>busy.add(m));}));
 scene.traverse(o=>{if(!o.isMesh||!o.material||under(o,S))return;
  for(const m of mats(o)){if(busy.has(m))continue;const k=pick(o,m);if(k){texturize(m,k);n39++;}}});}
// varre o mundo quando tudo carregou e mais duas vezes (as atualizações criam cenário em momentos diferentes)
const run=()=>{try{sweep();}catch(e){console.warn('texturas 39:',e);}};
setTimeout(run,600);setTimeout(run,4000);setTimeout(run,12000);
window.U39={TX_CFG,count:()=>n39,texturize};
}
}
