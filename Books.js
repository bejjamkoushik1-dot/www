import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from 'react-query';
import axios from 'axios';
import { 
  Search, 
  Filter, 
  BookOpen, 
  Star,
  Calendar,
  User,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal
} from 'lucide-react';
import toast from 'react-hot-toast';

const Books = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    genre: searchParams.get('genre') || '',
    isTrending: searchParams.get('isTrending') === 'true',
    isClassic: searchParams.get('isClassic') === 'true'
  });
  const [showFilters, setShowFilters] = useState(false);

  const { data: booksData, isLoading, error } = useQuery(
    ['books', currentPage, filters],
    async () => {
      const params = new URLSearchParams({
        page: currentPage,
        limit: 20,
        ...filters
      });
      
      // Remove empty filters
      Object.keys(filters).forEach(key => {
        if (filters[key] === '' || filters[key] === false) {
          params.delete(key);
        }
      });

      const response = await axios.get(`/api/books?${params}`);
      return response.data;
    },
    {
      keepPreviousData: true,
      onError: () => {
        toast.error('Failed to load books');
      }
    }
  );

  useEffect(() => {
    // Update URL when filters change
    const params = new URLSearchParams();
    Object.keys(filters).forEach(key => {
      if (filters[key] !== '' && filters[key] !== false) {
        params.set(key, filters[key]);
      }
    });
    setSearchParams(params);
    setCurrentPage(1); // Reset to first page when filters change
  }, [filters, setSearchParams]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    handleFilterChange('search', e.target.search.value);
  };

  const BookCard = ({ book }) => (
    <div className="book-card group">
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
        {book.isTrending && (
          <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded text-xs font-semibold">
            Trending
          </div>
        )}
        {book.isClassic && (
          <div className="absolute top-2 right-2 bg-amber-500 text-white px-2 py-1 rounded text-xs font-semibold">
            Classic
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="book-title mb-1">{book.title}</h3>
        <p className="book-author mb-2">by {book.author}</p>
        <div className="flex items-center justify-between mb-2">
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
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>{book.genre}</span>
          <span>{book.publicationYear}</span>
        </div>
      </div>
    </div>
  );

  const genres = [
    'Fiction', 'Non-Fiction', 'Science', 'Technology', 'Engineering', 
    'Mathematics', 'Literature', 'History', 'Biography', 'Reference', 'Textbook'
  ];

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Failed to load books. Please try again.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Browse Books</h1>
          <p className="text-gray-600">Discover your next great read from our collection</p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <form onSubmit={handleSearch} className="mb-4">
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  name="search"
                  defaultValue={filters.search}
                  placeholder="Search books, authors, ISBN..."
                  className="input pl-10"
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Search
              </button>
              <button
                type="button"
                onClick={() => setShowFilters(!showFilters)}
                className="btn btn-outline"
              >
                <SlidersHorizontal className="h-4 w-4 mr-2" />
                Filters
              </button>
            </div>
          </form>

          {/* Filters Panel */}
          {showFilters && (
            <div className="border-t pt-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Genre
                  </label>
                  <select
                    value={filters.genre}
                    onChange={(e) => handleFilterChange('genre', e.target.value)}
                    className="input"
                  >
                    <option value="">All Genres</option>
                    {genres.map(genre => (
                      <option key={genre} value={genre}>{genre}</option>
                    ))}
                  </select>
                </div>
                
                <div className="flex items-end space-x-4">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={filters.isTrending}
                      onChange={(e) => handleFilterChange('isTrending', e.target.checked)}
                      className="mr-2"
                    />
                    <span className="text-sm text-gray-700">Trending Only</span>
                  </label>
                  
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={filters.isClassic}
                      onChange={(e) => handleFilterChange('isClassic', e.target.checked)}
                      className="mr-2"
                    />
                    <span className="text-sm text-gray-700">Classics Only</span>
                  </label>
                </div>

                <div className="flex items-end">
                  <button
                    onClick={() => setFilters({ search: '', genre: '', isTrending: false, isClassic: false })}
                    className="btn btn-outline"
                  >
                    Clear Filters
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-gray-600">
            {isLoading ? 'Loading...' : `Showing ${booksData?.books?.length || 0} of ${booksData?.pagination?.total || 0} books`}
          </p>
        </div>

        {/* Books Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 h-64 rounded-lg mb-4"></div>
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-3 bg-gray-200 rounded"></div>
              </div>
            ))}
          </div>
        ) : booksData?.books?.length > 0 ? (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {booksData.books.map((book) => (
                <BookCard key={book._id} book={book} />
              ))}
            </div>

            {/* Pagination */}
            {booksData.pagination.pages > 1 && (
              <div className="flex items-center justify-center space-x-2 mt-8">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="p-2 rounded-md border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                
                <span className="text-sm text-gray-600">
                  Page {currentPage} of {booksData.pagination.pages}
                </span>
                
                <button
                  onClick={() => setCurrentPage(prev => Math.min(booksData.pagination.pages, prev + 1))}
                  disabled={currentPage === booksData.pagination.pages}
                  className="p-2 rounded-md border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12">
            <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No books found</h3>
            <p className="text-gray-600">Try adjusting your search or filters</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Books;
