
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Moon, ClipboardList, Banknote, CalendarCheck, BarChart3 } from 'lucide-react';

const StepCard = ({ icon, title, description }) => (
  <div className="flex flex-col items-center text-center">
    <div className="flex items-center justify-center w-24 h-24 mb-4 bg-blue-100 rounded-full">
      {icon}
    </div>
    <h3 className="text-xl font-bold text-gray-800 mb-2">{title}</h3>
    <p className="text-gray-600">{description}</p>
  </div>
);

export default function GetStartedPage() {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-sm border-b">
        <div className="container mx-auto flex h-20 items-center justify-between px-4 md:px-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-md"></div>
            <span className="text-xl font-bold text-gray-900">MoneyHive</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
            <Link href="/get-started" className="text-blue-600 font-semibold transition-colors">Get Started</Link>
            <Link href="/about" className="hover:text-blue-600 transition-colors">About Us</Link>
            <Link href="/team" className="hover:text-blue-600 transition-colors">Team</Link>
            <Link href="/review" className="hover:text-blue-600 transition-colors">Review</Link>
          </nav>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="text-gray-600 hover:bg-gray-200 hover:text-gray-900">
              <Moon className="h-5 w-5" />
              <span className="sr-only">Toggle theme</span>
            </Button>
            <Button variant="ghost" className="hidden sm:inline-flex text-gray-600 hover:bg-gray-200 hover:text-gray-900">Login</Button>
            <Button asChild className="bg-blue-600 hover:bg-blue-700 text-white">
              <Link href="#">Sign Up</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 py-16 md:py-24">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-extrabold text-blue-600">Get Started with LoanTrack in 4 Simple Steps</h1>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 max-w-7xl mx-auto">
            <StepCard
              icon={<ClipboardList className="w-12 h-12 text-blue-600" />}
              title="1. Add Clients"
              description="Create client profiles with contact and address details."
            />
            <StepCard
              icon={<Banknote className="w-12 h-12 text-blue-600" />}
              title="2. Record Loans"
              description="Enter loan details including principal, interest, and due dates."
            />
            <StepCard
              icon={<CalendarCheck className="w-12 h-12 text-blue-600" />}
              title="3. Track Payments"
              description="Stay updated with a daily dashboard showing upcoming and missed payments."
            />
            <StepCard
              icon={<BarChart3 className="w-12 h-12 text-blue-600" />}
              title="4. Generate Reports"
              description="Export outstanding loans and view complete transaction history."
            />
          </div>
        </div>
      </main>
    </div>
  );
}
