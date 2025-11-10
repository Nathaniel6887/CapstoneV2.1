import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useInitials } from '@/hooks/use-initials';
import { type User } from '@/types';

export function UserInfo({ user, showEmail = false }: { user: User; showEmail?: boolean }) {
    const getInitials = useInitials();

    return (
        <>
            <Avatar className="h-8 w-8 overflow-hidden rounded-full ring-2 ring-indigo-300 dark:ring-indigo-600 shadow-md">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback className="rounded-full bg-gradient-to-br from-indigo-400 via-purple-400 to-pink-400 text-white font-semibold dark:from-indigo-500 dark:via-purple-500 dark:to-pink-500">
                    {getInitials(user.name)}
                </AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold text-indigo-700 dark:text-indigo-300">{user.name}</span>
                {showEmail && <span className="truncate text-xs text-indigo-600/70 dark:text-indigo-400/70">{user.email}</span>}
            </div>
        </>
    );
}
