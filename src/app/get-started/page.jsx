
import { ClipboardList, Banknote, CalendarCheck, BarChart3 } from 'lucide-react';
import { MarketingNav } from '@/components/marketing-nav';

const StepCard = ({ icon, title, description }) => (
  <div className="flex flex-col items-center text-center">
    <div className="flex items-center justify-center w-24 h-24 mb-4 bg-blue-100 dark:bg-blue-900/50 rounded-full">
      {icon}
    </div>
    <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2">{title}</h3>
    <p className="text-gray-600 dark:text-gray-300">{description}</p>
  </div>
);

export default function GetStartedPage() {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-background">
      <MarketingNav />

      <main className="flex-1 py-16 md:py-24">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-extrabold text-blue-600 dark:text-blue-400">Get Started with LoanTrack in 4 Simple Steps</h1>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 max-w-7xl mx-auto">
            <StepCard
              icon={<ClipboardList className="w-12 h-12 text-blue-600 dark:text-blue-400" />}
              title="1. Add Clients"
              description="Create client profiles with contact and address details."
            />
            <StepCard
              icon={<Banknote className="w-12 h-12 text-blue-600 dark:text-blue-400" />}
              title="2. Record Loans"
              description="Enter loan details including principal, interest, and due dates."
            />
            <StepCard
              icon={<CalendarCheck className="w-12 h-12 text-blue-600 dark:text-blue-400" />}
              title="3. Track Payments"
              description="Stay updated with a daily dashboard showing upcoming and missed payments."
            />
            <StepCard
              icon={<BarChart3 className="w-12 h-12 text-blue-600 dark:text-blue-400" />}
              title="4. Generate Reports"
              description="Export outstanding loans and view complete transaction history."
            />
          </div>
        </div>
      </main>
    </div>
  );
}
