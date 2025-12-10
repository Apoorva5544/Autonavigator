"use client";

import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Text } from '@react-three/drei';
import * as THREE from 'three';

interface MazeGrid3DProps {
    grid: number[][];
    visualizationState: any;
}

const Box = ({ position, color, scale = [1, 1, 1] }: any) => {
    const mesh = useRef<THREE.Mesh>(null);

    useFrame(() => {
        if (mesh.current) {
            // Subtle hover animation
            // mesh.current.rotation.y += 0.01;
        }
    });

    return (
        <mesh position={position} ref={mesh} scale={scale}>
            <boxGeometry args={[0.9, 0.9, 0.9]} />
            <meshStandardMaterial color={color} roughness={0.3} metalness={0.8} />
        </mesh>
    );
};

const Floor = ({ rows, cols }: { rows: number, cols: number }) => {
    return (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cols / 2 - 0.5, -0.5, rows / 2 - 0.5]}>
            <planeGeometry args={[cols, rows]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
        </mesh>
    );
};

export default function MazeGrid3D({ grid, visualizationState }: MazeGrid3DProps) {
    const rows = grid.length;
    const cols = grid[0].length;

    const cells = useMemo(() => {
        const items = [];
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const val = grid[r][c];
                const state = visualizationState[`${r},${c}`];

                let color = '#f1f5f9'; // Default floor/empty (Slate 100)
                let y = 0;
                let scale: [number, number, number] = [1, 0.1, 1];

                if (val === 1) {
                    color = '#1e293b'; // Wall (Slate 800)
                    y = 0.5;
                    scale = [1, 1, 1];
                } else if (val === 2) {
                    color = '#10b981'; // Emerald (Start)
                    y = 0.25;
                    scale = [0.8, 0.5, 0.8];
                } else if (val === 3) {
                    color = '#ef4444'; // Red (End)
                    y = 0.25;
                    scale = [0.8, 0.5, 0.8];
                } else if (state === 'path') {
                    color = '#fbbf24'; // Amber (Path)
                    y = 0.15;
                    scale = [1, 0.3, 1];
                } else if (state === 'visit') {
                    color = '#6366f1'; // Indigo (Visited)
                    y = 0.05;
                    scale = [0.9, 0.1, 0.9];
                }

                if (val === 1 || val === 2 || val === 3 || state) {
                    items.push(<Box key={`${r}-${c}`} position={[c, y, r]} color={color} scale={scale} />);
                }
            }
        }
        return items;
    }, [grid, visualizationState]);

    return (
        <div className="w-full h-[600px] rounded-xl overflow-hidden border border-border bg-background shadow-lg">
            <Canvas camera={{ position: [10, 20, 20], fov: 50 }}>
                <ambientLight intensity={0.8} />
                <pointLight position={[10, 10, 10]} intensity={1.5} />
                <spotLight position={[-10, 20, -10]} angle={0.3} intensity={1} />

                {/* <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} /> */}
                <color attach="background" args={['#f8fafc']} />

                <group position={[-cols / 2, 0, -rows / 2]}>
                    <Floor rows={rows} cols={cols} />
                    {cells}
                </group>

                <OrbitControls
                    enablePan={true}
                    enableZoom={true}
                    enableRotate={true}
                    autoRotate={true}
                    autoRotateSpeed={0.5}
                />
            </Canvas>
        </div>
    );
}
