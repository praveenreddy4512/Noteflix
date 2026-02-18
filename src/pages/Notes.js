// import React, { useState, useEffect } from 'react';
// import { Link } from 'react-router-dom';
// import axios from 'axios';

// const Notes = () => {
//   const [notes, setNotes] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [filters, setFilters] = useState({
//     search: '',
//     subject: '',
//     semester: '',
//     branch: '',
//     categoryId: '',
//     sortBy: 'createdAt',
//     sortOrder: 'desc'
//   });
//   const [categories, setCategories] = useState([]);
//   const [subjects, setSubjects] = useState([]);
//   const [semesters, setSemesters] = useState([]);
//   const [branches, setBranches] = useState([]);
//   const [pagination, setPagination] = useState({
//     currentPage: 1,
//     totalPages: 1,
//     total: 0
//   });

//   useEffect(() => {
//     fetchFilterData();
//     fetchNotes();
//   }, [filters, pagination.currentPage]);

//   const fetchFilterData = async () => {
//     try {
//       const [subjectsRes, semestersRes, branchesRes, categoriesRes] = await Promise.all([
//         axios.get('/api/categories/data/subjects'),
//         axios.get('/api/categories/data/semesters'),
//         axios.get('/api/categories/data/branches'),
//         axios.get('/api/admin/categories/dropdown')
//       ]);

//       setSubjects(subjectsRes.data);
//       setSemesters(semestersRes.data);
//       setBranches(branchesRes.data);
//       setCategories(categoriesRes.data.categories);
//     } catch (error) {
//       console.error('Error fetching filter data:', error);
//     }
//   };

//   const fetchNotes = async () => {
//     try {
//       setLoading(true);
//       const params = {
//         ...filters,
//         page: pagination.currentPage,
//         limit: 12
//       };

//       const response = await axios.get('/api/notes', { params });
//       setNotes(response.data.notes);
//       setPagination({
//         currentPage: response.data.currentPage,
//         totalPages: response.data.totalPages,
//         total: response.data.total
//       });
//     } catch (error) {
//       console.error('Error fetching notes:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleFilterChange = (key, value) => {
//     setFilters(prev => ({ ...prev, [key]: value }));
//     setPagination(prev => ({ ...prev, currentPage: 1 }));
//   };

//   const handlePageChange = (page) => {
//     setPagination(prev => ({ ...prev, currentPage: page }));
//   };

//   const clearFilters = () => {
//     setFilters({
//       search: '',
//       subject: '',
//       semester: '',
//       branch: '',
//       categoryId: '',
//       sortBy: 'createdAt',
//       sortOrder: 'desc'
//     });
//     setPagination(prev => ({ ...prev, currentPage: 1 }));
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 py-8">
//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//         {/* Header */}
//         <div className="mb-8">
//           <h1 className="text-3xl font-bold text-gray-900 mb-2">
//             Browse Notes 📚
//           </h1>
//           <p className="text-gray-600">
//             Discover and download study materials from fellow students
//           </p>
          
//           {/* Search & Filter Section */}
//           <div className="mt-6 space-y-4">
//             <div className="relative">
//               <input
//                 type="text"
//                 placeholder="Search notes by title, description, or tags..."
//                 value={filters.search}
//                 onChange={(e) => handleFilterChange('search', e.target.value)}
//                 className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//               />
//               <span className="absolute right-3 top-2 text-gray-400">🔍</span>
//             </div>

//             <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
//               <select
//                 value={filters.categoryId}
//                 onChange={(e) => handleFilterChange('categoryId', e.target.value)}
//                 className="form-select block w-full mt-1 rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
//               >
//                 <option value="">All Categories</option>
//                 {categories.map((category) => (
//                   <option key={category.value} value={category.value}>
//                     {category.label}
//                   </option>
//                 ))}
//               </select>

//               <select
//                 value={filters.subject}
//                 onChange={(e) => handleFilterChange('subject', e.target.value)}
//                 className="form-select block w-full mt-1 rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
//               >
//                 <option value="">All Subjects</option>
//                 {subjects.map((subject) => (
//                   <option key={subject} value={subject}>
//                     {subject}
//                   </option>
//                 ))}
//               </select>

//               <select
//                 value={filters.semester}
//                 onChange={(e) => handleFilterChange('semester', e.target.value)}
//                 className="form-select block w-full mt-1 rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
//               >
//                 <option value="">All Semesters</option>
//                 {semesters.map((semester) => (
//                   <option key={semester} value={semester}>
//                     {semester}
//                   </option>
//                 ))}
//               </select>

//               <select
//                 value={filters.sortBy}
//                 onChange={(e) => handleFilterChange('sortBy', e.target.value)}
//                 className="form-select block w-full mt-1 rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
//               >
//                 <option value="createdAt">Sort by Date</option>
//                 <option value="upvotes">Sort by Upvotes</option>
//                 <option value="downloads">Sort by Downloads</option>
//               </select>

//               <select
//                 value={filters.sortOrder}
//                 onChange={(e) => handleFilterChange('sortOrder', e.target.value)}
//                 className="form-select block w-full mt-1 rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
//               >
//                 <option value="desc">Descending</option>
//                 <option value="asc">Ascending</option>
//               </select>
//             </div>

//             <div className="flex justify-end">
//               <button
//                 onClick={clearFilters}
//                 className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400"
//               >
//                 Clear Filters
//               </button>
//             </div>
//           </div>
//         </div>

//         {/* Search and Filters */}
//         <div className="card mb-8">
//           <div className="card-header">
//             <h2 className="card-title">Search & Filter</h2>
//           </div>
          
//           {/* Search Bar */}
//           <div className="search-container mb-6">
//             <div className="relative">
//               <div className="search-icon">
//                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
//                 </svg>
//               </div>
//               <input
//                 type="text"
//                 placeholder="Search notes by title, description, or tags..."
//                 className="search-input"
//                 value={filters.search}
//                 onChange={(e) => handleFilterChange('search', e.target.value)}
//               />
//             </div>
//           </div>

//           {/* Filters */}
//           <div className="filter-container">
//             <select
//               className="filter-select"
//               value={filters.subject}
//               onChange={(e) => handleFilterChange('subject', e.target.value)}
//             >
//               <option value="">All Subjects</option>
//               {subjects.map(subject => (
//                 <option key={subject} value={subject}>{subject}</option>
//               ))}
//             </select>

//             <select
//               className="filter-select"
//               value={filters.semester}
//               onChange={(e) => handleFilterChange('semester', e.target.value)}
//             >
//               <option value="">All Semesters</option>
//               {semesters.map(semester => (
//                 <option key={semester} value={semester}>{semester}</option>
//               ))}
//             </select>

//             <select
//               className="filter-select"
//               value={filters.branch}
//               onChange={(e) => handleFilterChange('branch', e.target.value)}
//             >
//               <option value="">All Branches</option>
//               {branches.map(branch => (
//                 <option key={branch} value={branch}>{branch}</option>
//               ))}
//             </select>

//             <select
//               className="filter-select"
//               value={filters.sortBy}
//               onChange={(e) => handleFilterChange('sortBy', e.target.value)}
//             >
//               <option value="createdAt">Sort by Date</option>
//               <option value="upvotes">Sort by Upvotes</option>
//               <option value="downloads">Sort by Downloads</option>
//               <option value="views">Sort by Views</option>
//             </select>

//             <select
//               className="filter-select"
//               value={filters.sortOrder}
//               onChange={(e) => handleFilterChange('sortOrder', e.target.value)}
//             >
//               <option value="desc">Descending</option>
//               <option value="asc">Ascending</option>
//             </select>

//             <button
//               onClick={clearFilters}
//               className="btn btn-secondary"
//             >
//               Clear Filters
//             </button>
//           </div>
//         </div>

//         {/* Results Count */}
//         <div className="mb-6">
//           <p className="text-gray-600">
//             Showing {notes.length} of {pagination.total} notes
//           </p>
//         </div>

//         {/* Notes Grid */}
//         {loading ? (
//           <div className="flex justify-center py-12">
//             <div className="spinner"></div>
//           </div>
//         ) : notes.length > 0 ? (
//           <>
//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
//               {notes.map((note) => (
//                 <div key={note._id} className="note-card">
//                   <div className="p-6">
//                     <div className="flex justify-between items-start mb-3">
//                       <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
//                         {note.title}
//                       </h3>
//                       <div className="flex items-center space-x-1 text-sm text-gray-500 ml-2">
//                         <span>👍 {note.upvotes}</span>
//                       </div>
//                     </div>
                    
//                     <p className="text-gray-600 text-sm mb-4 line-clamp-3">
//                       {note.description}
//                     </p>

//                     <div className="flex flex-wrap gap-2 mb-4">
//                       <span className="tag tag-subject">{note.subject}</span>
//                       <span className="tag tag-semester">{note.semester}</span>
//                       <span className="tag tag-branch">{note.branch}</span>
//                     </div>

//                     {note.tags && note.tags.length > 0 && (
//                       <div className="flex flex-wrap gap-1 mb-4">
//                         {note.tags.slice(0, 3).map((tag, index) => (
//                           <span key={index} className="tag">{tag}</span>
//                         ))}
//                         {note.tags.length > 3 && (
//                           <span className="tag">+{note.tags.length - 3} more</span>
//                         )}
//                       </div>
//                     )}

//                     <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
//                       <div className="flex items-center space-x-4">
//                         <span>📥 {note.downloads}</span>
//                         <span>👁️ {note.views}</span>
//                         <span>💬 {note.comments?.length || 0}</span>
//                       </div>
//                       <span>{new Date(note.createdAt).toLocaleDateString()}</span>
//                     </div>

//                     <div className="flex items-center justify-between">
//                       <div className="flex items-center space-x-2">
//                         <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-semibold">
//                           {note.author.name.charAt(0).toUpperCase()}
//                         </div>
//                         <span className="text-sm text-gray-600">{note.author.name}</span>
//                       </div>
//                       <Link
//                         to={`/notes/${note._id}`}
//                         className="btn btn-primary text-sm"
//                       >
//                         View Details
//                       </Link>
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>

//             {/* Pagination */}
//             {pagination.totalPages > 1 && (
//               <div className="flex justify-center items-center space-x-2">
//                 <button
//                   onClick={() => handlePageChange(pagination.currentPage - 1)}
//                   disabled={pagination.currentPage === 1}
//                   className="btn btn-outline"
//                 >
//                   Previous
//                 </button>
                
//                 {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(page => (
//                   <button
//                     key={page}
//                     onClick={() => handlePageChange(page)}
//                     className={`btn ${page === pagination.currentPage ? 'btn-primary' : 'btn-outline'}`}
//                   >
//                     {page}
//                   </button>
//                 ))}
                
//                 <button
//                   onClick={() => handlePageChange(pagination.currentPage + 1)}
//                   disabled={pagination.currentPage === pagination.totalPages}
//                   className="btn btn-outline"
//                 >
//                   Next
//                 </button>
//               </div>
//             )}
//           </>
//         ) : (
//           <div className="text-center py-12">
//             <div className="text-6xl mb-4">📚</div>
//             <h3 className="text-xl font-semibold text-gray-900 mb-2">No notes found</h3>
//             <p className="text-gray-600 mb-6">
//               Try adjusting your search criteria or upload the first note for this category.
//             </p>
//             <Link to="/upload" className="btn btn-primary">
//               Upload Note
//             </Link>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default Notes;

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Notes = () => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    subject: '',
    semester: '',
    branch: '',
    categoryId: '',
    sortBy: 'createdAt',
    sortOrder: 'desc'
  });
  const [categories, setCategories] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [branches, setBranches] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    total: 0
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchFilterData();
  }, []);

  useEffect(() => {
    validateFiltersAndFetch();
  }, [filters, pagination.currentPage]);

  // ✅ Validation Function
  const validateFiltersAndFetch = () => {
    const newErrors = {};

    // Only allow alphanumeric and spaces for search text
    if (filters.search && !/^[a-zA-Z0-9\s.,'-]*$/.test(filters.search)) {
      newErrors.search = 'Search field contains invalid characters.';
    }

    // Prevent symbols in subject, semester, branch
    ['subject', 'semester', 'branch'].forEach((key) => {
      if (filters[key] && !/^[a-zA-Z0-9\s.,'-]*$/.test(filters[key])) {
        newErrors[key] = `${key.charAt(0).toUpperCase() + key.slice(1)} contains invalid characters.`;
      }
    });

    setErrors(newErrors);

    // Only fetch if no validation errors
    if (Object.keys(newErrors).length === 0) {
      fetchNotes();
    } else {
      setNotes([]); // Clear results when invalid input
    }
  };

  const fetchFilterData = async () => {
    try {
      const [subjectsRes, semestersRes, branchesRes, categoriesRes] = await Promise.all([
        axios.get('/api/categories/data/subjects'),
        axios.get('/api/categories/data/semesters'),
        axios.get('/api/categories/data/branches'),
        axios.get('/api/admin/categories/dropdown')
      ]);

      setSubjects(subjectsRes.data || []);
      setSemesters(semestersRes.data || []);
      setBranches(branchesRes.data || []);
      setCategories(categoriesRes.data?.categories || []);
    } catch (error) {
      console.error('Error fetching filter data:', error);
    }
  };

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.currentPage,
        limit: 12,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder
      };

      // Add non-empty filters
      if (filters.search) params.search = filters.search;
      if (filters.subject) params.subject = filters.subject;
      if (filters.semester) params.semester = filters.semester;
      if (filters.branch) params.branch = filters.branch;
      
      // If categoryId is selected, find the category's _id and use it
      if (filters.categoryId) {
        const selectedCategory = categories.find(
          cat => (cat.value || cat.categoryId || cat._id) === filters.categoryId
        );
        console.log('Selected category:', selectedCategory);
        console.log('Category ID from filter:', filters.categoryId);
        if (selectedCategory && selectedCategory._id) {
          params.category = selectedCategory._id;
          console.log('Sending category _id:', selectedCategory._id);
        }
      }

      console.log('API params:', params);
      const response = await axios.get('/api/notes', { params });
      setNotes(response.data.notes);
      setPagination({
        currentPage: response.data.currentPage,
        totalPages: response.data.totalPages,
        total: response.data.total
      });
    } catch (error) {
      console.error('Error fetching notes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, currentPage: page }));
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      subject: '',
      semester: '',
      branch: '',
      categoryId: '',
      sortBy: 'createdAt',
      sortOrder: 'desc'
    });
    setPagination(prev => ({ ...prev, currentPage: 1 }));
    setErrors({});
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Browse Notes 📚
          </h1>
          <p className="text-gray-600">
            Discover and download study materials from fellow students
          </p>

          {/* Search & Filter Section */}
          <div className="mt-6 space-y-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Search notes by title, description, or tags..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.search ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              <span className="absolute right-3 top-2 text-gray-400">🔍</span>
              {errors.search && (
                <p className="text-red-500 text-sm mt-1">{errors.search}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
              {/* Subject dropdown */}
              <div>
                <select
                  value={filters.subject}
                  onChange={(e) => handleFilterChange('subject', e.target.value)}
                  className="form-select block w-full mt-1 rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                >
                  <option value="">All Subjects</option>
                  {subjects.map((subject) => (
                    <option key={subject} value={subject}>
                      {subject}
                    </option>
                  ))}
                </select>
              </div>

              {/* Semester dropdown */}
              <div>
                <select
                  value={filters.semester}
                  onChange={(e) => handleFilterChange('semester', e.target.value)}
                  className="form-select block w-full mt-1 rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                >
                  <option value="">All Semesters</option>
                  {semesters.map((semester) => (
                    <option key={semester} value={semester}>
                      {semester}
                    </option>
                  ))}
                </select>
              </div>

              {/* Branches dropdown */}
              <div>
                <select
                  value={filters.branch}
                  onChange={(e) => handleFilterChange('branch', e.target.value)}
                  className="form-select block w-full mt-1 rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                >
                  <option value="">All Branches</option>
                  {branches.map((branch) => (
                    <option key={branch} value={branch}>
                      {branch}
                    </option>
                  ))}
                </select>
              </div>

              {/* Categories dropdown */}
              <div>
                <select
                  value={filters.categoryId}
                  onChange={(e) => handleFilterChange('categoryId', e.target.value)}
                  className={`form-select block w-full mt-1 rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50 ${
                    errors.categoryId ? 'border-red-500' : ''
                  }`}
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat.value || cat.categoryId || cat._id} value={cat.value || cat.categoryId || cat._id}>
                      {cat.label || cat.name || `${cat.subject} - ${cat.semester}`}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sort By dropdown */}
              <div>
                <select
                  value={filters.sortBy}
                  onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  className="form-select block w-full mt-1 rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                >
                  <option value="createdAt">Sort by Date</option>
                  <option value="upvotes">Sort by Upvotes</option>
                  <option value="downloads">Sort by Downloads</option>
                </select>
              </div>

              {/* Sort Order dropdown */}
              <div>
                <select
                  value={filters.sortOrder}
                  onChange={(e) => handleFilterChange('sortOrder', e.target.value)}
                  className="form-select block w-full mt-1 rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                >
                  <option value="desc">Descending</option>
                  <option value="asc">Ascending</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={clearFilters}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400"
              >
                Clear Filters
              </button>
            </div>
          </div>
        </div>

        {/* Notes Display */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="spinner"></div>
          </div>
        ) : Object.keys(errors).length > 0 ? (
          <div className="text-center text-red-500 py-10">
            Please fix the above validation errors to view results.
          </div>
        ) : notes.length > 0 ? (
          <>
            {/* Results Count */}
            <div className="mb-6">
              <p className="text-gray-600">
                Showing {notes.length} of {pagination.total} notes
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {notes.map((note) => (
                <div key={note._id} className="note-card bg-white rounded-lg shadow-md border border-gray-100">
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="text-lg font-semibold text-gray-900 line-clamp-2 flex-1">
                        {note.title}
                      </h3>
                      <div className="flex items-center space-x-1 text-sm text-gray-500 ml-2">
                        <span>👍</span>
                        <span>{note.upvotes || 0}</span>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-2 mb-3">
                      <span className="tag tag-subject">{note.subject}</span>
                      <span className="tag tag-semester">{note.semester}</span>
                    </div>

                    {note.branch && (
                      <div className="flex flex-wrap gap-2 mb-3">
                        <span className="tag tag-branch">{note.branch}</span>
                      </div>
                    )}

                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                      {note.description}
                    </p>

                    {note.tags && note.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-4">
                        {note.tags.slice(0, 3).map((tag, index) => (
                          <span key={index} className="tag text-xs">{tag}</span>
                        ))}
                        {note.tags.length > 3 && (
                          <span className="tag text-xs">+{note.tags.length - 3} more</span>
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                      <div className="flex items-center space-x-4">
                        <span className="flex items-center space-x-1">
                          <span>👍</span>
                          <span>{note.upvotes || 0}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <span>👁️</span>
                          <span>{note.views || 0}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <span>💬</span>
                          <span>{note.comments?.length || 0}</span>
                        </span>
                      </div>
                      <span className="text-xs">{new Date(note.createdAt).toLocaleDateString()}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                          {note.author?.name?.charAt(0)?.toUpperCase() || 'A'}
                        </div>
                        <span className="text-sm text-gray-600">{note.author?.name || 'Admin'}</span>
                      </div>
                      <Link
                        to={`/notes/${note._id}`}
                        className="btn btn-primary text-sm px-4 py-2"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex justify-center items-center space-x-2">
                <button
                  onClick={() => setPagination(prev => ({ ...prev, currentPage: Math.max(1, prev.currentPage - 1) }))}
                  disabled={pagination.currentPage === 1}
                  className={`btn btn-outline px-4 py-2 ${pagination.currentPage === 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  Previous
                </button>
                
                {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                  const page = i + 1;
                  return (
                    <button
                      key={page}
                      onClick={() => setPagination(prev => ({ ...prev, currentPage: page }))}
                      className={`btn px-4 py-2 ${page === pagination.currentPage ? 'btn-primary' : 'btn-outline'}`}
                    >
                      {page}
                    </button>
                  );
                })}
                
                <button
                  onClick={() => setPagination(prev => ({ ...prev, currentPage: Math.min(prev.totalPages, prev.currentPage + 1) }))}
                  disabled={pagination.currentPage === pagination.totalPages}
                  className={`btn btn-outline px-4 py-2 ${pagination.currentPage === pagination.totalPages ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  Next
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No notes found</h3>
            <p className="text-gray-600 mb-6">
              Try adjusting your search criteria or upload the first note.
            </p>
            <Link to="/upload" className="btn btn-primary">
              Upload Note
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Notes;
