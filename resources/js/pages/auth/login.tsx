import { Head, useForm } from '@inertiajs/react';
import { Eye, EyeOff, LoaderCircle } from 'lucide-react';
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
            <div className="min-h-screen flex bg-white dark:bg-gray-950">
                {/* Left Side - Logo Section */}
                <div className="hidden lg:flex lg:w-1/2 items-center justify-center bg-white dark:bg-gray-900 p-8">
                    <div className="flex flex-col items-center max-w-md">
                        <div className="w-32 h-32 rounded-full bg-gradient-to-br from-[#FF9966] to-[#8A4FFF] p-1 mb-6 flex items-center justify-center">
                            <div className="w-full h-full rounded-full bg-white dark:bg-gray-900 flex items-center justify-center">
                                <AppLogoIcon className="w-20 h-20" />
                            </div>
                        </div>
                        <h2 className="text-3xl font-semibold text-[#4CC9F0] dark:text-cyan-400 tracking-tight">
                            JEBE Hardware
                        </h2>
                        <div className="mt-2 w-20 h-0.5 bg-[#4CC9F0] dark:bg-cyan-400"></div>
                    </div>
                </div>

                {/* Right Side - Login Form */}
                <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-6 lg:p-12">
                    <div className="w-full max-w-md">
                        {/* Small logo at top for mobile */}
                        <div className="mb-8 lg:hidden flex justify-center">
                            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#FF9966] to-[#8A4FFF] p-1 flex items-center justify-center">
                                <div className="w-full h-full rounded-full bg-white dark:bg-gray-900 flex items-center justify-center">
                                    <AppLogoIcon className="w-10 h-10" />
                                </div>
                            </div>
                        </div>

                        <div className="mb-8">
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                                Log in to your account
                            </h1>
                            <p className="text-gray-600 dark:text-gray-400">
                                Welcome back! Please enter your details.
                            </p>
                        </div>

                        <form className="space-y-5" onSubmit={submit}>
                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Email
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    required
                                    autoFocus
                                    tabIndex={1}
                                    autoComplete="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="Enter your email"
                                    aria-invalid={!!errors.email}
                                    className={`h-11 text-base ${errors.email ? 'border-red-500 focus-visible:ring-red-500' : 'border-gray-300 dark:border-gray-700'}`}
                                />
                                <InputError message={errors.email} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="password" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Password
                                </Label>
                                <div className="relative">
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
                                        className={`h-11 text-base pr-10 ${errors.password ? 'border-red-500 focus-visible:ring-red-500' : 'border-gray-300 dark:border-gray-700'}`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((v) => !v)}
                                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    >
                                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>
                                <InputError message={errors.password} />
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="remember"
                                        name="remember"
                                        checked={data.remember}
                                        onClick={() => setData('remember', !data.remember)}
                                        tabIndex={3}
                                    />
                                    <Label htmlFor="remember" className="text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
                                        Remember for 30 days
                                    </Label>
                                </div>
                                {canResetPassword && (
                                    <TextLink
                                        href={route('password.request')}
                                        className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                                        tabIndex={5}
                                    >
                                        Forgot password
                                    </TextLink>
                                )}
                            </div>

                            <Button
                                type="submit"
                                className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg text-base"
                                tabIndex={4}
                                disabled={processing}
                            >
                                {processing ? (
                                    <span className="inline-flex items-center gap-2">
                                        <LoaderCircle className="h-4 w-4 animate-spin" />
                                        Signing in...
                                    </span>
                                ) : (
                                    'Sign in'
                                )}
                            </Button>
                        </form>

                        {status && (
                            <div className="mt-6 text-center text-sm font-medium text-green-600 dark:text-green-400">
                                {status}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
