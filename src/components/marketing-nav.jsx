
"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ThemeToggleButton } from '@/components/theme-toggle-button';
import { cn } from '@/lib/utils';
import { useAuth } from './auth-provider';

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2">
      <div className="w-8 h-8 bg-blue-600 rounded-md"></div>
      <span className="text-xl font-bold">MoneyHive</span>
    </Link>
  );
}

export function MarketingNav() {
  const pathname = usePathname();
  const { user, logOut } = useAuth();

  const handleSignOut = async () => {
    await logOut();
  };

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/get-started", label: "Get Started" },
    { href: "/about", label: "About Us" },
    { href: "/team", label: "Team" },
    { href: "/review", label: "Review" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-sm">
      <div className="container mx-auto flex h-20 items-center justify-between px-4 md:px-6">
        <Logo />
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
          {navLinks.map(link => (
            <Link 
              key={link.href}
              href={link.href} 
              className={cn(
                "transition-colors hover:text-foreground",
                pathname === link.href && "text-foreground font-semibold"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2 sm:gap-4">
          <ThemeToggleButton />
          {user ? (
            <>
               <Button variant="ghost" onClick={handleSignOut}>Logout</Button>
               <Button asChild>
                 <Link href="/dashboard">Dashboard</Link>
               </Button>
            </>
          ) : (
             <>
                <Button variant="ghost" asChild className="hidden sm:inline-flex">
                  <Link href="/login">Login</Link>
                </Button>
                <Button asChild>
                  <Link href="/signup">Sign Up</Link>
                </Button>
             </>
          )}
        </div>
      </div>
    </header>
  );
}
