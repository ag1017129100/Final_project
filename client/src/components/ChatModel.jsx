// // components/SpinningModel.jsx
// import React, { useRef, Suspense } from "react";
// import { Canvas, useFrame } from "@react-three/fiber";
// import { OrbitControls, useGLTF } from "@react-three/drei";

// // ✅ 1. Load and spin the model
// const Model = () => {
//   const groupRef = useRef();
//   const { scene } = useGLTF("/chatModel.glb");

//   useFrame(() => {
//     if (groupRef.current) {
//       groupRef.current.rotation.y += 0.002; // Slow rotation
//     }
//   });

//   return (
//     <group ref={groupRef}>
//       <primitive object={scene} scale={1.5} />
//     </group>
//   );
// };

// // ✅ 2. Wrap it safely with Suspense
// const ChatModel = () => {
//   return (
//     <div style={{ width: "100%", height: "300px" }}>
//       <Canvas camera={{ position: [0, 2, 5], fov: 45 }}>
//         <ambientLight intensity={0.6} />
//         <directionalLight position={[5, 5, 5]} intensity={1} />
//         <Suspense fallback={null}>
//           <Model />
//         </Suspense>
//         <OrbitControls enableZoom={false} enablePan={false} enableRotate={false} />
//       </Canvas>
//     </div>
//   );
// };

// // ✅ 3. Correct preloading
// useGLTF.preload("/chatModel.glb");

// export default ChatModel;
// import React, { useRef, Suspense } from "react";
// import { Canvas, useFrame } from "@react-three/fiber";
// import { OrbitControls, useGLTF } from "@react-three/drei";
// import { DoubleSide } from "three";

// const Model = () => {
//   const groupRef = useRef();
//   const { scene } = useGLTF("/chatModel.glb");

//   useFrame(() => {
//     if (groupRef.current) {
//       groupRef.current.rotation.y += 0.01;
//     }
//   });

//   return (
//     <group ref={groupRef} scale={3}>
//       {/* Main 3D Model */}
//       <primitive object={scene} />

//       {/* Tilted Neon Ring */}
//       {/* <mesh rotation={[Math.PI / 2.5, 0, 0]}>
//         <ringGeometry args={[1.8, 2, 64]} />
//         <meshStandardMaterial
//           color="cyan"
//           emissive="blue"
//           emissiveIntensity={2}
//           side={DoubleSide}
//         />
//       </mesh> */}
//     </group>
//   );
// };

// const ChatModel = () => {
//   return (
//     <div style={{ width: "100%", height: "50vh", padding: 0, margin: 0 }}>
//       <Canvas camera={{ position: [0, , 6], fov: 45 }}>
//         <ambientLight intensity={0.8} />
//         <directionalLight position={[5, 5, 5]} intensity={1.2} />
//         <Suspense fallback={null}>
//           <Model />
//         </Suspense>
//         <OrbitControls enableZoom={false} enablePan={false} enableRotate={false} />
//       </Canvas>
//     </div>
//   );
// };

// useGLTF.preload("/chatModel.glb");

// export default ChatModel;


// import React, { useRef, Suspense } from "react";
// import { Canvas, useFrame } from "@react-three/fiber";
// import { OrbitControls, useGLTF } from "@react-three/drei";
// import { DoubleSide } from "three";

// // 3D Model component
// const Model = () => {
//   const groupRef = useRef();
//   const { scene } = useGLTF("/chatModel.glb");

//   useFrame(() => {
//     if (groupRef.current) {
//       groupRef.current.rotation.y += 0.005; // smoother rotation
//     }
//   });

//   return (
//     <group ref={groupRef} scale={2.5}>
//       {scene ? <primitive object={scene} /> : null}

//       {/* Glowing Gradient Rings */}
//       {Array.from({ length: 5 }).map((_, index) => (
//         <mesh key={index} rotation={[Math.PI / 2.5, 0, 0]}>
//           <ringGeometry args={[2 + index * 0.3, 2.3 + index * 0.3, 64]} />
//           <meshStandardMaterial
//             color={`hsl(${index * 60}, 100%, 50%)`}
//             emissive={`hsl(${index * 60}, 100%, 30%)`}
//             emissiveIntensity={1.8}
//             side={DoubleSide}
//             toneMapped={false}
//           />
//         </mesh>
//       ))}
//     </group>
//   );
// };

// // Main Canvas Component
// const ChatModel = () => {
//   return (
//     <div style={{ width: "100%", height: "100vh", margin: 0, padding: 0 }}>
//       <Canvas camera={{ position: [0, 0, 6], fov: 45 }}>
//         <ambientLight intensity={0.6} />
//         <directionalLight position={[5, 5, 5]} intensity={1.2} />
//         <Suspense fallback={null}>
//           <Model />
//         </Suspense>
//         <OrbitControls enableZoom={true} enablePan={true} enableRotate={true} />
//       </Canvas>
//     </div>
//   );
// };

// // Preload model
// useGLTF.preload("/chatModel.glb");

// export default ChatModel;

import React, { useRef, Suspense } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import { DoubleSide } from "three";
import {Center} from "@react-three/drei";
/**
 * 3D Model component
 * @returns {JSX.Element} A JSX element containing the 3D model
 */
const Model = () => {
  const modelGroupRef = useRef();
  const { scene } = useGLTF("/chatModel.glb");

  useFrame(() => {
    if (modelGroupRef.current) {
      // Smooth rotation of the model
      modelGroupRef.current.rotation.y += 0.04;
    }
  });

  return (
    <group ref={modelGroupRef} scale={3.0}>
      {/* Main 3D Model */}
      <Center>
        {/* The scene is loaded from the glTF model */}
        {scene && <primitive object={scene} />}
      </Center>

      {/* Glowing Gradient Rings */}
      {/* // TODO: Add glowing gradient rings to the model */}
      {/* {Array.from({ length: 5 }).map((_, index) => (
        <mesh
          key={index}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, index * 0.05, 0]} // Y-axis stacking
        >
          <ringGeometry args={[0.1 + index * 0.05, 0.12 + index * 0.05, 64]} />
          <meshStandardMaterial
            color={`hsl(${index * 60}, 100%, 50%)`}
            emissive={`hsl(${index * 60}, 100%, 30%)`}
            emissiveIntensity={1.8}
            side={DoubleSide}
            toneMapped={false}
          />
        </mesh>
      ))} */}
    </group>
  );
};

/**
 * Main Canvas Component
 * @returns {JSX.Element} A JSX element containing the Canvas component
 */
const ChatModel = () => {
  /**
   * Custom OrbitControls component
   * @returns {JSX.Element} A JSX element containing the OrbitControls component
   */
  const Controls = () => {
    const { camera, gl } = useThree();

    return (
      <OrbitControls
        args={[camera, gl.domElement]}
        enablePan={false}
        enableZoom={true}
        enableRotate={true}
        minDistance={5.8} // Prevent getting too close
        maxDistance={6.2} // Prevent zooming out too far
      />
    );
  };

  return (
    <div
      style={{
        width: "100%",
        height: "400px",
        margin: 0,
        padding: 0,
        overflow: "hidden",
      }}
    >
      <Canvas camera={{ position: [0, 0, 6], fov: 45 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 5, 5]} intensity={1.2} />
        <Suspense fallback={null}>
          <Model scale={3.5} />
        </Suspense>
        <Controls />
      </Canvas>
    </div>
  );
};

// Preload model
useGLTF.preload("/chatModel.glb");

export default ChatModel;
