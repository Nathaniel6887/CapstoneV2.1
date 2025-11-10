import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarGroup, SidebarGroupLabel } from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { LayoutGrid, ShoppingCart, Package, BarChart3, User, HelpCircle } from 'lucide-react';
import AppLogo from './app-logo';

// Core navigation items
const coreNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: '/user/dashboard',
        icon: LayoutGrid,
    },
];

// Operations navigation items
const operationsNavItems: NavItem[] = [
    {
        title: 'Point of Sale',
        href: '/user/pos',
        icon: ShoppingCart,
    },
    {
        title: 'Inventory View',
        href: '/user/inventory',
        icon: Package,
    },
    {
        title: 'My Sales',
        href: '/user/my-sales',
        icon: BarChart3,
    },
];

// Account navigation items
const accountNavItems: NavItem[] = [
    {
        title: 'Profile',
        href: '/user/profile',
        icon: User,
    },
];

// Support navigation items
const supportNavItems: NavItem[] = [
    {
        title: 'Help & Support',
        href: '/user/help',
        icon: HelpCircle,
    },
];

function NavigationSection({ items, label }: { items: NavItem[]; label: string }) {
    const page = usePage();
    
    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarGroupLabel className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                {label}
            </SidebarGroupLabel>
            <SidebarMenu>
                {items.map((item) => (
                    <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton 
                            asChild 
                            isActive={page.url.startsWith(item.href)} 
                            tooltip={{ children: item.title }}
                            className="group relative hover:bg-blue-100/50 dark:hover:bg-blue-900/30 data-[active=true]:bg-gradient-to-r data-[active=true]:from-blue-200 data-[active=true]:to-indigo-200 dark:data-[active=true]:from-blue-800/50 dark:data-[active=true]:to-indigo-800/50"
                        >
                            <Link href={item.href} prefetch className="flex items-center gap-2">
                                {item.icon && (
                                    <item.icon className="h-4 w-4 shrink-0 transition-transform group-hover:scale-110 text-blue-600 dark:text-blue-400" />
                                )}
                                <span className="truncate">{item.title}</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                ))}
            </SidebarMenu>
        </SidebarGroup>
    );
}

export function UserSidebar() {
    return (
        <Sidebar 
            collapsible="icon" 
            variant="inset"
            className="[&>div>div[data-sidebar='sidebar']]:bg-gradient-to-b [&>div>div[data-sidebar='sidebar']]:from-blue-50 [&>div>div[data-sidebar='sidebar']]:via-indigo-50 [&>div>div[data-sidebar='sidebar']]:to-purple-50 dark:[&>div>div[data-sidebar='sidebar']]:from-blue-950/20 dark:[&>div>div[data-sidebar='sidebar']]:via-indigo-950/20 dark:[&>div>div[data-sidebar='sidebar']]:to-purple-950/20"
        >
            <SidebarHeader className="border-b border-indigo-200/50 dark:border-indigo-800/50 bg-gradient-to-r from-blue-100 via-indigo-100 to-purple-100 dark:from-blue-900/40 dark:via-indigo-900/40 dark:to-purple-900/40 shadow-sm rounded-lg">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild className="data-[state=open]:bg-indigo-100/50 dark:data-[state=open]:bg-indigo-900/30 hover:bg-indigo-50/50 dark:hover:bg-indigo-900/20 rounded-lg transition-all">
                            <Link href="/user/dashboard" prefetch className="hover:bg-transparent">
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="gap-2 px-2 py-4">
                <NavigationSection items={coreNavItems} label="Overview" />
                <NavigationSection items={operationsNavItems} label="Operations" />
                <NavigationSection items={accountNavItems} label="Account" />
            </SidebarContent>

            <SidebarFooter className="border-t border-sidebar-border/50">
                <NavigationSection items={supportNavItems} label="Support" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
} 