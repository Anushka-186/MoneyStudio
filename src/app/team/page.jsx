
'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Moon, Search } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import Image from 'next/image';
import placeholderImages from '@/lib/placeholder-images.json';

const teamMembers = [
  {
    name: 'Anjali Gupta',
    description: 'A passionate web developer contributing to both frontend and backend of MoneyHive. Skilled in HTML and TailwindCSS, always ready with creative ideas to improve user experience.',
    image: placeholderImages.team.anjali,
  },
  {
    name: 'Anushka',
    description: 'A passionate web developer contributing to both frontend and backend of MoneyHive. Skilled in HTML and TailwindCSS, always ready with creative ideas to improve user experience.',
    image: placeholderImages.team.anushka,
  },
  {
    name: 'Bhoomi Sharma',
    description: 'A passionate web developer contributing to both frontend and backend of MoneyHive. Skilled in HTML and TailwindCSS, always ready with creative ideas to improve user experience.',
    image: placeholderImages.team.bhoomi,
  },
  {
    name: 'Charanpreet Kaur',
    description: 'A passionate web developer contributing to both frontend and backend of MoneyHive. Skilled in HTML and TailwindCSS, always ready with creative ideas to improve user experience.',
    image: placeholderImages.team.charanpreet,
  },
];

const TeamMemberCard = ({ name, description, image }) => (
  <Card className="bg-white shadow-lg rounded-lg transform hover:-translate-y-1 transition-transform duration-300 text-center p-6">
    <CardContent className="flex flex-col items-center">
      <div className="relative w-32 h-32 mb-4">
        <Image
          src={image.src}
          alt={image.alt}
          width={128}
          height={128}
          className="rounded-full object-cover"
          data-ai-hint={image.aiHint}
        />
      </div>
      <h3 className="text-xl font-bold text-blue-600 mb-2">{name}</h3>
      <p className="text-gray-600 text-sm">{description}</p>
    </CardContent>
  </Card>
);

export default function TeamPage() {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredTeamMembers = teamMembers.filter((member) =>
    member.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 text-gray-800">
      <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-sm border-b">
        <div className="container mx-auto flex h-20 items-center justify-between px-4 md:px-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-md"></div>
            <span className="text-xl font-bold text-gray-900">MoneyHive</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
            <Link href="/get-started" className="hover:text-blue-600 transition-colors">Get Started</Link>
            <Link href="/about" className="hover:text-blue-600 transition-colors">About Us</Link>
            <Link href="/team" className="text-blue-600 font-semibold transition-colors">Team</Link>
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
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Meet Our Team</h2>
            <div className="relative max-w-sm mx-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                type="search"
                placeholder="Search team member..."
                className="pl-10 w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
            {filteredTeamMembers.map((member) => (
              <TeamMemberCard key={member.name} {...member} />
            ))}
          </div>
        </div>
      </main>

      <footer className="bg-gray-900 text-white py-6">
        <div className="container mx-auto px-4 md:px-6 flex justify-between items-center">
          <p className="text-sm">&copy; 2025 MoneyHive. All Rights Reserved.</p>
          <Button variant="ghost" size="icon" className="text-gray-300 hover:bg-gray-800 hover:text-white">
            <Moon className="h-5 w-5" />
            <span className="sr-only">Toggle theme</span>
          </Button>
        </div>
      </footer>
    </div>
  );
}
