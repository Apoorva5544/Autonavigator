"use client";

import React, { useState } from 'react';
import MazeGrid3D from './MazeGrid3D';
import { Play, Square, RefreshCw, Save, Upload, PenTool, Eraser, Box, Layers, MapPin, Flag } from 'lucide-react';

interface MazeGridProps {
    rows: number;
    cols: number;
    grid: number[][];
    onGridChange: (grid: number[][]) => void;
    visualizationState: any;
}

export default function MazeGrid({ rows, cols, grid, onGridChange, visualizationState }: MazeGridProps) {
    const [isDrawing, setIsDrawing] = useState(false);
    const [drawType, setDrawType] = useState<number>(1); // 1 for wall, 0 for empty
    const [is3D, setIs3D] = useState(false);

    const handleMouseDown = (r: number, c: number) => {
        setIsDrawing(true);
        updateCell(r, c);
    };

    const handleMouseEnter = (r: number, c: number) => {
        if (isDrawing) {
            updateCell(r, c);
        }
    };

    const handleMouseUp = () => {
        setIsDrawing(false);
    };

    const updateCell = (r: number, c: number) => {
        const newGrid = [...grid];
        newGrid[r] = [...newGrid[r]];
        newGrid[r][c] = drawType;
        onGridChange(newGrid);
    };

    const generateMaze = () => {
        // Simple Recursive Division (Mock for now, or simple random)
        const newGrid = Array(rows).fill(0).map(() => Array(cols).fill(0));
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                if (Math.random() < 0.3) newGrid[r][c] = 1;
            }
        }
        // Clear start/end
        newGrid[1][1] = 0;
        newGrid[rows - 2][cols - 2] = 0;
        onGridChange(newGrid);
    };

    return (
        <div className="flex flex-col gap-4 w-full max-w-4xl mx-auto">
            <div className="flex flex-wrap justify-between items-center bg-white p-2 rounded-xl border border-border shadow-sm gap-4">
                <div className="flex gap-1">
                    <button
                        onClick={() => setDrawType(1)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${drawType === 1 ? 'bg-slate-800 text-white shadow-md' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}
                        title="Draw Walls"
                    >
                        <PenTool size={16} />
                        Wall
                    </button>
                    <button
                        onClick={() => setDrawType(2)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${drawType === 2 ? 'bg-emerald-500 text-white shadow-md' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'}`}
                        title="Set Start Point"
                    >
                        <MapPin size={16} />
                        Start
                    </button>
                    <button
                        onClick={() => setDrawType(3)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${drawType === 3 ? 'bg-red-500 text-white shadow-md' : 'bg-red-50 text-red-600 hover:bg-red-100'}`}
                        title="Set End Point"
                    >
                        <Flag size={16} />
                        End
                    </button>
                    <button
                        onClick={() => setDrawType(0)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${drawType === 0 ? 'bg-slate-800 text-white shadow-md' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}
                        title="Erase"
                    >
                        <Eraser size={16} />
                        Erase
                    </button>
                </div>

                <div className="flex gap-1">
                    <button
                        onClick={generateMaze}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-white border border-slate-200 text-slate-600 hover:border-primary hover:text-primary transition-all"
                    >
                        <RefreshCw size={16} />
                        Randomize
                    </button>
                    <button
                        onClick={() => setIs3D(!is3D)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${is3D ? 'bg-primary text-white shadow-md' : 'bg-white border border-slate-200 text-slate-600 hover:border-primary hover:text-primary'}`}
                    >
                        {is3D ? <Layers size={16} /> : <Box size={16} />}
                        {is3D ? '2D View' : '3D View'}
                    </button>
                </div>
            </div>

            {is3D ? (
                <MazeGrid3D grid={grid} visualizationState={visualizationState} />
            ) : (
                <div
                    className="grid gap-[1px] bg-slate-200 p-1 rounded-lg overflow-hidden shadow-inner"
                    style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
                    onMouseLeave={handleMouseUp}
                >
                    {grid.map((row, r) => (
                        row.map((cell, c) => (
                            <div
                                key={`${r}-${c}`}
                                onMouseDown={() => handleMouseDown(r, c)}
                                onMouseEnter={() => handleMouseEnter(r, c)}
                                onMouseUp={handleMouseUp}
                                className={`
                                    aspect-square transition-all duration-200 ease-out rounded-[2px]
                                    ${cell === 1 ? 'bg-slate-800' : 'bg-white hover:bg-slate-50'}
                                    ${cell === 2 ? '!bg-emerald-500 shadow-md shadow-emerald-500/20 z-20' : ''}
                                    ${cell === 3 ? '!bg-red-500 shadow-md shadow-red-500/20 z-20' : ''}
                                    ${visualizationState[`${r},${c}`] === 'visit' && cell !== 2 && cell !== 3 ? '!bg-indigo-500/30' : ''}
                                    ${visualizationState[`${r},${c}`] === 'path' && cell !== 2 && cell !== 3 ? '!bg-amber-400 shadow-sm z-10' : ''}
                                `}
                            />
                        ))
                    ))}
                </div>
            )}
        </div>
    );
}
