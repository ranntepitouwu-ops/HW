import { Link, usePage } from '@inertiajs/react';
import {
    Building2,
    CalendarCheck2,
    CalendarDays,
    ClipboardList,
    Compass,
    LayoutGrid,
    Settings2,
    SlidersHorizontal,
    Sparkles,
    UserCog,
    Users,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { dashboard, home } from '@/routes';
import type { Auth, NavItem } from '@/types';

const customerNavItems: NavItem[] = [
    {
        title: 'My Bookings',
        href: dashboard(),
        icon: CalendarCheck2,
    },
    {
        title: 'Browse Courts',
        href: '/courts',
        icon: Compass,
    },
    {
        title: 'Profile Settings',
        href: '/settings/profile',
        icon: UserCog,
    },
];

const adminNavItems: NavItem[] = [
    {
        title: 'Admin Overview',
        href: '/admin',
        icon: LayoutGrid,
    },
    {
        title: 'All Bookings',
        href: '/admin/bookings',
        icon: ClipboardList,
    },
    {
        title: 'Venues & Hours',
        href: '/admin/venues',
        icon: Building2,
    },
    {
        title: 'Courts & Pricing',
        href: '/admin/courts',
        icon: CalendarDays,
    },
    {
        title: 'Facilities',
        href: '/admin/facilities',
        icon: Sparkles,
    },
    {
        title: 'Customers',
        href: '/admin/customers',
        icon: Users,
    },
    {
        title: 'Booking Rules',
        href: '/admin/settings',
        icon: SlidersHorizontal,
    },
];

export function AppSidebar() {
    const { auth } = usePage<{ auth: { user: Auth['user'] | null } }>().props;
    const { isCurrentUrl } = useCurrentUrl();
    const isAdmin = auth.user?.is_admin ?? false;

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={home()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={customerNavItems} />

                {isAdmin && (
                    <SidebarGroup className="px-2 py-0">
                        <SidebarGroupLabel>Administration</SidebarGroupLabel>
                        <SidebarMenu>
                            {adminNavItems.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton
                                        asChild
                                        isActive={isCurrentUrl(item.href)}
                                        tooltip={{ children: item.title }}
                                    >
                                        <Link href={item.href} prefetch>
                                            {item.icon && <item.icon />}
                                            <span>{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroup>
                )}
            </SidebarContent>

            <SidebarFooter>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            asChild
                            tooltip={{ children: 'Appearance' }}
                        >
                            <Link href="/settings/appearance">
                                <Settings2 />
                                <span>Appearance</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
