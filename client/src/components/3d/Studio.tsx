import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ambience } from "./store";
import { clock, ease } from "./runtime";
import type { ThemeState } from "./materials";

/**
 * The room behind every section: a seamless studio backdrop with one large light. The light moves across the wall as the page
 * scrolls and changes temperature with the section. Colours at the edges match the page background, and noise hides banding.
 */
export function Studio({ theme }: { theme: ThemeState }) {
  const travel = useRef(0);
  const m = useMemo(() => new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: { uDark: { value: 0 }, uTint: { value: 0 }, uPage: { value: 0 }, uTime: { value: 0 }, uAspect: { value: 1.6 } },
    vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,1.,1.); }",
    fragmentShader: `varying vec2 vUv; uniform float uDark,uTint,uPage,uTime,uAspect;
      float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void main(){
        vec2 p=vec2((vUv.x-.5)*uAspect,vUv.y-.5);
        vec2 l=vec2(cos(uPage*11.)*.62,.24+sin(uPage*7.)*.14);
        float pool=exp(-dot((p-l)*vec2(.95,1.25),(p-l)*vec2(.95,1.25))*2.1);
        float sweep=smoothstep(-.5,.06,p.y);
        vec3 lightWall=mix(vec3(.945,.947,.945),vec3(.902,.915,.932),sweep);
        vec3 a=mix(lightWall,vec3(.992,.993,.992),pool*.95);
        a=mix(a,a*vec3(.985,.99,1.015),uTint);
        vec3 b=mix(vec3(.022,.028,.042),vec3(.026,.036,.058),sweep);
        vec3 beam=mix(vec3(.075,.1,.165),vec3(.09,.085,.165),uTint);
        b+=beam*pool*.85;
        vec2 r=p-vec2(-l.x*.9,-.42); b+=vec3(.03,.045,.09)*exp(-r.y*r.y*60.)*exp(-r.x*r.x*2.2);
        vec3 c=mix(a,b,uDark);
        c+=(hash(gl_FragCoord.xy+fract(uTime))-.5)/170.;
        gl_FragColor=vec4(c,1.);
      }`,
  }), []);
  const g = useMemo(() => new THREE.PlaneGeometry(2, 2), []);
  useEffect(() => () => { m.dispose(); g.dispose(); }, [m, g]);
  useFrame(({ size }) => {
    const u = m.uniforms;
    travel.current = ease(travel.current, ambience.page, 3);
    u.uDark.value = theme.mix; u.uTint.value = ease(u.uTint.value, ambience.tint, 1.6);
    u.uPage.value = travel.current; u.uTime.value = clock.t % 10; u.uAspect.value = size.width / size.height;
  });
  return <mesh geometry={g} material={m} frustumCulled={false} />;
}
