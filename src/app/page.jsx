import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Moon, Rocket } from 'lucide-react';
import Image from 'next/image';
import placeholderImages from '@/lib/placeholder-images.json';

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2">
      <div className="w-8 h-8 bg-blue-600 rounded-md"></div>
      <span className="text-xl font-bold text-white">MoneyHive</span>
    </Link>
  );
}

export default function LandingPage() {
  const { hero } = placeholderImages;

  return (
    <div className="flex flex-col min-h-screen bg-[#0A0A0A] text-white">
      <header className="sticky top-0 z-50 w-full bg-[#0A0A0A]/80 backdrop-blur-sm">
        <div className="container mx-auto flex h-20 items-center justify-between px-4 md:px-6">
          <Logo />
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-300">
            <Link href="#get-started" className="hover:text-white transition-colors">Get Started</Link>
            <Link href="#about-us" className="hover:text-white transition-colors">About Us</Link>
            <Link href="#team" className="hover:text-white transition-colors">Team</Link>
            <Link href="#review" className="hover:text-white transition-colors">Review</Link>
          </nav>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="text-gray-300 hover:bg-gray-800 hover:text-white">
              <Moon className="h-5 w-5" />
              <span className="sr-only">Toggle theme</span>
            </Button>
            <Button variant="ghost" className="hidden sm:inline-flex text-gray-300 hover:bg-gray-800 hover:text-white">Login</Button>
            <Button asChild className="bg-blue-600 hover:bg-blue-700 text-white">
              <Link href="#">Sign Up</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative h-[calc(100vh-5rem)] w-full flex items-center justify-center">
          <Image
            src={hero.src}
            alt={hero.alt}
            fill
            className="object-cover"
            priority
            data-ai-hint={hero.aiHint}
          />
          <div className="absolute inset-0 bg-black/60"></div>
          <div className="relative z-10 container mx-auto px-4 md:px-6 text-left max-w-3xl">
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tighter text-white">
              Smart Loan <span className="text-blue-400">Management</span> Made Simple
            </h1>
            <p className="mt-4 text-lg text-gray-300">-with MoneyHive</p>
            <p className="mt-2 max-w-xl text-lg text-gray-300">
              Easily track clients, payments, and due dates — all in one place. Stay organized, save time, and never miss a payment again.
            </p>
            <div className="mt-8">
              <Button asChild size="lg" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-6 px-8 text-lg" id="get-started">
                <Link href="/dashboard">
                  <Rocket className="mr-2 h-5 w-5" />
                  Get Started
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
