// The "finish" of the full-frame 3D styles: studio reflections, soft shadows, a gradient sky, and a
// post-processing chain (ambient occlusion → bloom → vignette + grain → tone mapping), rendered at
// full resolution with 4× MSAA. Deterministic: the grain seed is the frame number.
import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { useCurrentFrame } from "remotion";

export type LookOpts = {
  /** strength of the studio reflections (0 = none, default 0.6) */
  env?: number;
  /** tone-mapping exposure (default 1) */
  exposure?: number;
  /** glow on bright parts: strength (0 = off), radius, threshold (luminance that starts to glow) */
  bloom?: { strength: number; radius?: number; threshold?: number };
  /** screen-space ambient occlusion: soft contact darkening in corners and under objects */
  ao?: boolean;
  /** soft shadows from the key light (default true) */
  shadows?: boolean;
  /** half-size of the area the key light's shadows cover (default 8 world units) */
  shadowBox?: number;
  /** vignette amount (default 0.9) and film grain (default 0.025) */
  vignette?: number;
  grain?: number;
  /** gradient sky top → bottom (default: theme bg2 → bg) */
  sky?: [string, string];
};

const Sanitize = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv;
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      bool bad = !(c.r == c.r && c.g == c.g && c.b == c.b) || max(c.r, max(c.g, c.b)) > 1e4;
      gl_FragColor = bad ? vec4(0.0, 0.0, 0.0, 1.0) : vec4(min(c.rgb, vec3(16.0)), c.a);
    }`,
};

const VignetteGrain = {
  uniforms: { tDiffuse: { value: null }, amount: { value: 0.9 }, grain: { value: 0.025 }, seed: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float amount; uniform float grain; uniform float seed; varying vec2 vUv;
    float rand(vec2 co){ return fract(sin(dot(co, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      vec2 d = vUv - 0.5;
      c.rgb *= clamp(1.0 - dot(d, d) * amount, 0.0, 1.0);
      c.rgb += (rand(vUv * 1024.0) - 0.5) * grain;
      gl_FragColor = c;
    }`,
};

const skyTexture = (top: string, bottom: string) => {
  const c = document.createElement("canvas");
  c.width = 2;
  c.height = 512;
  const g = c.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, top);
  grad.addColorStop(1, bottom);
  g.fillStyle = grad;
  g.fillRect(0, 0, 2, 512);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

export const Look: React.FC<{ opts?: LookOpts; sky: [string, string]; fog?: [string, number, number] }> = ({ opts = {}, sky, fog }) => {
  const { gl, scene, camera, size } = useThree();
  const frame = useCurrentFrame();
  const W = Math.round(size.width * gl.getPixelRatio());
  const H = Math.round(size.height * gl.getPixelRatio());

  useLayoutEffect(() => {
    gl.toneMapping = THREE.NeutralToneMapping;
    gl.toneMappingExposure = opts.exposure ?? 1;
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = opts.env ?? 0.6;
    const bg = skyTexture(...(opts.sky ?? sky));
    scene.background = bg;
    if (fog) scene.fog = new THREE.Fog(fog[0], fog[1], fog[2]);
    return () => {
      env.dispose();
      bg.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, opts.env, opts.exposure, opts.sky?.join(), sky.join(), fog?.join()]);

  const composer = useMemo(() => {
    const target = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
    const c = new EffectComposer(gl, target);
    c.setPixelRatio(1);
    c.setSize(W, H);
    c.addPass(new RenderPass(scene, camera));
    if (opts.ao) {
      const ao = new GTAOPass(scene, camera, W, H);
      ao.blendIntensity = 0.9;
      c.addPass(ao);
    }
    // a single NaN / Inf pixel (a degenerate normal, a specular spike past half-float range) would be
    // smeared over the whole frame by bloom: replace it and cap extreme values first
    c.addPass(new ShaderPass(Sanitize));
    if (opts.bloom && opts.bloom.strength > 0) c.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), opts.bloom.strength, opts.bloom.radius ?? 0.5, opts.bloom.threshold ?? 0.85));
    const vg = new ShaderPass(VignetteGrain);
    vg.uniforms.amount.value = opts.vignette ?? 0.9;
    vg.uniforms.grain.value = opts.grain ?? 0.025;
    c.addPass(vg);
    c.addPass(new OutputPass());
    return { c, vg };
  }, [gl, scene, camera, W, H, opts.ao, opts.bloom?.strength, opts.bloom?.radius, opts.bloom?.threshold, opts.vignette, opts.grain]);

  // every mesh casts and receives soft shadows unless it opts out (userData.noShadow)
  useFrame(() => {
    if (opts.shadows !== false)
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh && !m.userData.noShadow) {
          m.castShadow = true;
          m.receiveShadow = true;
        }
      });
    composer.vg.uniforms.seed.value = frame % 97;
    composer.c.render();
  }, 1);

  return null;
};

/** Key light that casts soft shadows over a box of ±size around the origin. */
export const KeyLight: React.FC<{ position: [number, number, number]; intensity: number; color?: string; size?: number; target?: [number, number, number] }> = ({ position, intensity, color = "#ffffff", size = 8, target = [0, 0, 0] }) => {
  const light = useMemo(() => {
    const l = new THREE.DirectionalLight(color, intensity);
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    l.shadow.bias = -0.0004;
    l.shadow.normalBias = 0.02;
    l.shadow.radius = 6;
    return l;
  }, [color, intensity]);
  const cam = light.shadow.camera as THREE.OrthographicCamera;
  if (cam.right !== size) {
    cam.left = -size;
    cam.right = size;
    cam.top = size;
    cam.bottom = -size;
    cam.near = 0.5;
    cam.far = size * 6;
    cam.updateProjectionMatrix();
  }
  // keep the light outside the shadow box, however big the area is
  const dir = new THREE.Vector3(...position).sub(new THREE.Vector3(...target));
  dir.setLength(Math.max(dir.length(), size * 1.6));
  light.position.set(target[0] + dir.x, target[1] + dir.y, target[2] + dir.z);
  light.target.position.set(...target);
  light.target.updateMatrixWorld();
  return (
    <>
      <primitive object={light} />
      <primitive object={light.target} />
    </>
  );
};
