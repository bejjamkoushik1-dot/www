import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  BookOpen, 
  Calendar, 
  Clock, 
  AlertTriangle,
  TrendingUp,
  Target,
  Heart,
  BookMarked,
  Eye,
  ArrowRight
} from 'lucide-react';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user } = useAuth();

  const { data: transactionsData, isLoading: transactionsLoading } = useQuery(
    'userTransactions',
    async () => {
      const response = await axios.get(`/api/transactions/user/${user.id}`);
      return response.data;
    },
    {
      onError: () => {
        toast.error('Failed to load your transactions');
      }
    }
  );

  const { data: favoritesData, isLoading: favoritesLoading } = useQuery(
    'userFavorites',
    async () => {
      const response = await axios.get(`/api/auth/profile`);
      return response.data.user.favoriteBooks;
    },
    {
      onError: () => {
        toast.error('Failed to load your favorites');
      }
    }
  );

  const activeBorrows = transactionsData?.transactions?.filter(
    t => t.status === 'active' && t.transactionType === 'borrow'
  ) || [];

  const overdueBooks = activeBorrows.filter(
    t => new Date(t.dueDate) < new Date()
  );

  const currentlyReading = favoritesData?.filter(
    book => user?.currentlyReading?.some(id => id._id === book._id)
  ) || [];

  const BookCard = ({ book, action }) => (
    <div className="book-card">
      <Link to={`/books/${book._id}`}>
        <div className="relative overflow-hidden">
          {book.coverImage ? (
            <img 
              src={`http://localhost:5000${book.coverImage}`} 
              alt={book.title}
              className="book-cover h-48"
            />
          ) : (
            <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
              <BookOpen className="h-8 w-8 text-gray-400" />
            </div>
          )}
          <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-20 transition-all duration-300" />
        </div>
        <div className="p-4">
          <h3 className="book-title text-sm mb-1">{book.title}</h3>
          <p className="book-author text-xs mb-2">by {book.author}</p>
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">{book.genre}</span>
            {action && (
              <span className="text-xs font-medium text-primary-600">{action}</span>
            )}
          </div>
        </div>
      </Link>
    </div>
  );

  const StatCard = ({ icon: Icon, title, value, subtitle, color = 'text-blue-600' }) => (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="flex items-center">
        <div className={`p-3 rounded-full ${color.replace('text', 'bg').replace('600', '100')}`}>
          <Icon className={`h-6 w-6 ${color}`} />
        </div>
        <div className="ml-4">
          <p className="text-sm text-gray-600">{title}</p>
          <p className="text-2xl font-semibold text-gray-900">{value}</p>
          {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-gray-600">
            Here's what's happening with your library account today.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            icon={BookOpen}
            title="Books Read"
            value={user?.booksRead || 0}
            subtitle={`Goal: ${user?.readingGoal || 12}`}
            color="text-green-600"
          />
          <StatCard
            icon={Clock}
            title="Active Borrows"
            value={activeBorrows.length}
            subtitle="Currently borrowed"
            color="text-blue-600"
          />
          <StatCard
            icon={AlertTriangle}
            title="Overdue Books"
            value={overdueBooks.length}
            subtitle="Need attention"
            color={overdueBooks.length > 0 ? "text-red-600" : "text-green-600"}
          />
          <StatCard
            icon={Heart}
            title="Favorites"
            value={favoritesData?.length || 0}
            subtitle="Saved books"
            color="text-purple-600"
          />
        </div>

        {/* Reading Progress */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Reading Progress</h2>
            <Link to="/profile" className="text-primary-600 hover:text-primary-700 text-sm">
              Edit Goal
            </Link>
          </div>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Annual Reading Goal</span>
                <span className="text-sm font-medium">
                  {user?.booksRead || 0} / {user?.readingGoal || 12} books
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="bg-gradient-to-r from-primary-500 to-primary-600 h-3 rounded-full transition-all duration-500"
                  style={{ 
                    width: `${Math.min(((user?.booksRead || 0) / (user?.readingGoal || 12)) * 100, 100)}%` 
                  }}
                ></div>
              </div>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">
                {((user?.booksRead || 0) / (user?.readingGoal || 12) * 100).toFixed(0)}% Complete
              </span>
              <span className="text-gray-600">
                {new Date().getFullYear()}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Current Borrowed Books */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Current Borrowed Books</h2>
              <Link to="/books" className="text-primary-600 hover:text-primary-700 text-sm">
                Browse More
              </Link>
            </div>
            
            {transactionsLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="flex items-center space-x-4">
                      <div className="bg-gray-200 h-12 w-12 rounded"></div>
                      <div className="flex-1">
                        <div className="h-4 bg-gray-200 rounded mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : activeBorrows.length > 0 ? (
              <div className="space-y-4">
                {activeBorrows.map((transaction) => (
                  <div key={transaction._id} className="flex items-center space-x-4 p-3 border rounded-lg">
                    {transaction.book.coverImage ? (
                      <img 
                        src={`http://localhost:5000${transaction.book.coverImage}`} 
                        alt={transaction.book.title}
                        className="h-12 w-12 object-cover rounded"
                      />
                    ) : (
                      <div className="h-12 w-12 bg-gray-200 rounded flex items-center justify-center">
                        <BookOpen className="h-6 w-6 text-gray-400" />
                      </div>
                    )}
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{transaction.book.title}</h4>
                      <p className="text-sm text-gray-600">
                        Due: {new Date(transaction.dueDate).toLocaleDateString()}
                      </p>
                      {new Date(transaction.dueDate) < new Date() && (
                        <p className="text-xs text-red-600 font-medium">Overdue</p>
                      )}
                    </div>
                    <Link 
                      to={`/books/${transaction.book._id}`}
                      className="text-primary-600 hover:text-primary-700"
                    >
                      <Eye className="h-5 w-5" />
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">No books currently borrowed</p>
                <Link to="/books" className="btn btn-primary">
                  Browse Books
                </Link>
              </div>
            )}
          </div>

          {/* Currently Reading */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Currently Reading</h2>
              <Link to="/books" className="text-primary-600 hover:text-primary-700 text-sm">
                Browse More
              </Link>
            </div>
            
            {favoritesLoading ? (
              <div className="grid grid-cols-3 gap-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="bg-gray-200 h-32 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded"></div>
                  </div>
                ))}
              </div>
            ) : currentlyReading.length > 0 ? (
              <div className="grid grid-cols-3 gap-4">
                {currentlyReading.slice(0, 3).map((book) => (
                  <BookCard key={book._id} book={book} />
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <BookMarked className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">No books in your reading list</p>
                <Link to="/books" className="btn btn-outline">
                  Find Books
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link 
              to="/books" 
              className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center">
                <BookOpen className="h-5 w-5 text-primary-600 mr-3" />
                <span className="font-medium">Browse Books</span>
              </div>
              <ArrowRight className="h-4 w-4 text-gray-400" />
            </Link>
            
            <Link 
              to="/profile" 
              className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center">
                <Target className="h-5 w-5 text-primary-600 mr-3" />
                <span className="font-medium">Update Reading Goal</span>
              </div>
              <ArrowRight className="h-4 w-4 text-gray-400" />
            </Link>
            
            <Link 
              to="/books?isTrending=true" 
              className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center">
                <TrendingUp className="h-5 w-5 text-primary-600 mr-3" />
                <span className="font-medium">Trending Books</span>
              </div>
              <ArrowRight className="h-4 w-4 text-gray-400" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
