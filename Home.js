import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import axios from 'axios';
import { 
  BookOpen, 
  Target, 
  TrendingUp, 
  Star,
  ArrowRight,
  Users,
  BookMarked
} from 'lucide-react';
import toast from 'react-hot-toast';

const Home = () => {
  const { data: trendingBooks, isLoading: trendingLoading } = useQuery(
    'trendingBooks',
    async () => {
      const response = await axios.get('/api/books/trending');
      return response.data.books;
    },
    {
      onError: () => {
        toast.error('Failed to load trending books');
      }
    }
  );

  const { data: classicBooks, isLoading: classicLoading } = useQuery(
    'classicBooks',
    async () => {
      const response = await axios.get('/api/books/classics');
      return response.data.books;
    },
    {
      onError: () => {
        toast.error('Failed to load classic books');
      }
    }
  );

  const BookCard = ({ book }) => (
    <div className="book-card group cursor-pointer">
      <Link to={`/books/${book._id}`}>
        <div className="relative overflow-hidden">
          {book.coverImage ? (
            <img 
              src={`http://localhost:5000${book.coverImage}`} 
              alt={book.title}
              className="book-cover"
            />
          ) : (
            <div className="w-full h-64 bg-gray-200 flex items-center justify-center">
              <BookOpen className="h-12 w-12 text-gray-400" />
            </div>
          )}
          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300" />
        </div>
        <div className="p-4">
          <h3 className="book-title mb-1">{book.title}</h3>
          <p className="book-author mb-2">by {book.author}</p>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-1">
              <Star className="h-4 w-4 text-yellow-400 fill-current" />
              <span className="text-sm text-gray-600">
                {book.rating.average.toFixed(1)} ({book.rating.count})
              </span>
            </div>
            <span className="text-xs text-gray-500">
              {book.availableCopies > 0 ? `${book.availableCopies} available` : 'Not available'}
            </span>
          </div>
        </div>
      </Link>
    </div>
  );

  const features = [
    {
      icon: BookOpen,
      title: 'Read Free Library Books Online',
      description: 'Access thousands of books from our digital collection anytime, anywhere.',
      color: 'text-blue-600'
    },
    {
      icon: Target,
      title: 'Set a Yearly Reading Goal',
      description: 'Challenge yourself with personalized reading goals and track your progress.',
      color: 'text-green-600'
    },
    {
      icon: BookMarked,
      title: 'Keep Track of Your Favorite Books',
      description: 'Create your personal library with favorites, reading lists, and reviews.',
      color: 'text-purple-600'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Welcome to RVR Library
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-blue-100">
              Your Gateway to Knowledge and Learning
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link 
                to="/books" 
                className="btn bg-white text-blue-600 hover:bg-gray-100 px-8 py-3 text-lg"
              >
                Browse Books
              </Link>
              <Link 
                to="/register" 
                className="btn border-2 border-white text-white hover:bg-white hover:text-blue-600 px-8 py-3 text-lg"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Discover Amazing Features
            </h2>
            <p className="text-lg text-gray-600">
              Everything you need for a great reading experience
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center group">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4 group-hover:bg-blue-50 transition-colors">
                  <feature.icon className={`h-8 w-8 ${feature.color}`} />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trending Books Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Trending Books
              </h2>
              <p className="text-gray-600">
                Discover what's popular in our library
              </p>
            </div>
            <Link 
              to="/books?isTrending=true"
              className="flex items-center text-primary-600 hover:text-primary-700 font-medium"
            >
              View All
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>

          {trendingLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-gray-200 h-64 rounded-lg mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          ) : trendingBooks?.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {trendingBooks.slice(0, 6).map((book) => (
                <BookCard key={book._id} book={book} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No trending books available at the moment.</p>
            </div>
          )}
        </div>
      </section>

      {/* Classic Books Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Classic Books
              </h2>
              <p className="text-gray-600">
                Timeless literature that has shaped generations
              </p>
            </div>
            <Link 
              to="/books?isClassic=true"
              className="flex items-center text-primary-600 hover:text-primary-700 font-medium"
            >
              View All
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>

          {classicLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-gray-200 h-64 rounded-lg mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          ) : classicBooks?.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {classicBooks.slice(0, 6).map((book) => (
                <BookCard key={book._id} book={book} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No classic books available at the moment.</p>
            </div>
          )}
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-primary-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">
              R.V.R. & J.C. College of Engineering Library
            </h2>
            <p className="text-xl text-primary-100">
              Empowering students with knowledge since 1985
            </p>
          </div>
          
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold mb-2">50,000+</div>
              <div className="text-primary-100">Books Collection</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">5,000+</div>
              <div className="text-primary-100">Active Members</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">100+</div>
              <div className="text-primary-100">Digital Resources</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">24/7</div>
              <div className="text-primary-100">Online Access</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
