import { Link, usePage } from '@inertiajs/react';
import {
    CalendarDays,
    LayoutDashboard,
    Menu,
    Shield,
    UserCheck,
} from 'lucide-react';
import type { PropsWithChildren } from 'react';
import AppLogoIcon from '@/components/app-logo-icon';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { useFlashToast } from '@/hooks/use-flash-toast';
import { dashboard, home, login, register } from '@/routes';
import type { Auth } from '@/types';

type SharedProps = {
    name: string;
    auth: { user: Auth['user'] | null };
};

export default function PublicLayout({ children }: PropsWithChildren) {
    useFlashToast();
    const { auth, name } = usePage<SharedProps>().props;
    const user = auth.user;

    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-8">
                        <Link
                            href={home()}
                            className="flex items-center gap-2.5 font-semibold tracking-tight"
                        >
                            <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
                                <AppLogoIcon className="size-5" />
                            </div>
                            <span className="text-lg font-bold">{name}</span>
                        </Link>

                        <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
                            <Link
                                href="/courts"
                                className="text-muted-foreground transition-colors hover:text-foreground"
                            >
                                Browse Courts
                            </Link>
                            {user && (
                                <Link
                                    href={dashboard()}
                                    className="text-muted-foreground transition-colors hover:text-foreground"
                                >
                                    My Bookings
                                </Link>
                            )}
                            {user?.is_admin && (
                                <Link
                                    href="/admin"
                                    className="inline-flex items-center gap-1.5 text-primary transition-colors hover:text-primary/80"
                                >
                                    <Shield className="size-3.5" />
                                    Admin Console
                                </Link>
                            )}
                        </nav>
                    </div>

                    <div className="hidden items-center gap-2 md:flex">
                        {user ? (
                            <>
                                <Button variant="outline" size="sm" asChild>
                                    <Link href={dashboard()}>
                                        <LayoutDashboard className="size-4" />
                                        Dashboard
                                    </Link>
                                </Button>
                                {user.is_admin && (
                                    <Button size="sm" asChild>
                                        <Link href="/admin">Admin</Link>
                                    </Button>
                                )}
                            </>
                        ) : (
                            <>
                                <Button variant="ghost" size="sm" asChild>
                                    <Link href={login()}>Log in</Link>
                                </Button>
                                <Button size="sm" asChild>
                                    <Link href={register()}>Sign up</Link>
                                </Button>
                            </>
                        )}
                    </div>

                    {/* Mobile menu */}
                    <div className="md:hidden">
                        <Sheet>
                            <SheetTrigger asChild>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    aria-label="Open navigation menu"
                                >
                                    <Menu className="size-5" />
                                </Button>
                            </SheetTrigger>
                            <SheetContent side="right">
                                <SheetHeader>
                                    <SheetTitle className="flex items-center gap-2">
                                        <AppLogoIcon className="size-5 text-primary" />
                                        {name}
                                    </SheetTitle>
                                </SheetHeader>
                                <div className="mt-6 flex flex-col gap-3">
                                    <Button
                                        variant="ghost"
                                        className="justify-start"
                                        asChild
                                    >
                                        <Link href="/courts">
                                            <CalendarDays className="size-4" />
                                            Browse Courts
                                        </Link>
                                    </Button>
                                    {user ? (
                                        <>
                                            <Button
                                                variant="ghost"
                                                className="justify-start"
                                                asChild
                                            >
                                                <Link href={dashboard()}>
                                                    <UserCheck className="size-4" />
                                                    My Bookings
                                                </Link>
                                            </Button>
                                            {user.is_admin && (
                                                <Button
                                                    variant="ghost"
                                                    className="justify-start"
                                                    asChild
                                                >
                                                    <Link href="/admin">
                                                        <Shield className="size-4" />
                                                        Admin Console
                                                    </Link>
                                                </Button>
                                            )}
                                        </>
                                    ) : (
                                        <>
                                            <Button variant="outline" asChild>
                                                <Link href={login()}>
                                                    Log in
                                                </Link>
                                            </Button>
                                            <Button asChild>
                                                <Link href={register()}>
                                                    Create Account
                                                </Link>
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </SheetContent>
                        </Sheet>
                    </div>
                </div>
            </header>

            <main className="flex-1">{children}</main>

            <footer className="border-t bg-muted/30">
                <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
                    <div className="flex items-center gap-2 font-medium text-foreground">
                        <AppLogoIcon className="size-4 text-primary" />
                        <span>{name}</span>
                        <span className="text-muted-foreground">
                            · Badminton Court Reservations
                        </span>
                    </div>
                    <div className="flex flex-wrap gap-5">
                        <Link href="/courts" className="hover:text-foreground">
                            Find Courts
                        </Link>
                        <Link
                            href={dashboard()}
                            className="hover:text-foreground"
                        >
                            My Bookings
                        </Link>
                        <Link
                            href="/settings/profile"
                            className="hover:text-foreground"
                        >
                            Profile
                        </Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}
