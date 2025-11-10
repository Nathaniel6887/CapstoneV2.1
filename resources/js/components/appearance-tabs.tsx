import { Appearance, useAppearance } from '@/hooks/use-appearance';
import { cn } from '@/lib/utils';
import { LucideIcon, Monitor, Moon, Sun } from 'lucide-react';
import { HTMLAttributes } from 'react';

export default function AppearanceToggleTab({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
    const { appearance, updateAppearance } = useAppearance();

    const tabs: { value: Appearance; icon: LucideIcon; label: string; description: string }[] = [
        { value: 'light', icon: Sun, label: 'Light', description: 'Light mode' },
        { value: 'dark', icon: Moon, label: 'Dark', description: 'Dark mode' },
        { value: 'system', icon: Monitor, label: 'System', description: 'System default' },
    ];

    return (
        <div className={cn('inline-flex gap-2 rounded-lg bg-muted p-1.5 shadow-sm', className)} {...props}>
            {tabs.map(({ value, icon: Icon, label, description }) => {
                const isActive = appearance === value;
                return (
                    <button
                        key={value}
                        onClick={() => updateAppearance(value)}
                        className={cn(
                            'flex flex-1 flex-col items-center gap-1.5 rounded-md px-4 py-3 transition-all duration-200',
                            isActive
                                ? 'bg-card text-card-foreground shadow-sm ring-1 ring-border'
                                : 'text-muted-foreground hover:bg-accent/50 hover:text-accent-foreground',
                        )}
                        title={description}
                    >
                        <Icon className={cn('h-5 w-5 transition-transform duration-200', isActive && 'scale-110')} />
                        <span className="text-sm font-medium">{label}</span>
                    </button>
                );
            })}
        </div>
    );
}
