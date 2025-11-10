import { type BreadcrumbItem, type SharedData } from '@/types';
import { Transition } from '@headlessui/react';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler } from 'react';
import { User, Mail, CheckCircle2, AlertCircle, Phone, MapPin, UserCircle } from 'lucide-react';

import HeadingSmall from '@/components/heading-small';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Profile settings',
        href: '/settings/profile',
    },
];

type ProfileForm = {
    name: string;
    phone: string;
    address: string;
    role: string;
};

export default function Profile({ mustVerifyEmail, status }: { mustVerifyEmail: boolean; status?: string }) {
    const { auth } = usePage<SharedData>().props;
    const user = auth.user as any;

    const { data, setData, patch, errors, processing, recentlySuccessful } = useForm<ProfileForm>({
        name: user.name || '',
        phone: user.phone || '',
        address: user.address || '',
        role: user.role || '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        patch(route('profile.update'), {
            preserveScroll: true,
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Profile settings" />

            <SettingsLayout>
                <div className="space-y-6">
                    <div>
                        <HeadingSmall title="Profile information" description="Update your account profile information and contact details" />
                    </div>

                    <Card className="border-border/50 shadow-sm">
                        <CardHeader className="pb-4">
                            <CardTitle className="text-lg font-semibold">Personal Information</CardTitle>
                            <CardDescription>Manage your personal details and contact information</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={submit} className="space-y-6">
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="grid gap-2 md:col-span-2">
                                        <Label htmlFor="name" className="flex items-center gap-2 text-sm font-medium">
                                            <User className="h-4 w-4 text-muted-foreground" />
                                            Name
                                        </Label>

                                        <Input
                                            id="name"
                                            className="h-11 transition-all duration-200 focus:ring-2 focus:ring-primary/20"
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                            required
                                            autoComplete="name"
                                            placeholder="Enter your full name"
                                        />

                                        <InputError message={errors.name} />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="phone" className="flex items-center gap-2 text-sm font-medium">
                                            <Phone className="h-4 w-4 text-muted-foreground" />
                                            Phone
                                        </Label>

                                        <Input
                                            id="phone"
                                            type="tel"
                                            className="h-11 transition-all duration-200 focus:ring-2 focus:ring-primary/20"
                                            value={data.phone}
                                            onChange={(e) => setData('phone', e.target.value)}
                                            autoComplete="tel"
                                            placeholder="Enter your phone number"
                                        />

                                        <InputError message={errors.phone} />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="role" className="flex items-center gap-2 text-sm font-medium">
                                            <UserCircle className="h-4 w-4 text-muted-foreground" />
                                            Role
                                        </Label>

                                        <Select value={data.role} onValueChange={(value) => setData('role', value)}>
                                            <SelectTrigger className="h-11 transition-all duration-200 focus:ring-2 focus:ring-primary/20">
                                                <SelectValue placeholder="Select your role" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="admin">Admin</SelectItem>
                                                <SelectItem value="user">User</SelectItem>
                                                <SelectItem value="employee">Employee</SelectItem>
                                                <SelectItem value="manager">Manager</SelectItem>
                                            </SelectContent>
                                        </Select>

                                        <InputError message={errors.role} />
                                    </div>

                                    <div className="grid gap-2 md:col-span-2">
                                        <Label htmlFor="address" className="flex items-center gap-2 text-sm font-medium">
                                            <MapPin className="h-4 w-4 text-muted-foreground" />
                                            Address
                                        </Label>

                                        <Input
                                            id="address"
                                            className="h-11 transition-all duration-200 focus:ring-2 focus:ring-primary/20"
                                            value={data.address}
                                            onChange={(e) => setData('address', e.target.value)}
                                            autoComplete="street-address"
                                            placeholder="Enter your address"
                                        />

                                        <InputError message={errors.address} />
                                    </div>
                                </div>

                                {mustVerifyEmail && auth.user.email_verified_at === null && (
                                    <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-4 dark:border-amber-900/50 dark:bg-amber-950/20">
                                        <div className="flex items-start gap-3">
                                            <AlertCircle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                                            <div className="flex-1 space-y-1.5">
                                                <p className="text-sm font-medium text-amber-900 dark:text-amber-100">
                                                    Email Verification Required
                                                </p>
                                                <p className="text-sm text-amber-700 dark:text-amber-300">
                                                    Your email address is unverified. Please verify your email to access all features.{' '}
                                                    <Link
                                                        href={route('verification.send')}
                                                        method="post"
                                                        as="button"
                                                        className="font-medium underline underline-offset-4 transition-colors hover:text-amber-900 dark:hover:text-amber-100"
                                                    >
                                                        Click here to resend the verification email.
                                                    </Link>
                                                </p>

                                                {status === 'verification-link-sent' && (
                                                    <div className="mt-2 flex items-center gap-2 rounded-md bg-green-100 px-3 py-2 dark:bg-green-900/30">
                                                        <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                                                        <p className="text-sm font-medium text-green-700 dark:text-green-300">
                                                            A new verification link has been sent to your email address.
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="flex items-center gap-4 pt-2">
                                    <Button 
                                        disabled={processing} 
                                        className="min-w-[100px] shadow-sm"
                                        size="lg"
                                    >
                                        {processing ? 'Saving...' : 'Save Changes'}
                                    </Button>

                                    <Transition
                                        show={recentlySuccessful}
                                        enter="transition ease-in-out duration-300"
                                        enterFrom="opacity-0 translate-x-2"
                                        enterTo="opacity-100 translate-x-0"
                                        leave="transition ease-in-out duration-300"
                                        leaveFrom="opacity-100 translate-x-0"
                                        leaveTo="opacity-0 translate-x-2"
                                    >
                                        <div className="flex items-center gap-2 rounded-md bg-green-50 px-3 py-1.5 dark:bg-green-900/20">
                                            <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                                            <p className="text-sm font-medium text-green-700 dark:text-green-300">
                                                Saved successfully
                                            </p>
                                        </div>
                                    </Transition>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </SettingsLayout>
        </AppLayout>
    );
}
