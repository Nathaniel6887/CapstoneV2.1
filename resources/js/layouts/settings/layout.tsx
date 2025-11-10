import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { type NavItem } from '@/types';
import { Link } from '@inertiajs/react';
import { type PropsWithChildren } from 'react';
import { User, Lock, Palette } from 'lucide-react';

const sidebarNavItems: NavItem[] = [
    {
        title: 'Profile',
        href: '/settings/profile',
        icon: User,
    },
    {
        title: 'Password',
        href: '/settings/password',
        icon: Lock,
    },
    {
        title: 'Appearance',
        href: '/settings/appearance',
        icon: Palette,
    },
];

export default function SettingsLayout({ children }: PropsWithChildren) {
    // When server-side rendering, we only render the layout on the client...
    if (typeof window === 'undefined') {
        return null;
    }

    const currentPath = window.location.pathname;

    return (
        <div className="px-4 py-6 lg:px-6">
            <div className="mb-8">
                <Heading title="Settings" description="Manage your profile and account settings" />
            </div>

            <div className="space-y-8">
                <nav className="flex gap-2 overflow-x-auto pb-2 border-b border-border">
                    {sidebarNavItems.map((item, index) => {
                        const Icon = item.icon;
                        const isActive = currentPath === item.href;
                        return (
                            <Button
                                key={`${item.href}-${index}`}
                                size="sm"
                                variant="ghost"
                                asChild
                                className={cn(
                                    'gap-2 transition-all duration-200 whitespace-nowrap',
                                    isActive
                                        ? 'bg-accent text-accent-foreground shadow-sm border-b-2 border-primary rounded-b-none'
                                        : 'hover:bg-accent/50',
                                )}
                            >
                                <Link href={item.href} prefetch>
                                    {Icon && (
                                        <Icon
                                            className={cn('h-4 w-4 shrink-0', {
                                                'text-primary': isActive,
                                            })}
                                        />
                                    )}
                                    <span className="font-medium">{item.title}</span>
                                </Link>
                            </Button>
                        );
                    })}
                </nav>

                <div className="w-full">
                    <section className="space-y-6">{children}</section>
                </div>
            </div>
        </div>
    );
}
