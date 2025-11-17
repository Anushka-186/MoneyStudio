import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Rocket } from 'lucide-react';
import { MarketingNav } from '@/components/marketing-nav';

export default function LandingPage() {
  const bgImage =
    "https://th.bing.com/th/id/R.0f298d78431b4b48ee347f027b0129ff?rik=jNHmyljWVJnECw&riu=http%3a%2f%2fmedicalofficenews.com%2fwp-content%2fuploads%2f2015%2f11%2fdollarsmoney.jpg&ehk=cWpP2Vm5KmU93W0BeAIzYMu1Q30GkAt%2fSJLamfTcsvE%3d&risl=1&pid=ImgRaw&r=0";

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <MarketingNav />

      <main className="flex-1">
        <section
          className="relative h-[calc(100vh-5rem)] w-full flex items-center justify-center bg-cover bg-center"
          style={{
            backgroundImage: `url('${bgImage}')`,
          }}
        >
          {/* Dark overlay */}
          <div className="absolute inset-0 bg-black/60"></div>

          {/* Hero Content */}
          <div className="relative z-10 container mx-auto px-4 md:px-6 text-left max-w-3xl">
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tighter text-white">
              Smart Loan <span className="text-blue-400">Management</span> Made Simple
            </h1>

            <p className="mt-4 text-lg text-gray-300">-with MoneyHive</p>

            <p className="mt-2 max-w-xl text-lg text-gray-300">
              Easily track clients, payments, and due dates — all in one place.
              Stay organized, save time, and never miss a payment again.
            </p>

            <div className="mt-8">
              <Button
                asChild
                size="lg"
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-6 px-8 text-lg"
                id="get-started"
              >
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
