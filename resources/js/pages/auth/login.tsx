import { Head, useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { FormEventHandler, useEffect } from 'react';

import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/layouts/auth-layout';
import { useAppearance } from '@/hooks/use-appearance';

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

    // Automatically follow system appearance
    useAppearance();

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#f5e8ff] via-[#e3eafc] to-[#e8f6ff] dark:from-gray-900 dark:via-gray-950 dark:to-gray-900 p-4">
            <div className="w-full max-w-sm sm:max-w-md bg-white dark:bg-gray-900 rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 lg:p-8 flex flex-col items-center">
                <Head title="Sign In" />
                <div className="flex flex-col items-center mb-4 sm:mb-6">
                    <svg width="40" height="40" className="sm:w-12 sm:h-12" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                        {/* Hammer */}
                        <path d="M12 8L20 16L16 20L8 12L12 8Z" fill="#7B61FF"/>
                        <path d="M20 16L28 24L24 28L16 20L20 16Z" fill="#7B61FF"/>
                        <path d="M28 24L36 32L32 36L24 28L28 24Z" fill="#7B61FF"/>
                        {/* Gear */}
                        <circle cx="24" cy="24" r="8" fill="none" stroke="#7B61FF" strokeWidth="2"/>
                        <circle cx="24" cy="24" r="4" fill="#7B61FF"/>
                        <path d="M24 16L26 18L22 22L20 20L24 16Z" fill="#7B61FF"/>
                        <path d="M32 24L30 26L26 22L28 20L32 24Z" fill="#7B61FF"/>
                        <path d="M24 32L22 30L26 26L28 28L24 32Z" fill="#7B61FF"/>
                        <path d="M16 24L18 22L22 26L20 28L16 24Z" fill="#7B61FF"/>
                        {/* Wrench */}
                        <path d="M36 12L40 16L38 18L34 14L36 12Z" fill="#7B61FF"/>
                        <path d="M34 14L30 18L28 16L32 12L34 14Z" fill="#7B61FF"/>
                    </svg>
                    <h1 className="text-xl sm:text-2xl font-bold text-[#7B61FF] mt-2 text-center">JeBe Hardware Supplies</h1>
                    <p className="text-gray-500 dark:text-gray-300 mt-1 text-sm sm:text-base text-center">Sign In on JeBe Hardware Supplies</p>
                </div>
                <form className="w-full flex flex-col gap-4 sm:gap-6" onSubmit={submit}>
                    <div className="grid gap-3 sm:gap-4">
                        <div className="grid gap-2">
                            <Label htmlFor="email" className="text-sm sm:text-base">Email</Label>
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
                                className="text-sm sm:text-base"
                            />
                            <InputError message={errors.email} />
                        </div>
                        <div className="grid gap-2">
                            <div className="flex items-center">
                                <Label htmlFor="password" className="text-sm sm:text-base">Password</Label>
                                {canResetPassword && (
                                    <TextLink href={route('password.request')} className="ml-auto text-xs sm:text-sm" tabIndex={5}>
                                        Forgot Password ?
                                    </TextLink>
                                )}
                            </div>
                            <Input
                                id="password"
                                type="password"
                                required
                                tabIndex={2}
                                autoComplete="current-password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                placeholder="Password"
                                className="text-sm sm:text-base"
                            />
                            <InputError message={errors.password} />
                        </div>
                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="remember"
                                name="remember"
                                checked={data.remember}
                                onClick={() => setData('remember', !data.remember)}
                                tabIndex={3}
                            />
                            <Label htmlFor="remember" className="text-xs sm:text-sm">Remember this Device</Label>
                        </div>
                        <Button type="submit" className="mt-2 w-full text-sm sm:text-base py-2 sm:py-3" tabIndex={4} disabled={processing}>
                            {processing && <LoaderCircle className="h-4 w-4 animate-spin" />}
                            Sign in
                        </Button>
                    </div>
                </form>

                <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t dark:border-gray-700" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-white dark:bg-gray-900 px-2 text-muted-foreground dark:text-gray-400 text-xs">Or continue with</span>
                    </div>
                </div>

                <Button 
                    type="button" 
                    variant="outline" 
                    className="w-full text-sm sm:text-base py-2 sm:py-3" 
                    tabIndex={5}
                    onClick={() => window.location.href = route('google.redirect')}
                >
                    <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                        <path
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                            fill="#4285F4"
                        />
                        <path
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                            fill="#34A853"
                        />
                        <path
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                            fill="#FBBC05"
                        />
                        <path
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                            fill="#EA4335"
                        />
                    </svg>
                    Sign in with Google
                </Button>
                {status && <div className="mt-4 text-center text-xs sm:text-sm font-medium text-green-600">{status}</div>}
            </div>
        </div>
    );
}
