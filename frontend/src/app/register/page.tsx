'use client';

import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { User, Mail, Phone, Lock, Eye, EyeOff, CreditCard, ArrowRight, UserCheck } from 'lucide-react';

export default function RegisterPage() {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        preferredName: '',
        email: '',
        mobileNumber: '',
        password: '',
        retypePassword: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showRetypePassword, setShowRetypePassword] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const { register } = useAuth();
    const [serverError, setServerError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const validate = () => {
        const newErrors: Record<string, string> = {};
        const alphabeticRegex = /^[a-zA-Z ]+$/;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const mobileRegex = /^\d{10}$/;
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).{8,64}$/;

        if (!formData.firstName.trim()) {
            newErrors.firstName = 'First name is required.';
        } else if (!alphabeticRegex.test(formData.firstName.trim())) {
            newErrors.firstName = 'Use only alphabetic characters.';
        }

        if (!formData.lastName.trim()) {
            newErrors.lastName = 'Last name is required.';
        } else if (!alphabeticRegex.test(formData.lastName.trim())) {
            newErrors.lastName = 'Use only alphabetic characters.';
        }

        if (!formData.email.trim()) {
            newErrors.email = 'Email address is required.';
        } else if (!emailRegex.test(formData.email.trim())) {
            newErrors.email = 'Enter a valid email.';
        }

        if (!formData.mobileNumber.trim()) {
            newErrors.mobileNumber = 'Mobile number is required.';
        } else if (!mobileRegex.test(formData.mobileNumber.trim())) {
            newErrors.mobileNumber = 'Must be exactly 10 digits.';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required.';
        } else if (!passwordRegex.test(formData.password)) {
            newErrors.password = 'Weak password. Use mix of cases, numbers, and symbols.';
        }

        if (formData.retypePassword !== formData.password) {
            newErrors.retypePassword = 'Passwords do not match.';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => {
                const updated = { ...prev };
                delete updated[name];
                return updated;
            });
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setServerError('');
        if (!validate()) return;

        setIsLoading(true);
        try {
            await register({
                email: formData.email.trim(),
                password: formData.password,
                first_name: formData.firstName.trim(),
                last_name: formData.lastName.trim(),
                preferred_name: formData.preferredName.trim() || undefined,
                mobile_number: formData.mobileNumber.trim(),
            });
        } catch (err) {
            if (axios.isAxiosError(err)) {
                setServerError(err.response?.data?.detail || 'Registration failed. Email might be in use.');
            } else {
                setServerError('Registration failed. Email might be in use.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-[#f8fafc] dark:bg-gray-950 p-4 py-12">
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 opacity-20 pointer-events-none">
                <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-200 dark:bg-indigo-900 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-200 dark:bg-purple-900 rounded-full blur-[120px]" />
            </div>

            <div className="w-full max-w-2xl z-10 animate-slide-up">
                <div className="flex flex-col items-center mb-10">
                    <div className="flex items-center justify-center w-14 h-14 bg-indigo-600 rounded-2xl shadow-xl shadow-indigo-200 dark:shadow-none mb-4">
                        <CreditCard className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-2xl font-black tracking-tighter text-gray-900 dark:text-white mb-1">
                        FIN<span className="text-indigo-600">ARC</span>
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 font-medium text-sm">Join thousands managing their wealth better</p>
                </div>

                <div className="bg-white dark:bg-gray-900 rounded-[2.5rem] shadow-xl border border-gray-100 dark:border-gray-800 p-8 md:p-12">
                    <div className="flex items-center justify-between mb-10">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Create Account</h2>
                        <span className="px-4 py-1.5 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-xs font-bold rounded-full">Step 1 of 1</span>
                    </div>

                    {serverError && (
                        <div className="mb-8 p-4 bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 text-red-700 dark:text-red-400 text-sm font-medium rounded-r-lg">
                            {serverError}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">First Name</label>
                                <div className="relative group">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 transition-colors group-focus-within:text-indigo-600" />
                                    <input
                                        name="firstName"
                                        placeholder="John"
                                        className={`w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-gray-800 border-2 rounded-2xl outline-none transition-all focus:bg-white dark:focus:bg-gray-900 ${errors.firstName ? 'border-red-500' : 'border-transparent focus:border-indigo-600'}`}
                                        value={formData.firstName}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                {errors.firstName && <p className="text-[10px] text-red-500 font-bold ml-1">{errors.firstName}</p>}
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Last Name</label>
                                <div className="relative group">
                                    <UserCheck className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 transition-colors group-focus-within:text-indigo-600" />
                                    <input
                                        name="lastName"
                                        placeholder="Doe"
                                        className={`w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-gray-800 border-2 rounded-2xl outline-none transition-all focus:bg-white dark:focus:bg-gray-900 ${errors.lastName ? 'border-red-500' : 'border-transparent focus:border-indigo-600'}`}
                                        value={formData.lastName}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                {errors.lastName && <p className="text-[10px] text-red-500 font-bold ml-1">{errors.lastName}</p>}
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Email Address</label>
                                <div className="relative group">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 transition-colors group-focus-within:text-indigo-600" />
                                    <input
                                        name="email"
                                        type="email"
                                        placeholder="john@example.com"
                                        className={`w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-gray-800 border-2 rounded-2xl outline-none transition-all focus:bg-white dark:focus:bg-gray-900 ${errors.email ? 'border-red-500' : 'border-transparent focus:border-indigo-600'}`}
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                {errors.email && <p className="text-[10px] text-red-500 font-bold ml-1">{errors.email}</p>}
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Mobile Number</label>
                                <div className="relative group">
                                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 transition-colors group-focus-within:text-indigo-600" />
                                    <input
                                        name="mobileNumber"
                                        placeholder="1234567890"
                                        className={`w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-gray-800 border-2 rounded-2xl outline-none transition-all focus:bg-white dark:focus:bg-gray-900 ${errors.mobileNumber ? 'border-red-500' : 'border-transparent focus:border-indigo-600'}`}
                                        value={formData.mobileNumber}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                {errors.mobileNumber && <p className="text-[10px] text-red-500 font-bold ml-1">{errors.mobileNumber}</p>}
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Password</label>
                                <div className="relative group">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 transition-colors group-focus-within:text-indigo-600" />
                                    <input
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Min 8 characters"
                                        className={`w-full pl-12 pr-12 py-3 bg-gray-50 dark:bg-gray-800 border-2 rounded-2xl outline-none transition-all focus:bg-white dark:focus:bg-gray-900 ${errors.password ? 'border-red-500' : 'border-transparent focus:border-indigo-600'}`}
                                        value={formData.password}
                                        onChange={handleChange}
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                    >
                                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                                {errors.password && <p className="text-[10px] text-red-500 font-bold ml-1">{errors.password}</p>}
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Confirm Password</label>
                                <div className="relative group">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 transition-colors group-focus-within:text-indigo-600" />
                                    <input
                                        name="retypePassword"
                                        type={showRetypePassword ? "text" : "password"}
                                        placeholder="Repeat password"
                                        className={`w-full pl-12 pr-12 py-3 bg-gray-50 dark:bg-gray-800 border-2 rounded-2xl outline-none transition-all focus:bg-white dark:focus:bg-gray-900 ${errors.retypePassword ? 'border-red-500' : 'border-transparent focus:border-indigo-600'}`}
                                        value={formData.retypePassword}
                                        onChange={handleChange}
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowRetypePassword(!showRetypePassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                    >
                                        {showRetypePassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                                {errors.retypePassword && <p className="text-[10px] text-red-500 font-bold ml-1">{errors.retypePassword}</p>}
                            </div>
                        </div>

                        <div className="space-y-2 pt-2">
                            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Preferred Name (Optional)</label>
                            <input
                                name="preferredName"
                                placeholder="What should we call you?"
                                className="w-full px-5 py-3 bg-gray-50 dark:bg-gray-800 border-2 border-transparent rounded-2xl outline-none transition-all focus:bg-white dark:focus:bg-gray-900 focus:border-indigo-600"
                                value={formData.preferredName}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full flex items-center justify-center p-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all hover:scale-[1.01] active:scale-[0.99] shadow-lg shadow-indigo-100 dark:shadow-none disabled:opacity-70"
                            >
                                {isLoading ? (
                                    <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <>
                                        Create Account
                                        <ArrowRight className="ml-2 w-5 h-5" />
                                    </>
                                )}
                            </button>
                        </div>
                    </form>

                    <div className="mt-10 text-center">
                        <p className="text-sm text-gray-500 font-medium">
                            Already have an account? <Link href="/login" className="text-indigo-600 font-bold hover:underline">Sign In Instead</Link>
                        </p>
                    </div>
                </div>

                <p className="mt-8 text-center text-xs text-gray-400 font-medium">
                    By joining, you agree to our <span className="underline cursor-pointer">Terms of Service</span> and <span className="underline cursor-pointer">Privacy Policy</span>.
                </p>
            </div>
        </div>
    );
}
