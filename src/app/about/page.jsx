import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Moon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2">
      <div className="w-8 h-8 bg-blue-600 rounded-md"></div>
      <span className="text-xl font-bold text-white">MoneyHive</span>
    </Link>
  );
}

const MissionCard = ({ title, children }) => (
  <Card className="bg-white shadow-lg rounded-lg transform hover:-translate-y-1 transition-transform duration-300">
    <CardHeader>
      <CardTitle className="text-blue-600">{title}</CardTitle>
    </CardHeader>
    <CardContent>
      <p className="text-gray-600">{children}</p>
    </CardContent>
  </Card>
);

export default function AboutPage() {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50 text-gray-800">
      <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-sm border-b">
        <div className="container mx-auto flex h-20 items-center justify-between px-4 md:px-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-md"></div>
            <span className="text-xl font-bold text-gray-900">MoneyHive</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
            <Link href="/#get-started" className="hover:text-blue-600 transition-colors">Get Started</Link>
            <Link href="/about" className="text-blue-600 font-semibold transition-colors">About Us</Link>
            <Link href="/#team" className="hover:text-blue-600 transition-colors">Team</Link>
            <Link href="/#review" className="hover:text-blue-600 transition-colors">Review</Link>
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

      <main className="flex-1">
        <section className="bg-gradient-to-r from-blue-600 to-blue-400 text-white py-20 text-center">
          <div className="container mx-auto px-4 md:px-6">
            <h1 className="text-4xl md:text-5xl font-extrabold">About MoneyHive</h1>
            <p className="mt-4 text-lg md:text-xl">Your Trusted Peer-to-Peer Lending Platform</p>
          </div>
        </section>

        <section className="py-16 md:py-24 bg-white">
          <div className="container mx-auto px-4 md:px-6 max-w-4xl text-center">
            <h2 className="text-3xl font-bold mb-4">Who We Are?</h2>
            <p className="text-lg text-gray-700 leading-relaxed">
              Welcome to <span className="font-semibold text-blue-600">MoneyHive</span> — a smart and secure peer-to-peer lending platform where people can lend money with transparency and trust. We are building a community-driven financial system that connects lenders and borrowers directly, without traditional middlemen.
            </p>
          </div>
        </section>

        <section className="py-16 md:py-24 bg-gray-50">
          <div className="container mx-auto px-4 md:px-6">
            <h2 className="text-3xl font-bold text-center mb-12">Our Mission</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
              <MissionCard title="Reliability">
                Our mission is to make lending simple, transparent, and accessible to everyone. We empower individuals to grow their savings by lending, and help borrowers get quick, fair, and reliable access to funds.
              </MissionCard>
              <MissionCard title="Community & Growth">
                At MoneyHive, our mission is to create a buzzing financial ecosystem where money flows with trust, fairness, and opportunity. We empower lenders to grow their wealth with confidence and give borrowers the support they need to achieve their dreams.
              </MissionCard>
              <MissionCard title="Innovation & Future-Ready">
                Our mission is to blend finance with technology to build India's smartest lending community. With MoneyHive, we aim to make lending not only profitable but also seamless and efficient for everyone involved.
              </MissionCard>
              <MissionCard title="Transparency & Trust">
                Our mission is to redefine lending by making it transparent, secure, and people-driven. At MoneyHive, we connect individuals directly — eliminating unnecessary middlemen and fostering a relationship built on trust.
              </MissionCard>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
