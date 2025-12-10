"use client";

import React, { useEffect, useState } from 'react';
import { runs } from '@/services/api';
import Link from 'next/link';

interface Run {
    id: string;
    algorithm: string;
    steps_count: number;
    path_length: number;
    execution_time_ms: number;
    created_at: string;
}

export default function DashboardPage() {
    const [runList, setRunList] = useState<Run[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRuns = async () => {
            try {
                const res = await runs.list();
                setRunList(res.data);
            } catch (err) {
                console.error("Failed to fetch runs", err);
            } finally {
                setLoading(false);
            }
        };
        fetchRuns();
    }, []);

    return (
        <div className="min-h-screen bg-background p-8">
            <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 text-transparent bg-clip-text">
                        Dashboard
                    </h1>
                    <Link href="/" className="bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded text-white transition-colors">
                        Back to Solver
                    </Link>
                </div>

                <div className="bg-surface rounded-xl border border-slate-800 overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-slate-900 text-slate-400">
                            <tr>
                                <th className="p-4">Algorithm</th>
                                <th className="p-4">Steps Visited</th>
                                <th className="p-4">Path Length</th>
                                <th className="p-4">Time (ms)</th>
                                <th className="p-4">Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                            {loading ? (
                                <tr><td colSpan={5} className="p-8 text-center text-slate-500">Loading...</td></tr>
                            ) : runList.length === 0 ? (
                                <tr><td colSpan={5} className="p-8 text-center text-slate-500">No runs recorded yet.</td></tr>
                            ) : (
                                runList.map((run) => (
                                    <tr key={run.id} className="hover:bg-slate-800/50 transition-colors">
                                        <td className="p-4 font-medium text-blue-400 capitalize">{run.algorithm}</td>
                                        <td className="p-4">{run.steps_count}</td>
                                        <td className="p-4">{run.path_length}</td>
                                        <td className="p-4">{run.execution_time_ms.toFixed(2)}</td>
                                        <td className="p-4 text-slate-500">{new Date(run.created_at).toLocaleDateString()}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
