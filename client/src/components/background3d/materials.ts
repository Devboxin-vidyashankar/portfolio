import * as THREE from "three";
import type { Surface } from "./layout";

/**
 * Campus materials, each with a daylight and a night look. `uniforms.mix` blends every custom shader, and `paint`
 * blends the standard materials, so a theme switch changes the whole world without rebuilding anything.
 */
export const uniforms = { mix: { value: 0 }, time: { value: 0 } };

type Pair = [string, string];
const pair = ([a, b]: Pair) => [new THREE.Color(a), new THREE.Color(b)] as const;

export const atmosphere = {
  top: pair(["#4f86d8", "#02040f"]),
  horizon: pair(["#f4e3cf", "#241f55"]),
  fog: pair(["#d9dbe0", "#0c1130"]),
  ground: pair(["#cfd5de", "#080b16"]),
};

const HASH = "float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }";

/** Passes object-space position in metres to the fragment shader, so patterns keep their size on any instance. */
function injectLocal(s: { vertexShader: string; uniforms: Record<string, THREE.IUniform> }) {
  s.uniforms.uMix = uniforms.mix; s.uniforms.uTime = uniforms.time;
  s.vertexShader = s.vertexShader
    .replace("#include <common>", "#include <common>\nvarying vec3 vL; varying vec3 vLN; varying float vId; varying float vY;")
    .replace("#include <begin_vertex>", `#include <begin_vertex>
      vec3 sc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      vL=position*sc; vLN=normal; vId=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9898,78.233)))*43758.5453);
      vY=(modelMatrix*instanceMatrix*vec4(position,1.)).y;`);
}
const DECL = `#include <common>\nvarying vec3 vL; varying vec3 vLN; varying float vId; varying float vY; uniform float uMix,uTime; ${HASH}`;

/** Curtain wall: mullions, floor bands, and rooms that light up after dark. Lines fade out before they can shimmer. */
function facade(day: string, night: string, round: boolean) {
  const m = new THREE.MeshStandardMaterial({ metalness: 0.75, roughness: 0.07 });
  m.onBeforeCompile = (s) => {
    injectLocal(s);
    /* World directions along the wall and out of it, to look into the rooms behind the glass. */
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vT; varying vec3 vN; varying vec3 vRay;")
      .replace("#include <project_vertex>", `#include <project_vertex>
        vec3 tl=${round ? "vec3(-position.z,0.,position.x)" : "(abs(normal.x)>.5?vec3(0.,0.,1.):vec3(1.,0.,0.))"};
        mat3 wm=mat3(instanceMatrix);
        vT=normalize(wm*(tl+vec3(1e-5,0.,0.))); vN=normalize(wm*normal);
        vRay=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz-cameraPosition;`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", DECL + `
      varying vec3 vT; varying vec3 vN; varying vec3 vRay;
      /* Interior mapping: a ray traced into a box-shaped room, with its ceiling lights, floor, back wall and someone inside. */
      vec3 room(vec2 at, vec3 dir, float id){
        vec3 size=vec3(4.2,3.4,5.);
        vec3 p=vec3(fract(at.x/size.x)*size.x, fract(at.y/size.y)*size.y, 0.);
        vec3 t3=(step(0.,dir)*size-p)/(dir+sign(dir)*1e-4);
        t3.z=dir.z>0.?t3.z:1e4;
        float t=min(min(t3.x,t3.y),t3.z); vec3 q=p+dir*t;
        float seed=hash(floor(at/size.xy)+id*13.);
        vec3 col;
        if(t==t3.y && dir.y>0.){ col=vec3(.62,.64,.66)+step(abs(fract(q.z/1.6)-.5),.09)*step(abs(q.x-2.1),1.4)*.8; }
        else if(t==t3.y){ col=vec3(.2,.15,.11)*(1.+.2*step(.5,fract(q.x*1.4))); }
        else if(t==t3.z){ col=mix(vec3(.55,.56,.58),vec3(.2,.34,.56),step(.7,seed));
          col*=1.-.55*step(abs(q.x-1.+seed),.55)*step(abs(q.y-1.5),.36); }
        else col=vec3(.34,.36,.4);
        col*=1.-.45*q.z/size.z;
        /* A desk and a figure, half way back. */
        float td=(2.2-p.z)/max(dir.z,1e-3); vec3 h=p+dir*td;
        if(dir.z>0. && td<t && seed>.3){
          float x=h.x-1.-seed*2.2;
          float body=step(length(vec2(x*1.9,h.y-1.05)),.52), head=step(length(vec2(x,h.y-1.62)),.17);
          float top=step(abs(h.y-.82),.06)*step(abs(x),.95), screen=step(abs(x-.6),.3)*step(abs(h.y-1.14),.2);
          col=mix(col,vec3(.05,.06,.09),max(body,head));
          col=mix(col,vec3(.09,.07,.05),top);
          col=mix(col,vec3(.35,.6,1.)*1.4,screen);
        }
        return col*(.7+.5*seed);
      }`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
        float side=step(abs(vLN.y),.5);
        float u=${round ? "atan(vL.z,vL.x)*length(vL.xz)" : "(abs(vLN.x)>.5?vL.z:vL.x)"};
        vec2 cell=vec2(u/2.1,vY/3.4); vec2 f=fract(cell), fw=fwidth(cell);
        float near=1.-smoothstep(.22,.75,max(fw.x,fw.y));
        float line=max(1.-smoothstep(.04,.04+fw.x*1.5,f.x), 1.-smoothstep(.13,.13+fw.y*1.5,f.y));
        float frame=mix(.22,line,near)*side;
        diffuseColor.rgb=mix(diffuseColor.rgb, mix(vec3(.82,.85,.88),vec3(.03,.045,.09),uMix), frame);
        diffuseColor.rgb*=1.+(hash(floor(cell)+vId*9.)-.5)*.16*near*side;
        diffuseColor.rgb=mix(diffuseColor.rgb, mix(vec3(.72,.75,.8),vec3(.025,.032,.06),uMix), 1.-side);
        float matte=max(frame,1.-side); roughnessFactor=mix(roughnessFactor,.5,matte);`)
      .replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>
        metalnessFactor=mix(metalnessFactor,.15,matte);`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        float unit=hash(floor(cell*vec2(.5,1.))+vId*31.);
        float on=step(.5,unit);
        float lit=mix(.14, on, near)*side*(1.-frame);
        vec3 tone=mix(vec3(.62,.74,1.),vec3(1.,.8,.55),step(.7,unit));
        float glassy=side*(1.-frame)*near;
        vec3 ray=normalize(vRay);
        vec3 dir=vec3(dot(ray,vT), ray.y, max(-dot(ray,vN),.02));
        vec3 inside=room(vec2(u,vY), dir, vId);
        /* Glass shows more of the room face-on, and more of the sky at a glance. */
        float through=glassy*(1.-pow(1.-clamp(dir.z,0.,1.),3.))*.9;
        totalEmissiveRadiance+=inside*through*mix(.34, mix(.06,1.25,on), uMix)*mix(vec3(1.),tone,uMix);
        totalEmissiveRadiance+=tone*mix(.14,on,near*.0)*(1.-near)*side*(1.-frame)*uMix*.55;`);
  };
  m.customProgramCacheKey = () => `facade${round}`;
  return { m, colors: pair([day, night]), env: [1.1, 1.5] };
}

/** Server rack: trays with blinking indicators on the front and back. */
function rack() {
  const m = new THREE.MeshStandardMaterial({ metalness: 0.6, roughness: 0.38 });
  m.onBeforeCompile = (s) => {
    injectLocal(s);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", DECL)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        float u=abs(vLN.x)>.5?vL.z:vL.x, side=step(abs(vLN.y),.5);
        vec2 c=vec2(u/.34,vY/.55); vec2 f=fract(c), fw=fwidth(c); float near=1.-smoothstep(.2,.7,max(fw.x,fw.y));
        float tray=smoothstep(.0,.1+fw.y,f.y)*smoothstep(1.,.86-fw.y,f.y);
        diffuseColor.rgb*=mix(1.,.5+.5*tray,near*side);
        float r=hash(floor(c)+vId*17.);
        float led=step(.62,r)*(1.-smoothstep(.16,.3,length((f-.5)*vec2(1.,.8))));
        float blink=step(.25,fract(uTime*(.2+r*.7)+r*7.));
        vec3 tint=r>.93?vec3(.2,1.,.65):vec3(.2,.5,1.);
        totalEmissiveRadiance+=tint*mix(.07,led*blink*2.4,near)*side*mix(.8,1.3,uMix);`);
  };
  m.customProgramCacheKey = () => "rack";
  return { m, colors: pair(["#56637a", "#151b29"]), env: [1, 1.2] };
}

interface Entry { m: THREE.MeshStandardMaterial; colors: readonly [THREE.Color, THREE.Color]; env: number[]; glow?: number[] }
const plain = (day: string, night: string, metalness: number, roughness: number, env: number[], glow?: number[]): Entry =>
  ({ m: new THREE.MeshStandardMaterial({ metalness, roughness }), colors: pair([day, night]), env, glow });

export function createMaterials() {
  const round = { glassTeal: facade("#5793ab", "#13304a", true) };
  const lib: Record<Surface, Entry> = {
    glass: facade("#5483bd", "#101d3d", false),
    glassTeal: facade("#5f9db3", "#122a44", false),
    glassDeep: facade("#38598f", "#0b1430", false),
    white: plain("#eef1f5", "#2c3550", 0.2, 0.42, [0.9, 1.1]),
    metal: plain("#c3ccd8", "#4a566e", 0.9, 0.3, [1.1, 1.5]),
    dark: plain("#7b879b", "#111726", 0.5, 0.5, [0.8, 0.9]),
    paving: plain("#d9dee6", "#10141f", 0.1, 0.7, [0.5, 0.5]),
    rack: rack(),
    glow: plain("#3f86ff", "#4f8dff", 0, 0.4, [0.2, 0.2], [0.75, 2.6]),
    violet: plain("#7a68f0", "#8a6bff", 0, 0.4, [0.2, 0.2], [0.55, 2.3]),
    warm: plain("#fff3dc", "#ffd9a0", 0, 0.4, [0.3, 0.3], [0.25, 2.4]),
    leaf: plain("#ffffff", "#2c4a48", 0, 0.9, [0.45, 0.5]),
    grass: plain("#5d7d45", "#0d2118", 0, 0.95, [0.35, 0.4]),
    wood: plain("#b08a62", "#6e5138", 0, 0.55, [0.6, 0.7], [0.05, 0.6]),
  };
  const roundGlass = round.glassTeal;
  const all: Entry[] = [...Object.values(lib), roundGlass];
  const paint = (mix: number) => {
    for (const e of all) {
      e.m.color.lerpColors(e.colors[0], e.colors[1], mix);
      e.m.envMapIntensity = THREE.MathUtils.lerp(e.env[0], e.env[1], mix);
      if (e.glow) { e.m.emissive.copy(e.m.color); e.m.emissiveIntensity = THREE.MathUtils.lerp(e.glow[0], e.glow[1], mix); }
    }
  };
  return {
    of: (m: Surface, shape: string) => (m === "glassTeal" && shape === "cyl" ? roundGlass.m : lib[m].m),
    paint,
    dispose: () => all.forEach((e) => e.m.dispose()),
  };
}

/** A shader that fogs with the scene. */
export const shader = (p: THREE.ShaderMaterialParameters & { uniforms?: Record<string, THREE.IUniform> }) =>
  new THREE.ShaderMaterial({
    ...p, fog: true,
    uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uMix: uniforms.mix, uTime: uniforms.time, ...p.uniforms },
  });

/** Ground: paving, the boulevard along the route, cross streets and lit kerbs. */
export const groundMaterial = () => shader({
  uniforms: { uDay: { value: atmosphere.ground[0] }, uNight: { value: atmosphere.ground[1] } },
  vertexShader: `varying vec3 vW;
    #include <fog_pars_vertex>
    void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vec4 mvPosition=viewMatrix*w; gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`,
  fragmentShader: `varying vec3 vW; uniform float uMix,uTime; uniform vec3 uDay,uNight; ${HASH}
    #include <fog_pars_fragment>
    float band(float d,float half_){ float a=fwidth(d); return 1.-smoothstep(half_-a,half_+a,abs(d)); }
    void main(){
      vec3 c=mix(uDay,uNight,uMix);
      vec2 g=vW.xz/2.4; vec2 fw=fwidth(g); vec2 f=abs(fract(g)-.5);
      float near=1.-smoothstep(.1,.5,max(fw.x,fw.y));
      float joint=max(smoothstep(.5-fw.x*1.5,.5,f.x),smoothstep(.5-fw.y*1.5,.5,f.y))*near;
      c*=1.+(hash(floor(g))-.5)*.13*near+(hash(floor(vW.xz/19.))-.5)*.08+(hash(floor(vW.xz*7.))-.5)*.06*near; c=mix(c,c*(1.+mix(-.12,.9,uMix)),joint);
      float main_=band(vW.x,7.), side=max(band(abs(vW.x)-78.,5.), band(mod(vW.z+40.,160.)-80.,4.)*step(30.,abs(vW.x)));
      vec3 road=mix(vec3(.56,.6,.67),vec3(.018,.022,.036),uMix);
      c=mix(c,road*(1.+(hash(floor(vW.xz*5.))-.5)*.14),max(main_,side));
      float dash=step(.5,fract(vW.z/7.))*band(vW.x,.16)*near;
      c=mix(c,mix(vec3(.96),vec3(.16,.22,.4),uMix),dash);
      float kerb=band(abs(vW.x)-7.3,.2)+band(abs(abs(vW.x)-78.)-5.3,.2);
      vec3 lit=mix(vec3(.22,.48,.95),vec3(.25,.45,1.),uMix);
      c=mix(c,lit,clamp(kerb,0.,1.)*mix(.55,1.,uMix));
      float run=smoothstep(.82,1.,fract(-vW.z/46.-uTime*.22));
      c+=lit*run*band(abs(vW.x)-7.3,.3)*uMix*1.4;
      c+=vec3(.05,.08,.2)*uMix*exp(-abs(abs(vW.x)-7.3)*.35);
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`,
});

/** Sky dome with a sun or moon, soft cloud in daylight and stars at night. */
export const skyMaterial = () => new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: {
    uMix: uniforms.mix, uTime: uniforms.time,
    uTopA: { value: atmosphere.top[0] }, uTopB: { value: atmosphere.top[1] },
    uHorA: { value: atmosphere.horizon[0] }, uHorB: { value: atmosphere.horizon[1] },
    uFogA: { value: atmosphere.fog[0] }, uFogB: { value: atmosphere.fog[1] },
  },
  vertexShader: "varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=p.xyww; }",
  fragmentShader: `varying vec3 vD; uniform float uMix,uTime; uniform vec3 uTopA,uTopB,uHorA,uHorB,uFogA,uFogB; ${HASH}
    float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
    void main(){
      vec3 d=normalize(vD); float y=clamp(d.y,0.,1.);
      vec3 c=mix(mix(uHorA,uHorB,uMix), mix(uTopA,uTopB,uMix), pow(y,.55));
      c=mix(mix(uFogA,uFogB,uMix),c,smoothstep(0.,.09,d.y));
      vec2 q=d.xz/(d.y+.22)*2.2+vec2(uTime*.006,0.);
      float cl=noise(q)*.6+noise(q*2.7)*.3+noise(q*7.)*.1;
      c=mix(c,vec3(1.),smoothstep(.52,.86,cl)*(1.-uMix)*smoothstep(.03,.25,d.y)*.75);
      float s=max(0.,dot(d,normalize(vec3(-.45,.42,-.78))));
      c+=(1.-uMix)*vec3(1.,.86,.62)*(pow(s,420.)*1.3+pow(s,8.)*.3);
      c+=uMix*vec3(.7,.78,1.)*(smoothstep(.99955,.99975,s)*.9+pow(s,60.)*.16);
      vec3 st=floor(d*260.); float star=step(.9975,hash(st.xy+st.z*7.));
      c+=star*uMix*smoothstep(.12,.4,d.y)*(.4+.4*sin(uTime*1.7+hash(st.xz)*40.))*.8;
      c+=(hash(gl_FragCoord.xy)-.5)/180.;
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
});
