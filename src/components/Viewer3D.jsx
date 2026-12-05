import React, { useRef, useEffect } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export default function Viewer3D({ image, type = "texture" }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const getSize = () => ({ w: mount.clientWidth || 400, h: mount.clientHeight || 400 });
    let { w, h } = getSize();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0e1a);

    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 1000);
    camera.position.set(4.5, 4, 6);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.4;
    controls.minDistance = 3;
    controls.maxDistance = 20;

    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const dir = new THREE.DirectionalLight(0xffffff, 0.7);
    dir.position.set(5, 8, 5);
    scene.add(dir);

    const buildStructure = (mat) => {
      const group = new THREE.Group();
      if (type === "texture") {
        group.add(new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 2.2), mat));
      } else {
        const positions = [
          [0, 0, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1],
          [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1],
          [0, 1, 0], [1, 1, 0], [-1, 1, 0], [0, 1, 1], [0, 1, -1],
          [0, 2, 0]
        ];
        const geo = new THREE.BoxGeometry(1, 1, 1);
        positions.forEach(([x, y, z]) => {
          const m = new THREE.Mesh(geo, mat);
          m.position.set(x, y, z);
          group.add(m);
        });
        group.position.y = -0.6;
      }
      return group;
    };

    let structure = null;
    const addStructure = (mat) => {
      structure = buildStructure(mat);
      scene.add(structure);
    };

    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    if (image) {
      loader.load(
        image,
        (texture) => {
          texture.colorSpace = THREE.SRGBColorSpace;
          addStructure(new THREE.MeshStandardMaterial({ map: texture }));
        },
        undefined,
        () => addStructure(new THREE.MeshStandardMaterial({ color: 0x22c55e }))
      );
    } else {
      addStructure(new THREE.MeshStandardMaterial({ color: 0x22c55e }));
    }

    let raf;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      const s = getSize();
      camera.aspect = s.w / s.h;
      camera.updateProjectionMatrix();
      renderer.setSize(s.w, s.h);
    };
    window.addEventListener("resize", onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(mount);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      ro.disconnect();
      controls.dispose();
      if (structure) {
        scene.remove(structure);
        structure.traverse((o) => {
          if (o.geometry) o.geometry.dispose();
          if (o.material) o.material.dispose();
        });
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, [image, type]);

  return <div ref={mountRef} className="w-full h-[55vh] min-h-[320px] rounded-lg overflow-hidden bg-[#0a0e1a]" />;
}
