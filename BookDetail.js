import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  BookOpen, 
  Star, 
  Calendar, 
  User, 
  Library,
  Heart,
  BookMarked,
  Share2,
  Download,
  Eye,
  Clock,
  MapPin,
  ArrowLeft,
  Plus
} from 'lucide-react';
import toast from 'react-hot-toast';

const BookDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('details');
  const [reviewForm, setReviewForm] = useState({ rating: 5, review: '' });

  const { data: bookData, isLoading, error } = useQuery(
    ['book', id],
    async () => {
      const response = await axios.get(`/api/books/${id}`);
      return response.data;
    },
    {
      onError: () => {
        toast.error('Failed to load book details');
      }
    }
  );

  const borrowMutation = useMutation(
    async (bookId) => {
      const response = await axios.post('/api/transactions/borrow', { bookId });
      return response.data;
    },
    {
      onSuccess: () => {
        toast.success('Book borrowed successfully!');
        queryClient.invalidateQueries(['book', id]);
        queryClient.invalidateQueries('userTransactions');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to borrow book');
      }
    }
  );

  const reserveMutation = useMutation(
    async (bookId) => {
      const response = await axios.post('/api/transactions/reserve', { bookId });
      return response.data;
    },
    {
      onSuccess: () => {
        toast.success('Book reserved successfully!');
        queryClient.invalidateQueries(['book', id]);
        queryClient.invalidateQueries('userTransactions');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to reserve book');
      }
    }
  );

  const favoriteMutation = useMutation(
    async (bookId) => {
      const response = await axios.post(`/api/users/${user.id}/favorites/${bookId}`);
      return response.data;
    },
    {
      onSuccess: () => {
        toast.success('Added to favorites!');
        queryClient.invalidateQueries(['book', id]);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to add to favorites');
      }
    }
  );

  const reviewMutation = useMutation(
    async (reviewData) => {
      const response = await axios.post(`/api/books/${id}/reviews`, reviewData);
      return response.data;
    },
    {
      onSuccess: () => {
        toast.success('Review added successfully!');
        setReviewForm({ rating: 5, review: '' });
        queryClient.invalidateQueries(['book', id]);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to add review');
      }
    }
  );

  const handleBorrow = () => {
    if (!isAuthenticated) {
      toast.error('Please login to borrow books');
      navigate('/login');
      return;
    }
    borrowMutation.mutate(id);
  };

  const handleReserve = () => {
    if (!isAuthenticated) {
      toast.error('Please login to reserve books');
      navigate('/login');
      return;
    }
    reserveMutation.mutate(id);
  };

  const handleFavorite = () => {
    if (!isAuthenticated) {
      toast.error('Please login to add favorites');
      navigate('/login');
      return;
    }
    favoriteMutation.mutate(id);
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (reviewForm.review.trim().length < 10) {
      toast.error('Review must be at least 10 characters long');
      return;
    }
    reviewMutation.mutate(reviewForm);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error || !bookData?.book) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Book not found</p>
        </div>
      </div>
    );
  }

  const book = bookData.book;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Books
        </button>

        {/* Book Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Book Cover */}
            <div className="md:col-span-1">
              {book.coverImage ? (
                <img 
                  src={`http://localhost:5000${book.coverImage}`} 
                  alt={book.title}
                  className="w-full rounded-lg shadow-md"
                />
              ) : (
                <div className="w-full h-96 bg-gray-200 rounded-lg flex items-center justify-center">
                  <BookOpen className="h-24 w-24 text-gray-400" />
                </div>
              )}
            </div>

            {/* Book Info */}
            <div className="md:col-span-2">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{book.title}</h1>
                  <p className="text-xl text-gray-600 mb-4">by {book.author}</p>
                </div>
                <button
                  onClick={handleFavorite}
                  className="p-2 rounded-full hover:bg-gray-100"
                >
                  <Heart className="h-6 w-6 text-gray-400 hover:text-red-500" />
                </button>
              </div>

              {/* Rating */}
              <div className="flex items-center mb-4">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-5 w-5 ${
                        i < Math.floor(book.rating.average)
                          ? 'text-yellow-400 fill-current'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="ml-2 text-gray-600">
                  {book.rating.average.toFixed(1)} ({book.rating.count} reviews)
                </span>
              </div>

              {/* Book Details */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="flex items-center text-gray-600">
                  <Calendar className="h-4 w-4 mr-2" />
                  {book.publicationYear}
                </div>
                <div className="flex items-center text-gray-600">
                  <BookOpen className="h-4 w-4 mr-2" />
                  {book.pages} pages
                </div>
                <div className="flex items-center text-gray-600">
                  <Library className="h-4 w-4 mr-2" />
                  {book.genre}
                </div>
                <div className="flex items-center text-gray-600">
                  <MapPin className="h-4 w-4 mr-2" />
                  {book.location.section}, Shelf {book.location.shelf}
                </div>
              </div>

              {/* Availability */}
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Availability</p>
                    <p className="text-lg font-semibold">
                      {book.availableCopies > 0 ? (
                        <span className="text-green-600">
                          {book.availableCopies} of {book.totalCopies} copies available
                        </span>
                      ) : (
                        <span className="text-red-600">Currently unavailable</span>
                      )}
                    </p>
                  </div>
                  <div className="space-x-2">
                    {book.availableCopies > 0 ? (
                      <button
                        onClick={handleBorrow}
                        disabled={borrowMutation.isLoading}
                        className="btn btn-primary"
                      >
                        {borrowMutation.isLoading ? 'Processing...' : 'Borrow Book'}
                      </button>
                    ) : (
                      <button
                        onClick={handleReserve}
                        disabled={reserveMutation.isLoading}
                        className="btn btn-outline"
                      >
                        {reserveMutation.isLoading ? 'Processing...' : 'Join Waitlist'}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <h3 className="text-lg font-semibold mb-2">Description</h3>
                <p className="text-gray-600 leading-relaxed">{book.description}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="border-b">
            <nav className="flex space-x-8 px-6">
              {['details', 'reviews'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'details' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold mb-4">Publication Details</h3>
                  <dl className="space-y-2">
                    <div className="flex justify-between">
                      <dt className="text-gray-600">Publisher:</dt>
                      <dd className="font-medium">{book.publisher}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-gray-600">Edition:</dt>
                      <dd className="font-medium">{book.edition}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-gray-600">Language:</dt>
                      <dd className="font-medium">{book.language}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-gray-600">ISBN:</dt>
                      <dd className="font-medium">{book.isbn}</dd>
                    </div>
                  </dl>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4">Library Information</h3>
                  <dl className="space-y-2">
                    <div className="flex justify-between">
                      <dt className="text-gray-600">Total Copies:</dt>
                      <dd className="font-medium">{book.totalCopies}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-gray-600">Available:</dt>
                      <dd className="font-medium">{book.availableCopies}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-gray-600">Location:</dt>
                      <dd className="font-medium">
                        Section {book.location.section}, Shelf {book.location.shelf}, Rack {book.location.rack}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-gray-600">Reference Only:</dt>
                      <dd className="font-medium">{book.isReferenceOnly ? 'Yes' : 'No'}</dd>
                    </div>
                  </dl>
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div>
                {/* Add Review Form */}
                {isAuthenticated && (
                  <div className="mb-8">
                    <h3 className="text-lg font-semibold mb-4">Write a Review</h3>
                    <form onSubmit={handleReviewSubmit} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Rating
                        </label>
                        <div className="flex items-center space-x-2">
                          {[1, 2, 3, 4, 5].map((rating) => (
                            <button
                              key={rating}
                              type="button"
                              onClick={() => setReviewForm(prev => ({ ...prev, rating }))}
                              className="focus:outline-none"
                            >
                              <Star
                                className={`h-6 w-6 ${
                                  rating <= reviewForm.rating
                                    ? 'text-yellow-400 fill-current'
                                    : 'text-gray-300'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Your Review
                        </label>
                        <textarea
                          value={reviewForm.review}
                          onChange={(e) => setReviewForm(prev => ({ ...prev, review: e.target.value }))}
                          rows={4}
                          className="input"
                          placeholder="Share your thoughts about this book..."
                          minLength="10"
                          maxLength="1000"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={reviewMutation.isLoading}
                        className="btn btn-primary"
                      >
                        {reviewMutation.isLoading ? 'Submitting...' : 'Submit Review'}
                      </button>
                    </form>
                  </div>
                )}

                {/* Reviews List */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">
                    Reviews ({book.reviews?.length || 0})
                  </h3>
                  {book.reviews?.length > 0 ? (
                    <div className="space-y-4">
                      {book.reviews.map((review) => (
                        <div key={review._id} className="border-b pb-4">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-2">
                              <span className="font-medium">{review.user.name}</span>
                              <div className="flex">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`h-4 w-4 ${
                                      i < review.rating
                                        ? 'text-yellow-400 fill-current'
                                        : 'text-gray-300'
                                    }`}
                                  />
                                ))}
                              </div>
                            </div>
                            <span className="text-sm text-gray-500">
                              {new Date(review.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-gray-600">{review.review}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-600">No reviews yet. Be the first to review this book!</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookDetail;
