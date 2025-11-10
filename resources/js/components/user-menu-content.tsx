import { DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { UserInfo } from '@/components/user-info';
import { useMobileNavigation } from '@/hooks/use-mobile-navigation';
import { type User } from '@/types';
import { Link, router } from '@inertiajs/react';
import { LogOut, Settings } from 'lucide-react';

interface UserMenuContentProps {
    user: User;
}

export function UserMenuContent({ user }: UserMenuContentProps) {
    const cleanup = useMobileNavigation();

    const handleLogout = () => {
        cleanup();
        router.flushAll();
    };

    return (
        <>
            <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                    <UserInfo user={user} showEmail={true} />
                </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-gradient-to-r from-transparent via-indigo-200 to-transparent dark:via-indigo-700" />
            <DropdownMenuGroup>
                <DropdownMenuItem asChild className="hover:bg-blue-100/50 dark:hover:bg-blue-900/30 focus:bg-blue-100/50 dark:focus:bg-blue-900/30 text-indigo-700 dark:text-indigo-300">
                    <Link className="block w-full" href={route('profile.edit')} as="button" prefetch onClick={cleanup}>
                        <Settings className="mr-2 text-blue-600 dark:text-blue-400" />
                        Settings
                    </Link>
                </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator className="bg-gradient-to-r from-transparent via-purple-200 to-transparent dark:via-purple-700" />
            <DropdownMenuItem asChild className="hover:bg-red-100/50 dark:hover:bg-red-900/30 focus:bg-red-100/50 dark:focus:bg-red-900/30 text-red-700 dark:text-red-300">
                <Link className="block w-full" method="post" href={route('logout')} as="button" onClick={handleLogout}>
                    <LogOut className="mr-2 text-red-600 dark:text-red-400" />
                    Log out
                </Link>
            </DropdownMenuItem>
        </>
    );
}
