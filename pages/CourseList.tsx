import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, Bookmark, BookmarkCheck } from 'lucide-react';
import { useData } from "../src/context/mockBackendContext";
import { CATEGORIES } from '../constants';
import { CourseLevel } from '../types';

const CourseList = () => {
  const {
    courses,
    savedCourses,
    toggleSaveCourse
  } = useData();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedLevel, setSelectedLevel] = useState<string>('All');
  const [priceFilter, setPriceFilter] = useState<string>('All');
const [loading, setLoading] = useState(false);
if (loading) {
  return (
 <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="flex gap-3">
        <span className="dot dot-1"></span>
        <span className="dot dot-2"></span>
        <span className="dot dot-3"></span>
        <span className="dot dot-4"></span>
      </div>

      <style>
        {`
          .dot {
            width: 12px;
            height: 12px;
            border-radius: 9999px;
            background-color: #bfdbfe; /* light blue */
            animation: dotWave 1.4s ease-in-out infinite;
          }

          .dot-1 { animation-delay: 0s; }
          .dot-2 { animation-delay: 0.15s; }
          .dot-3 { animation-delay: 0.3s; }
          .dot-4 { animation-delay: 0.45s; }

          @keyframes dotWave {
            0% {
              transform: scale(1);
              background-color: #bfdbfe;
            }
            30% {
              transform: scale(1.6);
              background-color: #3b82f6; /* blue */
            }
            60% {
              transform: scale(1);
              background-color: #bfdbfe;
            }
            100% {
              transform: scale(1);
              background-color: #bfdbfe;
            }
          }
        `}
      </style>
    </div>
  );
}
  // Filter logic
  const filteredCourses = useMemo(() => {
    return courses.filter(course => {
      const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || course.category === selectedCategory;
      const matchesLevel = selectedLevel === 'All' || course.level === selectedLevel;
      const matchesPrice =
        priceFilter === 'All' ||
        (priceFilter === 'Free' && course.price === 0) ||
        (priceFilter === 'Paid' && course.price > 0);

      return matchesSearch && matchesCategory && matchesLevel && matchesPrice;
    });
  }, [courses, searchTerm, selectedCategory, selectedLevel, priceFilter]);

  return (
    <div className="bg-gray-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4">

        <h1 className="text-3xl font-bold text-gray-900 mb-8">Browse Courses</h1>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">

          {/* Filters Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-lg shadow-sm">

              <div className="flex items-center mb-4">
                <Filter className="h-5 w-5 text-gray-500 mr-2" />
                <h3 className="text-lg font-medium text-gray-900">Filters</h3>
              </div>

              {/* Category */}
              <div className="mb-6">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Category</h4>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      checked={selectedCategory === 'All'}
                      onChange={() => setSelectedCategory('All')}
                    />
                    <span className="ml-2 text-sm">All</span>
                  </label>

                  {CATEGORIES.map(cat => (
                    <label key={cat} className="flex items-center">
                      <input
                        type="radio"
                        checked={selectedCategory === cat}
                        onChange={() => setSelectedCategory(cat)}
                      />
                      <span className="ml-2 text-sm">{cat}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Level */}
              <div className="mb-6">
                <h4 className="text-sm font-medium">Level</h4>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      checked={selectedLevel === 'All'}
                      onChange={() => setSelectedLevel('All')}
                    />
                    <span className="ml-2 text-sm">All</span>
                  </label>

                  {Object.values(CourseLevel).map(level => (
                    <label key={level} className="flex items-center">
                      <input
                        type="radio"
                        checked={selectedLevel === level}
                        onChange={() => setSelectedLevel(level)}
                      />
                      <span className="ml-2 text-sm">{level}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price */}
              <div>
                <h4 className="text-sm font-medium">Price</h4>
                <div className="space-y-2">
                  {['All', 'Free', 'Paid'].map(price => (
                    <label key={price} className="flex items-center">
                      <input
                        type="radio"
                        checked={priceFilter === price}
                        onChange={() => setPriceFilter(price)}
                      />
                      <span className="ml-2 text-sm">{price}</span>
                    </label>
                  ))}
                </div>
              </div>

            </div>
          </div>

          {/* COURSES GRID */}
          <div className="lg:col-span-3">

            {/* Search bar */}
            <div className="mb-6 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>

              <input
                className="block w-full pl-10 pr-3 py-3 border rounded-lg"
                placeholder="Search courses..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

              {filteredCourses.length > 0 ? (
                filteredCourses.map(course => {
                  const isSaved = savedCourses.some(c => c._id === course._id);

                  return (
                    <div
                      key={course._id}
                      className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition cursor-pointer"
                    >
                      {/* Course Thumbnail */}
                      <Link to={`/courses/${course._id}`}>
                        <div className="relative h-40">
                          <img
                            src={
                              course.thumbnail
                                ? (course.thumbnail.startsWith("http") ? course.thumbnail : `http://localhost:5000${course.thumbnail}`)
                                : "https://via.placeholder.com/300x200"
                            }
                            alt={course.title}
                            className="w-full h-full object-cover"
                          />

                          {/* Save Button */}
                          <button
                            onClick={(e) => {
                              e.preventDefault();  
                              e.stopPropagation();
                              toggleSaveCourse(course._id);
                            }}
                            className="absolute top-3 right-3 p-2 bg-white shadow rounded-full hover:bg-gray-100"
                          >
                            {isSaved ? (
                              <BookmarkCheck className="text-indigo-600 h-5 w-5" />
                            ) : (
                              <Bookmark className="text-gray-400 h-5 w-5" />
                            )}
                          </button>
                        </div>
                      </Link>

                      {/* Course Info */}
                      <div className="p-5 flex flex-col">
                        <div className="text-xs text-indigo-600 font-semibold uppercase tracking-wide mb-1">
                          {course.category}
                        </div>

                        <h3 className="text-lg font-bold text-gray-900 mb-2">{course.title}</h3>

                        <p className="text-sm text-gray-500 mb-4 line-clamp-2 flex-1">
                          {course.description}
                        </p>

                        <div className="mt-auto">
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                              {course.level}
                            </span>

                            <div className="font-bold text-gray-900">
                              {course.price === 0 ? "Free" : `$${course.discountPrice || course.price}`}
                            </div>
                          </div>

                          {/* View Details Button */}
                          <Link
                            to={`/courses/${course._id}`}
                            className="block w-full text-center bg-white border border-indigo-600 text-indigo-600 py-2 rounded-lg font-medium hover:bg-indigo-50 transition"
                          >
                            View Details
                          </Link>

                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="col-span-full text-center text-gray-500">
                  No courses found.
                </div>
              )}

            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default CourseList;
