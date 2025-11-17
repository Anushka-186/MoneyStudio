
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Star, MessageSquare, Rocket, Moon } from 'lucide-react';
import Image from 'next/image';
import placeholderImages from '@/lib/placeholder-images.json';

const initialReviews = [
  {
    name: 'Rohan Sharma',
    rating: 5,
    review: 'MoneyHive has been a game-changer for my small business! The interface is clean, and tracking loans is so much easier now. Highly recommended!',
    avatar: placeholderImages.reviews.user1,
  },
  {
    name: 'Priya Mehta',
    rating: 4,
    review: 'A very solid and reliable app. It has helped me stay organized with the personal loans I\'ve given out. The daily reminders are a great feature.',
    avatar: placeholderImages.reviews.user2,
  },
  {
    name: 'Amit Patel',
    rating: 5,
    review: 'Simple, effective, and does exactly what it promises. Exporting reports is a breeze. Great tool for anyone managing multiple small loans.',
    avatar: placeholderImages.reviews.user3,
  },
];

const StarRating = ({ rating }) => (
  <div className="flex items-center">
    {[...Array(5)].map((_, i) => (
      <Star
        key={i}
        className={`h-5 w-5 ${i < rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
      />
    ))}
  </div>
);

const ReviewCard = ({ name, rating, review, avatar }) => (
  <Card className="bg-white shadow-md">
    <CardContent className="p-6">
      <div className="flex items-center mb-4">
        <Image
            src={avatar.src}
            alt={avatar.alt}
            width={48}
            height={48}
            className="rounded-full mr-4"
            data-ai-hint={avatar.aiHint}
        />
        <div>
          <h4 className="font-semibold text-gray-800">{name}</h4>
          <StarRating rating={rating} />
        </div>
      </div>
      <p className="text-gray-600">{review}</p>
    </CardContent>
  </Card>
);

export default function ReviewPage() {
  const [reviews, setReviews] = useState(initialReviews);
  const [newReview, setNewReview] = useState({ name: '', rating: '5', review: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewReview({ ...newReview, [name]: value });
  };

  const handleRatingChange = (value) => {
    setNewReview({ ...newReview, rating: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newReview.name || !newReview.review) {
      setError('Please fill out all fields.');
      return;
    }
    setError('');
    setIsSubmitting(true);
    setTimeout(() => {
      const reviewToAdd = {
        ...newReview,
        rating: parseInt(newReview.rating, 10),
        avatar: placeholderImages.reviews.user4,
      };
      setReviews([reviewToAdd, ...reviews]);
      setNewReview({ name: '', rating: '5', review: '' });
      setIsSubmitting(false);
    }, 1000);
  };

  return (
    <div className="flex flex-col min-h-screen bg-blue-50">
       <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-sm border-b">
        <div className="container mx-auto flex h-20 items-center justify-between px-4 md:px-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-md"></div>
            <span className="text-xl font-bold text-gray-900">MoneyHive</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
            <Link href="/get-started" className="hover:text-blue-600 transition-colors">Get Started</Link>
            <Link href="/about" className="hover:text-blue-600 transition-colors">About Us</Link>
            <Link href="/team" className="hover:text-blue-600 transition-colors">Team</Link>
            <Link href="/review" className="text-blue-600 font-semibold transition-colors">Review</Link>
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

      <main className="flex-1 container mx-auto py-12 px-4">
        <div className="text-center mb-12">
            <div className="flex justify-center items-center gap-3 mb-2">
                <MessageSquare className="h-10 w-10 text-blue-600" />
                <h1 className="text-4xl font-extrabold text-gray-800">MoneyHive Reviews</h1>
            </div>
            <p className="text-lg text-gray-600">Your voice matters – share your experience with us</p>
        </div>

        <section id="leave-review" className="mb-16">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">Leave a Review</h2>
          <Card className="max-w-2xl mx-auto shadow-lg">
            <CardContent className="p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Your Name</label>
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    placeholder="Enter your name"
                    value={newReview.name}
                    onChange={handleInputChange}
                    className="bg-gray-50"
                  />
                </div>
                <div>
                  <label htmlFor="rating" className="block text-sm font-medium text-gray-700 mb-1">Rating</label>
                  <Select value={newReview.rating} onValueChange={handleRatingChange}>
                    <SelectTrigger className="bg-gray-50">
                      <SelectValue placeholder="Select a rating" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">★★★★★ Excellent</SelectItem>
                      <SelectItem value="4">★★★★☆ Great</SelectItem>
                      <SelectItem value="3">★★★☆☆ Good</SelectItem>
                      <SelectItem value="2">★★☆☆☆ Fair</SelectItem>
                      <SelectItem value="1">★☆☆☆☆ Poor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label htmlFor="review" className="block text-sm font-medium text-gray-700 mb-1">Your Review</label>
                  <Textarea
                    id="review"
                    name="review"
                    placeholder="Write your review..."
                    rows={4}
                    value={newReview.review}
                    onChange={handleInputChange}
                    className="bg-gray-50"
                  />
                </div>
                {error && <p className="text-sm text-red-600">{error}</p>}
                <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-lg py-6" disabled={isSubmitting}>
                    <Rocket className="mr-2 h-5 w-5" />
                    {isSubmitting ? 'Submitting...' : 'Submit Review'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </section>

        <section id="what-people-say">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">What People Say</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {reviews.map((item, index) => (
              <ReviewCard key={index} {...item} />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
