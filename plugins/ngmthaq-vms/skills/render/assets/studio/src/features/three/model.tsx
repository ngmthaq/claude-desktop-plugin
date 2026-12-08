// A .glb/.gltf model under public/, fitted to a 3-unit box; its animation clip follows the frame.
import { useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";

/** Load a glTF once per render, blocking the frame until it's loaded AND drawn. */
const useGltf = (src: string) => {
  const [gltf, setGltf] = useState<GLTF | null>(null);
  const [handle] = useState(() => delayRender(`Loading 3D model ${src}`));
  useEffect(() => {
    const url = /^https?:/.test(src) ? src : staticFile(src.replace(/^\/+/, ""));
    new GLTFLoader().load(
      url,
      (g) => setGltf(g),
      undefined,
      (err) => cancelRender(new Error(`Could not load 3D model ${src}: ${String((err as Error)?.message ?? err)}`)),
    );
  }, [src]);
  return { gltf, handle };
};

export const Model: React.FC<{ src: string; clip?: string; frame: number; fps: number; rotateY?: number }> = ({ src, clip, frame, fps, rotateY = 0 }) => {
  const { gltf, handle } = useGltf(src);
  const advance = useThree((s) => s.advance);
  const fitted = useMemo(() => {
    if (!gltf) return null;
    const obj = gltf.scene;
    // skinned meshes are culled by their bind-pose bounds — keep everything drawn
    obj.traverse((o) => {
      o.frustumCulled = false;
    });
    obj.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(obj);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const s = 3 / Math.max(size.x, size.y, size.z, 1e-6);
    const mixer = gltf.animations.length ? new THREE.AnimationMixer(obj) : null;
    const anim = mixer ? gltf.animations.find((a) => a.name === clip) ?? gltf.animations[0] : null;
    if (mixer && anim) mixer.clipAction(anim).play();
    return { obj, s, center, mixer };
  }, [gltf, clip]);
  // The canvas only redraws on frame changes; once the model is in the scene, draw it and let the frame be captured.
  useLayoutEffect(() => {
    if (!fitted) return;
    advance(performance.now());
    continueRender(handle);
  }, [fitted, advance, handle]);
  if (!fitted) return null;
  fitted.mixer?.setTime(frame / fps); // deterministic: animation time comes from the frame
  return (
    <group rotation={[0, (rotateY * Math.PI) / 180, 0]} scale={fitted.s}>
      <primitive object={fitted.obj} position={[-fitted.center.x, -fitted.center.y, -fitted.center.z]} />
    </group>
  );
};

