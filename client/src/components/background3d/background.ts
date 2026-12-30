import * as THREE from "three";
import { journey } from "./journey";
import { createCampus, type Campus } from "./scene";
import { uniforms } from "./materials";
import { sample } from "./path";
import { progressAt, route } from "./route";

/**
 * Drives the campus from the page: where the camera is on the route, the reading veil drawn over it, and the
 * theme. The shared renderer in World.tsx calls `draw` before the page's own models.
 */
export function createBackground(renderer: THREE.WebGLRenderer, small: boolean) {
  const campus: Campus = createCampus(renderer, small);
  const veil = new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false,
    uniforms: { uColor: { value: new THREE.Color() }, uCalm: { value: 0 }, uSide: { value: 0 }, uHead: { value: 0 } },
    vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }",
    fragmentShader: `varying vec2 vUv; uniform vec3 uColor; uniform float uCalm,uSide,uHead;
      void main(){
        float left=(1.-smoothstep(.2,.68,vUv.x))*uSide;
        float top=smoothstep(.86,1.,vUv.y)*.5;
        float head=smoothstep(.42,.66,vUv.y)*uHead;
        float a=clamp(uCalm+max(max(left,top),head)*(1.-uCalm),0.,1.);
        gl_FragColor=vec4(uColor,a);
        #include <colorspace_fragment>
      }`,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), veil);
  quad.frustumCulled = false;
  const overlay = new THREE.Scene(), flat = new THREE.Camera();
  overlay.add(quad);
  const bg = [new THREE.Color("#eef1f6"), new THREE.Color("#070a17")];
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  let u = -1, bank = 0;

  /** The waypoint of the section in view: with motion turned off, the camera cuts between these. */
  const settle = (to: number) => Math.round(to * (route.length - 1)) / (route.length - 1);

  return {
    lighten: campus.lighten,
    draw(dt: number, t: number, mix: number, still: boolean, width: number, height: number, px: number, py: number) {
      let to = progressAt(journey.keys, journey.scroll);
      if (still) to = settle(to);
      /* Follows the scroll closely; a long jump from the menu glides rather than cuts. */
      u = u < 0 || still ? to : THREE.MathUtils.damp(u, to, 7, dt);
      sample(u, a, b);
      const yaw = Math.atan2(b.x - a.x, a.z - b.z);
      sample(u + 0.012, a, b);
      const turn = Math.atan2(b.x - a.x, a.z - b.z) - yaw;
      bank = still ? 0 : THREE.MathUtils.damp(bank, THREE.MathUtils.clamp(turn * 0.22, -0.035, 0.035), 3, dt);

      campus.theme(mix);
      campus.resolution(renderer.getPixelRatio());
      const calm = campus.frame(u, still ? 0 : t, width, height, bank, still ? 0 : px, still ? 0 : py);
      veil.uniforms.uColor.value.lerpColors(bg[0], bg[1], mix);
      veil.uniforms.uCalm.value = calm * THREE.MathUtils.lerp(0.16, 0.24, mix);
      /* The hero's text sits on the left, over a clearer wash. On phones it is above and below the city. */
      const hero = 1 - THREE.MathUtils.smoothstep(u, 0, 1.6 / (route.length - 1));
      veil.uniforms.uSide.value = width > 1023 ? hero * 0.66 : 0;
      veil.uniforms.uHead.value = width > 1023 ? 0 : hero * 0.74;

      renderer.render(campus.scene, campus.camera);
      renderer.render(overlay, flat);
    },
    dispose() {
      campus.dispose();
      veil.dispose();
      quad.geometry.dispose();
      uniforms.time.value = 0;
    },
  };
}
