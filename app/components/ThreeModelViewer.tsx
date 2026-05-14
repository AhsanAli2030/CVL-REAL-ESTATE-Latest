"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

interface ThreeModelViewerProps {
  url: string;
}

export default function ThreeModelViewer({ url }: ThreeModelViewerProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const currentMount = mountRef.current;
    if (!currentMount) return;
    const observer = new IntersectionObserver(
      (entries) => {
        // Toggle shouldLoad based on visibility to free RAM when scrolled out of view
        if (entries[0].isIntersecting) {
          setShouldLoad(true);
        } else {
          setShouldLoad(false);
          setProgress(0); // reset progress
        }
      },
      { threshold: 0.01 }, // Unmount immediately when completely out of view
    );
    observer.observe(currentMount);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const currentMount = mountRef.current;
    if (!currentMount || !shouldLoad) return;

    const width = currentMount.clientWidth;
    const height = currentMount.clientHeight;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 2, 8);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    currentMount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
    directionalLight.position.set(5, 10, 5);
    scene.add(directionalLight);

    let isCancelled = false;

    const loader = new GLTFLoader();

    // Setup Meshopt decoder
    loader.setMeshoptDecoder(MeshoptDecoder);

    // Setup DRACOLoader for compressed models
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(
      "https://www.gstatic.com/draco/versioned/decoders/1.5.6/",
    );
    loader.setDRACOLoader(dracoLoader);

    loader.load(
      url,
      (gltf) => {
        if (isCancelled) return;
        const model = gltf.scene;

        // Compute bounding box
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());

        const maxDim = Math.max(size.x, size.y, size.z);
        if (maxDim > 0) {
          const scale = 5 / maxDim;
          model.scale.setScalar(scale);
          model.position.sub(center.multiplyScalar(scale));
        }

        scene.add(model);
        setProgress(100); // Ensure loading text goes away when fully loaded
      },
      (xhr) => {
        if (isCancelled) return;
        if (xhr.total > 0) {
          setProgress(Math.round((xhr.loaded / xhr.total) * 100));
        }
      },
      (err) => {
        if (isCancelled) return;
        console.error(`Error loading model from ${url}:`, err);
        const errorMessage =
          err instanceof Error ? err.message : "Failed to load model";
        setError(errorMessage);
      },
    );

    const handleResize = () => {
      if (!currentMount) return;
      camera.aspect = currentMount.clientWidth / currentMount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    };
    window.addEventListener("resize", handleResize);

    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // Clean up function
    return () => {
      isCancelled = true;
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
      controls.dispose();

      // Explicitly dispose all geometries, materials, and textures to prevent VRAM memory leaks
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (!mesh || !mesh.isMesh) return;

        if (mesh.geometry) {
          mesh.geometry.dispose();
        }

        if (mesh.material) {
          const materials = Array.isArray(mesh.material)
            ? mesh.material
            : [mesh.material];
          materials.forEach((material) => {
            material.dispose();
            // Dispose textures attached to the material
            for (const key in material) {
              const value = material[key as keyof typeof material];
              if (value && typeof value === "object" && "minFilter" in value) {
                (value as THREE.Texture).dispose();
              }
            }
          });
        }
      });

      renderer.dispose();
      dracoLoader.dispose();

      if (currentMount && currentMount.contains(renderer.domElement)) {
        currentMount.removeChild(renderer.domElement);
      }
    };
  }, [url, shouldLoad]);

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      {shouldLoad && progress < 100 && !error && (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            color: "white",
          }}
        >
          Loading 3D Model: {progress}%
        </div>
      )}
      {!shouldLoad && !error && (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            color: "white",
          }}
        >
          Ready to Load
        </div>
      )}
      {error && (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            color: "red",
          }}
        >
          {error}
        </div>
      )}
      <div
        ref={mountRef}
        style={{ width: "100%", height: "100%", cursor: "grab" }}
      />
    </div>
  );
}
