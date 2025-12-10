"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import MazeGrid from '@/components/MazeGrid';
import api from '@/services/api';
import { Play, Save, LogOut, LayoutDashboard, ChevronRight, Zap, Globe, Box } from 'lucide-react';
import { motion } from 'framer-motion';

const ROWS = 20;
const COLS = 40;

export default function Home() {
    const router = useRouter();
    const [grid, setGrid] = useState<number[][]>([]);
    const [algorithm, setAlgorithm] = useState('bfs');
    const [visualizationState, setVisualizationState] = useState<any>({});
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isRunning, setIsRunning] = useState(false);
    const wsRef = useRef<WebSocket | null>(null);

    useEffect(() => {
        const token = localStorage.getItem('token');
        setIsAuthenticated(!!token);

        const newGrid = Array(ROWS).fill(0).map(() => Array(COLS).fill(0));
        setGrid(newGrid);
    }, []);

    const runAlgorithm = () => {
        setVisualizationState({});
        setIsRunning(true);
        const ws = new WebSocket(`ws://localhost:8000/ws/solve/${algorithm}`);
        wsRef.current = ws;

        ws.onopen = () => {
            let startPoint = [1, 1];
            let endPoint = [ROWS - 2, COLS - 2];

            // Find start and end points from grid
            for (let r = 0; r < ROWS; r++) {
                for (let c = 0; c < COLS; c++) {
                    if (grid[r][c] === 2) startPoint = [r, c];
                    if (grid[r][c] === 3) endPoint = [r, c];
                }
            }

            const payload = {
                grid: grid,
                start: startPoint,
                end: endPoint
            };
            ws.send(JSON.stringify(payload));
        };

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.type === 'visit') {
                const [r, c] = data.node;
                setVisualizationState((prev: any) => ({ ...prev, [`${r},${c}`]: 'visit' }));
            } else if (data.type === 'path') {
                data.path.forEach((node: [number, number], index: number) => {
                    setTimeout(() => {
                        const [r, c] = node;
                        setVisualizationState((prev: any) => ({ ...prev, [`${r},${c}`]: 'path' }));
                    }, index * 10);
                });
                setIsRunning(false);
                ws.close();
            }
        };
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        setIsAuthenticated(false);
        router.push('/login');
    };

    const algoNames: { [key: string]: string } = {
        bfs: 'Breadth-First Search',
        dfs: 'Depth-First Search',
        dijkstra: 'Dijkstra\'s Algorithm',
        astar: 'A* Search',
        aco: 'Ant Colony Optimization'
    };

    return (
        <main className="min-h-screen bg-background text-text font-sans selection:bg-primary/20">
            {/* Navbar */}
            <nav className="fixed top-0 w-full z-50 backdrop-blur-md bg-white/80 border-b border-border">
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-md shadow-primary/20">
                            <Box className="text-white" size={20} />
                        </div>
                        <span className="text-xl font-bold tracking-tight text-text">
                            AutoNavigator
                        </span>
                    </div>

                    <div className="flex items-center gap-4">
                        {isAuthenticated ? (
                            <>
                                <button onClick={() => router.push('/dashboard')} className="flex items-center gap-2 text-sm font-medium text-secondary hover:text-primary transition-colors">
                                    <LayoutDashboard size={16} /> Dashboard
                                </button>
                                <button onClick={handleLogout} className="flex items-center gap-2 text-sm font-medium text-secondary hover:text-danger transition-colors">
                                    <LogOut size={16} /> Logout
                                </button>
                            </>
                        ) : (
                            <button onClick={() => router.push('/login')} className="px-5 py-2 bg-text text-white text-sm font-medium rounded-lg hover:bg-black transition-all">
                                Sign In
                            </button>
                        )}
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="pt-32 pb-20 px-6 max-w-7xl mx-auto text-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <div className="inline-flex items-center gap-2 px-3 py-1 mb-6 rounded-full bg-slate-100 border border-slate-200 text-xs font-medium text-slate-600">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        v2.0 Now Available
                    </div>
                    <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-6 text-text">
                        Advanced Algorithm <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-indigo-600">Visualization Platform</span>
                    </h1>
                    <p className="text-lg text-secondary max-w-2xl mx-auto mb-10 leading-relaxed">
                        A professional tool to visualize, analyze, and compare pathfinding algorithms.
                        Design complex mazes and watch AI solve them in real-time.
                    </p>
                </motion.div>

                {/* Main Interface */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2, duration: 0.5 }}
                    className="bg-white p-2 rounded-xl border border-border shadow-xl shadow-slate-200/50"
                >
                    <div className="bg-slate-50/50 rounded-lg p-6">
                        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                            <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-border shadow-sm">
                                {['bfs', 'dfs', 'dijkstra', 'astar', 'aco'].map((algo) => (
                                    <button
                                        key={algo}
                                        onClick={() => setAlgorithm(algo)}
                                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${algorithm === algo ? 'bg-primary text-white shadow-sm' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
                                    >
                                        {algoNames[algo]}
                                    </button>
                                ))}
                            </div>

                            <button
                                onClick={runAlgorithm}
                                disabled={isRunning}
                                className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-semibold text-white transition-all ${isRunning ? 'bg-slate-400 cursor-not-allowed' : 'bg-primary hover:bg-indigo-700 shadow-md shadow-primary/20'}`}
                            >
                                <Play size={18} fill="currentColor" />
                                {isRunning ? 'Processing...' : 'Run Simulation'}
                            </button>
                        </div>

                        <MazeGrid
                            rows={ROWS}
                            cols={COLS}
                            grid={grid}
                            onGridChange={setGrid}
                            visualizationState={visualizationState}
                        />

                        <div className="mt-6 flex justify-center gap-8 text-xs font-medium text-slate-500 uppercase tracking-wider">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-sm bg-accent"></div> Start
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-sm bg-danger"></div> End
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-sm bg-slate-800"></div> Wall
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-sm bg-primary/30"></div> Visited
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-sm bg-amber-400"></div> Path
                            </div>
                        </div>
                    </div>
                </motion.div>
            </section>

            {/* Features Grid */}
            <section className="py-20 bg-white border-t border-border">
                <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-3 gap-8">
                    <div className="p-6 bg-slate-50 rounded-xl border border-slate-100 hover:border-primary/30 transition-all group">
                        <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center mb-4 border border-slate-100 shadow-sm">
                            <Zap className="text-primary" size={24} />
                        </div>
                        <h3 className="text-lg font-bold mb-2 text-text">Real-time Metrics</h3>
                        <p className="text-secondary text-sm leading-relaxed">Analyze algorithm performance with live visualization of visited nodes and path efficiency.</p>
                    </div>
                    <div className="p-6 bg-slate-50 rounded-xl border border-slate-100 hover:border-primary/30 transition-all group">
                        <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center mb-4 border border-slate-100 shadow-sm">
                            <Box className="text-indigo-500" size={24} />
                        </div>
                        <h3 className="text-lg font-bold mb-2 text-text">3D Spatial Analysis</h3>
                        <p className="text-secondary text-sm leading-relaxed">Switch to an isometric 3D view to inspect maze topology and algorithm behavior from a new perspective.</p>
                    </div>
                    <div className="p-6 bg-slate-50 rounded-xl border border-slate-100 hover:border-primary/30 transition-all group">
                        <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center mb-4 border border-slate-100 shadow-sm">
                            <Globe className="text-slate-700" size={24} />
                        </div>
                        <h3 className="text-lg font-bold mb-2 text-text">Global Benchmarks</h3>
                        <p className="text-secondary text-sm leading-relaxed">Compare your solutions against global benchmarks. Optimize for speed and efficiency.</p>
                    </div>
                </div>
            </section>
        </main>
    );
}
