"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { auth } from '@/services/api';
import Link from 'next/link';
import { Lock, User, Key, ShieldCheck, ArrowRight, Loader2 } from 'lucide-react';

export default function LoginPage() {
    const [step, setStep] = useState<'credentials' | '2fa'>('credentials');
    const [username, setUsername] = useState('demo');
    const [password, setPassword] = useState('demo123');
    const [otp, setOtp] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleCredentialsSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        // Simulate API delay
        setTimeout(() => {
            setLoading(false);
            if (username && password) {
                setStep('2fa');
            } else {
                setError('Please enter username and password');
            }
        }, 800);
    };

    const handleOtpSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // In a real app, we'd verify OTP here. 
            // For this demo, we just proceed to login with credentials.
            const res = await auth.login({ username, password });
            localStorage.setItem('token', res.data.access_token);
            router.push('/');
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Login failed');
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-primary/5 rounded-full blur-3xl" />
                <div className="absolute top-[20%] -right-[10%] w-[40%] h-[40%] bg-indigo-500/5 rounded-full blur-3xl" />
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-100 w-full max-w-md relative z-10">
                <div className="flex justify-center mb-8">
                    <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center rotate-3">
                        <ShieldCheck className="text-primary" size={32} />
                    </div>
                </div>

                <h1 className="text-2xl font-bold mb-2 text-center text-slate-900">
                    {step === 'credentials' ? 'Welcome Back' : 'Two-Factor Authentication'}
                </h1>
                <p className="text-slate-500 text-center mb-8 text-sm">
                    {step === 'credentials'
                        ? 'Enter your credentials to access the dashboard.'
                        : 'Please enter the 6-digit code from your authenticator app.'}
                </p>

                {error && (
                    <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-6 border border-red-100 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                        {error}
                    </div>
                )}

                {step === 'credentials' ? (
                    <form onSubmit={handleCredentialsSubmit} className="space-y-5">
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Username</label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-10 pr-4 py-2.5 text-slate-900 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                    required
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-10 pr-4 py-2.5 text-slate-900 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                    required
                                />
                            </div>
                        </div>

                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-primary hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
                            >
                                {loading ? <Loader2 className="animate-spin" size={20} /> : <>Continue <ArrowRight size={18} /></>}
                            </button>
                        </div>

                        <div className="text-center">
                            <p className="text-xs text-slate-400">
                                Demo Credentials: <span className="font-mono text-slate-600 bg-slate-100 px-1 py-0.5 rounded">demo</span> / <span className="font-mono text-slate-600 bg-slate-100 px-1 py-0.5 rounded">demo123</span>
                            </p>
                        </div>
                    </form>
                ) : (
                    <form onSubmit={handleOtpSubmit} className="space-y-6">
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Authenticator Code</label>
                            <div className="relative">
                                <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input
                                    type="text"
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value)}
                                    placeholder="000 000"
                                    className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-10 pr-4 py-2.5 text-slate-900 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all font-mono tracking-widest text-lg"
                                    maxLength={6}
                                    autoFocus
                                    required
                                />
                            </div>
                        </div>

                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-primary hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
                            >
                                {loading ? <Loader2 className="animate-spin" size={20} /> : 'Verify & Login'}
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={() => setStep('credentials')}
                            className="w-full text-sm text-slate-500 hover:text-slate-800 transition-colors"
                        >
                            Back to Login
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}
