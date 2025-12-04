import { Head, useForm } from '@inertiajs/react';
import { Eye, EyeOff, LoaderCircle, Mail, Lock } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAppearance } from '@/hooks/use-appearance';
import AppLogoIcon from '@/components/app-logo-icon';

type LoginForm = {
    email: string;
    password: string;
    remember: boolean;
};

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
}

export default function Login({ status, canResetPassword }: LoginProps) {
    const { data, setData, post, processing, errors, reset } = useForm<Required<LoginForm>>({
        email: '',
        password: '',
        remember: false,
    });

    const [showPassword, setShowPassword] = useState(false);

    // Automatically follow system appearance
    useAppearance();

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <>
            <Head title="Log in to your account" />
            <div className="min-h-screen flex bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 relative overflow-hidden">
                {/* Background decorative elements */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-[#FF9966]/20 to-[#8A4FFF]/20 rounded-full blur-3xl dark:from-[#FF9966]/10 dark:to-[#8A4FFF]/10"></div>
                    <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-[#4CC9F0]/20 to-[#8A4FFF]/20 rounded-full blur-3xl dark:from-[#4CC9F0]/10 dark:to-[#8A4FFF]/10"></div>
                </div>

                {/* Left Side - Logo Section */}
                <div className="hidden lg:flex lg:w-1/2 items-center justify-center p-8 relative z-10">
                    <div className="flex flex-col items-center max-w-md opacity-0 animate-[fadeInLeft_0.7s_ease-out_0.2s_forwards]">
                        <div className="w-36 h-36 rounded-full bg-gradient-to-br from-[#FF9966] via-[#8A4FFF] to-[#4CC9F0] p-1.5 mb-8 flex items-center justify-center shadow-2xl shadow-[#8A4FFF]/30 dark:shadow-[#8A4FFF]/20 transition-transform hover:scale-105">
                            <div className="w-full h-full rounded-full bg-white dark:bg-gray-900 flex items-center justify-center">
                                <AppLogoIcon className="w-24 h-24 text-[#4CC9F0] dark:text-cyan-400 transition-colors" />
                            </div>
                        </div>
                        <h2 className="text-4xl font-bold bg-gradient-to-r from-[#4CC9F0] via-[#8A4FFF] to-[#FF9966] bg-clip-text text-transparent dark:from-cyan-400 dark:via-purple-400 dark:to-orange-400 tracking-tight mb-3">
                            JEBE Hardware
                        </h2>
                        <div className="mt-2 w-24 h-1 bg-gradient-to-r from-[#4CC9F0] to-[#8A4FFF] rounded-full dark:from-cyan-400 dark:to-purple-400"></div>
                        <p className="mt-6 text-center text-gray-600 dark:text-gray-400 text-sm max-w-xs">
                            Your trusted partner for quality hardware solutions
                        </p>
                    </div>
                </div>

                {/* Right Side - Login Form */}
                <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-6 lg:p-12 relative z-10">
                    <div className="w-full max-w-md opacity-0 animate-[fadeInRight_0.7s_ease-out_0.2s_forwards]">
                        {/* Small logo at top for mobile */}
                        <div className="mb-8 lg:hidden flex justify-center">
                            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#FF9966] via-[#8A4FFF] to-[#4CC9F0] p-1.5 flex items-center justify-center shadow-xl shadow-[#8A4FFF]/30 dark:shadow-[#8A4FFF]/20">
                                <div className="w-full h-full rounded-full bg-white dark:bg-gray-900 flex items-center justify-center">
                                    <AppLogoIcon className="w-12 h-12 text-[#4CC9F0] dark:text-cyan-400" />
                                </div>
                            </div>
                        </div>

                        {/* Form Card */}
                        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-200/50 dark:border-gray-800/50 p-8 sm:p-10">
                            <div className="mb-8">
                                <h1 className="text-3xl sm:text-4xl font-bold mb-3 bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                                    Welcome back
                                </h1>
                                <p className="text-gray-600 dark:text-gray-400 text-base">
                                    Sign in to continue to your account
                                </p>
                            </div>

                            <form className="space-y-6" onSubmit={submit}>
                                <div className="space-y-2">
                                    <Label htmlFor="email" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                        Email address
                                    </Label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Mail className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                                        </div>
                                        <Input
                                            id="email"
                                            type="email"
                                            required
                                            autoFocus
                                            tabIndex={1}
                                            autoComplete="email"
                                            value={data.email}
                                            onChange={(e) => setData('email', e.target.value)}
                                            placeholder="name@example.com"
                                            aria-invalid={!!errors.email}
                                            className={`h-12 text-base pl-10 transition-all duration-200 ${
                                                errors.email 
                                                    ? 'border-red-500 focus-visible:ring-red-500/50 focus-visible:border-red-500' 
                                                    : 'border-gray-300 dark:border-gray-700 focus-visible:border-[#4CC9F0] focus-visible:ring-[#4CC9F0]/20 dark:focus-visible:border-cyan-400 dark:focus-visible:ring-cyan-400/20'
                                            }`}
                                        />
                                    </div>
                                    <InputError message={errors.email} />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="password" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                        Password
                                    </Label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Lock className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                                        </div>
                                        <Input
                                            id="password"
                                            type={showPassword ? 'text' : 'password'}
                                            required
                                            tabIndex={2}
                                            autoComplete="current-password"
                                            value={data.password}
                                            onChange={(e) => setData('password', e.target.value)}
                                            placeholder="Enter your password"
                                            aria-invalid={!!errors.password}
                                            className={`h-12 text-base pl-10 pr-10 transition-all duration-200 ${
                                                errors.password 
                                                    ? 'border-red-500 focus-visible:ring-red-500/50 focus-visible:border-red-500' 
                                                    : 'border-gray-300 dark:border-gray-700 focus-visible:border-[#4CC9F0] focus-visible:ring-[#4CC9F0]/20 dark:focus-visible:border-cyan-400 dark:focus-visible:ring-cyan-400/20'
                                            }`}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword((v) => !v)}
                                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200 rounded-r-md"
                                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                                        >
                                            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                        </button>
                                    </div>
                                    <InputError message={errors.password} />
                                </div>

                                <div className="flex items-center justify-between pt-2">
                                    <div className="flex items-center space-x-2.5">
                                        <Checkbox
                                            id="remember"
                                            name="remember"
                                            checked={data.remember}
                                            onClick={() => setData('remember', !data.remember)}
                                            tabIndex={3}
                                            className="data-[state=checked]:bg-[#4CC9F0] data-[state=checked]:border-[#4CC9F0] dark:data-[state=checked]:bg-cyan-400 dark:data-[state=checked]:border-cyan-400"
                                        />
                                        <Label htmlFor="remember" className="text-sm text-gray-700 dark:text-gray-300 cursor-pointer font-medium">
                                            Remember me
                                        </Label>
                                    </div>
                                    {canResetPassword && (
                                        <TextLink
                                            href={route('password.request')}
                                            className="text-sm font-medium text-[#4CC9F0] hover:text-[#8A4FFF] dark:text-cyan-400 dark:hover:text-purple-400 transition-colors duration-200"
                                            tabIndex={5}
                                        >
                                            Forgot password?
                                        </TextLink>
                                    )}
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full h-12 bg-gradient-to-r from-[#4CC9F0] to-[#8A4FFF] hover:from-[#3AB8D0] hover:to-[#7A3FDF] dark:from-cyan-500 dark:to-purple-500 dark:hover:from-cyan-400 dark:hover:to-purple-400 text-white font-semibold rounded-lg text-base shadow-lg shadow-[#4CC9F0]/25 dark:shadow-cyan-500/25 hover:shadow-xl hover:shadow-[#4CC9F0]/30 dark:hover:shadow-cyan-500/30 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
                                    tabIndex={4}
                                    disabled={processing}
                                >
                                    {processing ? (
                                        <span className="inline-flex items-center gap-2">
                                            <LoaderCircle className="h-5 w-5 animate-spin" />
                                            Signing in...
                                        </span>
                                    ) : (
                                        'Sign in'
                                    )}
                                </Button>
                            </form>

                            {status && (
                                <div className="mt-6 p-4 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-center">
                                    <p className="text-sm font-medium text-green-700 dark:text-green-400">
                                        {status}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
