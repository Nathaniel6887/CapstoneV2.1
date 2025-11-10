import { SidebarInset } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import * as React from 'react';

interface AppContentProps extends React.ComponentProps<'main'> {
    variant?: 'header' | 'sidebar';
}

export function AppContent({ variant = 'header', children, className, ...props }: AppContentProps) {
    if (variant === 'sidebar') {
        return (
            <SidebarInset 
                className={cn(
                    "bg-gradient-to-br from-purple-50/30 via-pink-50/20 to-blue-50/30 dark:from-purple-950/10 dark:via-pink-950/10 dark:to-blue-950/10",
                    className
                )} 
                {...props}
            >
                {children}
            </SidebarInset>
        );
    }

    return (
        <main 
            className={cn(
                "mx-auto flex h-full w-full max-w-7xl flex-1 flex-col gap-4 rounded-xl bg-gradient-to-br from-purple-50/30 via-pink-50/20 to-blue-50/30 dark:from-purple-950/10 dark:via-pink-950/10 dark:to-blue-950/10 p-4",
                className
            )} 
            {...props}
        >
            {children}
        </main>
    );
}
