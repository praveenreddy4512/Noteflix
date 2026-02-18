import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { countWords, validateDescription, sanitizeDescription } from '../utils/descriptionValidation';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    users: { totalUsers: 0, activeUsers: 0, adminUsers: 0, studentUsers: 0 },
    notes: { totalNotes: 0, approvedNotes: 0, pendingNotes: 0, totalUpvotes: 0, totalDownloads: 0 },
    categories: { totalCategories: 0, activeCategories: 0 },
    auth: { totalLogins: 0, successfulLogins: 0, failedLogins: 0, totalSignups: 0 }
  });
  const [reportedNotes, setReportedNotes] = useState([]);
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [authLogs, setAuthLogs] = useState([]);
  const [interactionsList, setInteractionsList] = useState([]);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [showInteractionForm, setShowInteractionForm] = useState(false);
  const [categoryForm, setCategoryForm] = useState({
    categoryId: '',
    name: '',
    description: '',
    subject: '',
    semester: '',
    branch: ''
  });

  const [categoryErrors, setCategoryErrors] = useState({});
  const [categoryServerMessage, setCategoryServerMessage] = useState('');
  const [categoryRawResponse, setCategoryRawResponse] = useState('');
  const categoryIdRef = useRef(null);
  const categoryNameRef = useRef(null);
  const categorySubjectRef = useRef(null);
  const categorySemesterRef = useRef(null);
  const categoryBranchRef = useRef(null);

  const [interactionForm, setInteractionForm] = useState({
    noteId: '',
    userId: '',
    actionType: 'upvote',
    comment: '',
    timestamp: ''
  });

  // Search states for each tab
  const [searchQueries, setSearchQueries] = useState({
    notes: '',
    users: '',
    categories: '',
    interactions: '',
    authLogs: '',
    selectedCategory: ''
  });
  const [searchErrors, setSearchErrors] = useState({});




  // Function to validate search query
  const validateSearch = (query, type) => {
    const errors = {};
    
    // Common validation
    if (query.length > 50) {
      errors[type] = 'Search query cannot exceed 50 characters';
      return errors;
    }

    // Prevent SQL injection like patterns
    if (query.toLowerCase().includes('select') || 
        query.toLowerCase().includes('delete') || 
        query.toLowerCase().includes('update') ||
        query.toLowerCase().includes('insert') ||
        query.includes(';') ||
        query.includes('--')) {
      errors[type] = 'Invalid search characters detected';
      return errors;
    }

    // Type specific validation
    switch (type) {
      case 'users':
        // Only allow alphanumeric, spaces, and @ for email searches
        if (!/^[a-zA-Z0-9@. ]*$/.test(query)) {
          errors[type] = 'Only letters, numbers, @, and dots allowed for user search';
        }
        break;
      case 'categories':
        // Only allow letters, numbers, and spaces
        if (!/^[a-zA-Z0-9- ]*$/.test(query)) {
          errors[type] = 'Only letters, numbers, and hyphens allowed for category search';
        }
        break;
      case 'notes':
        // Allow more characters but still sanitize
        if (!/^[a-zA-Z0-9-., ]*$/.test(query)) {
          errors[type] = 'Only letters, numbers, and basic punctuation allowed';
        }
        break;
      case 'interactions':
      case 'authLogs':
        // More restrictive for logs - only allow simple patterns
        if (!/^[a-zA-Z0-9-]*$/.test(query)) {
          errors[type] = 'Only letters and numbers allowed for ID search';
        }
        break;
      default:
        // No additional validation needed for other types
        break;
    }

    return errors;
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get('/api/admin/stats');
        setStats(response.data);
      } catch (error) {
        console.error('Error fetching overview data:', error);
      }
    };
    fetchData();
  }, []);

  // Clear previous category form errors/messages whenever the modal is opened
  useEffect(() => {
    if (showCategoryForm) {
      setCategoryErrors({});
      setCategoryServerMessage('');
      setCategoryForm({ categoryId: '', name: '', description: '', subject: '', semester: '', branch: '' });
    }
  }, [showCategoryForm]);

  // Helper to ensure Authorization header is present for admin requests
  const getAuthHeaders = useCallback(() => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/admin/categories', { headers: getAuthHeaders() });
      setCategories(response.data.categories);
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  const fetchAuthLogs = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/admin/auth-logs', { headers: getAuthHeaders() });
      setAuthLogs(response.data.logs);
    } catch (error) {
      console.error('Error fetching auth logs:', error);
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  const fetchNotes = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/admin/notes', { headers: getAuthHeaders() });
      setNotes(response.data.notes);
    } catch (error) {
      console.error('Error fetching notes:', error);
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  const fetchInteractions = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/interactions/admin', { headers: getAuthHeaders() });
      setInteractionsList(response.data.interactions || []);
    } catch (error) {
      console.error('Error fetching interactions:', error);
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  const fetchReportedNotes = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/notes/admin/reported', { headers: getAuthHeaders() });
      setReportedNotes(response.data);
    } catch (error) {
      console.error('Error fetching reported notes:', error);
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/admin/users', { headers: getAuthHeaders() });
      setUsers(response.data.users);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    const loadTabData = async () => {
      try {
        setLoading(true);
        switch (activeTab) {
          case 'overview': {
            const response = await axios.get('/api/admin/stats', { headers: getAuthHeaders() });
            setStats(response.data);
            break;
          }
          case 'reported': {
            const response = await axios.get('/api/notes/admin/reported', { headers: getAuthHeaders() });
            setReportedNotes(response.data);
            break;
          }
          case 'users': {
            const response = await axios.get('/api/admin/users', { headers: getAuthHeaders() });
            setUsers(response.data.users);
            break;
          }
          case 'categories': {
            const response = await axios.get('/api/admin/categories', { headers: getAuthHeaders() });
            setCategories(response.data.categories);
            break;
          }
          case 'interactions': {
            const response = await axios.get('/api/interactions/admin', { headers: getAuthHeaders() });
            setInteractionsList(response.data.interactions || []);
            break;
          }
          case 'auth-logs': {
            const response = await axios.get('/api/admin/auth-logs', { headers: getAuthHeaders() });
            setAuthLogs(response.data.logs);
            break;
          }
          case 'notes': {
            const response = await axios.get('/api/admin/notes', { headers: getAuthHeaders() });
            setNotes(response.data.notes);
            break;
          }
          default:
            break;
        }
      } catch (error) {
        console.error('Error loading data for tab:', activeTab, error);
      } finally {
        setLoading(false);
      }
    };

    loadTabData();
  }, [activeTab, getAuthHeaders]);



  const handleCreateCategory = async (e) => {
    e.preventDefault();
    // Clear previous errors and messages
    setCategoryErrors({});
    setCategoryServerMessage('');
    setCategoryRawResponse('');
    
    // Client-side validation
    const errors = validateCategoryForm(categoryForm);
    if (Object.keys(errors).length > 0) {
      setCategoryErrors(errors);
      setCategoryServerMessage('Please fix the validation errors');
      // focus the first invalid field so user can see the inline message
      focusFirstCategoryError(errors);
      return;
    }

    try {
      // Sanitize description before sending
      const payload = { ...categoryForm, description: sanitizeDescription(categoryForm.description || '') };
      await axios.post('/api/admin/categories', payload, { headers: getAuthHeaders() });
      setCategoryForm({ categoryId: '', name: '', description: '', subject: '', semester: '', branch: '' });
      setShowCategoryForm(false);
      setCategoryErrors({});
      fetchCategories();
      // Notify other parts of the app (or other tabs) that categories changed
      try {
        localStorage.setItem('categoriesUpdatedAt', Date.now().toString());
        window.dispatchEvent(new Event('categoriesUpdated'));
      } catch (e) {}
    } catch (error) {
      console.error('Error creating category:', error);
      // If server returned validation errors, show them inline in the form
      const resp = error.response?.data;
      const respErrors = resp?.errors;
      if (respErrors && typeof respErrors === 'object') {
        const normalized = {};
        // Normalize keys from server and preserve exact error messages
        Object.keys(respErrors).forEach((k) => {
          const lower = k.toLowerCase();
          const val = respErrors[k];
          if (lower.includes('id')) normalized.categoryId = val;
          else if (lower.includes('name')) normalized.name = val;
          else if (lower.includes('desc')) normalized.description = val;
          else if (lower.includes('subject')) normalized.subject = val;
          else if (lower.includes('semester')) normalized.semester = val;
          else if (lower.includes('branch')) normalized.branch = val;
          else normalized[k] = val; // preserve unknown keys
        });
        setCategoryErrors(normalized);
        setCategoryServerMessage(resp?.message || 'Validation failed');
        // Store raw response for debugging
        try { setCategoryRawResponse(JSON.stringify(resp, null, 2)); } catch (e) { setCategoryRawResponse(String(resp)); }
        // Focus first error field
        focusFirstCategoryError(normalized);
        return;
      }
      // Fallback: show a general error message inline
      setCategoryServerMessage(error.response?.data?.message || error.message || 'An error occurred');
      try { setCategoryRawResponse(JSON.stringify(error.response?.data || error.message || '')); } catch (e) { setCategoryRawResponse(String(error)); }
    }
  };

  const focusFirstCategoryError = (errors) => {
    if (!errors || typeof errors !== 'object') return;
    if (errors.categoryId && categoryIdRef.current) return categoryIdRef.current.focus();
    if (errors.name && categoryNameRef.current) return categoryNameRef.current.focus();
    if (errors.subject && categorySubjectRef.current) return categorySubjectRef.current.focus();
    if (errors.semester && categorySemesterRef.current) return categorySemesterRef.current.focus();
    if (errors.branch && categoryBranchRef.current) return categoryBranchRef.current.focus();
  };

  // Robust getter for category error messages: try several key variants
  const getCategoryError = (field) => {
    if (!categoryErrors || typeof categoryErrors !== 'object') return '';
    const variants = [
      field,
      field.toLowerCase(),
      field.toUpperCase(),
      field.replace(/([A-Z])/g, '_$1').toLowerCase(), // e.g., categoryId -> category_id
    ];
    for (const v of variants) {
      if (categoryErrors[v]) return categoryErrors[v];
    }
    return '';
  };

  // Final resolver: check normalized errors first, then parse raw server response as fallback
  const resolveCategoryError = (field) => {
    const e = getCategoryError(field);
    if (e) return e;
    if (categoryRawResponse) {
      try {
        const parsed = JSON.parse(categoryRawResponse);
        const respErrs = parsed?.errors;
        if (respErrs) {
          // try direct
          if (respErrs[field]) return respErrs[field];
          // try variants
          const lower = field.toLowerCase();
          if (respErrs[lower]) return respErrs[lower];
          const snake = field.replace(/([A-Z])/g, '_$1').toLowerCase();
          if (respErrs[snake]) return respErrs[snake];
        }
      } catch (e) {
        // ignore parse errors
      }
    }
    return '';
  };

  const validateCategoryForm = (form) => {
    const errors = {};
    // Validate required categoryId first
    if (!form.categoryId || !form.categoryId.trim()) {
      errors.categoryId = 'Please enter a Category ID';
      return errors; // Return immediately to show just this error
    }
    
    const id = form.categoryId.trim();
    // Expect pattern like cse-100: lowercase letters, a single hyphen, then digits
    const idPattern = /^[a-z]{2,6}-\d{1,4}$/;
    if (!idPattern.test(id)) {
      errors.categoryId = "Category ID must be like 'cse-100' (lowercase letters, hyphen, digits)";
    }
    if (!form.name || !form.name.trim()) {
      errors.name = 'Category name is required';
    } else if (form.name.trim().length > 15) {
      errors.name = 'Category name must be 15 characters or less';
    }

    // Validate description if present (optional field for categories)
    if (form.description && form.description.trim()) {
      const descErr = validateDescription(form.description, { required: false, maxWords: 150, maxChars: 1500 });
      if (descErr) errors.description = descErr;
    }

    if (!form.subject) {
      errors.subject = 'Subject is required';
    }
    if (!form.semester) {
      errors.semester = 'Semester is required';
    }
    if (!form.branch) {
      errors.branch = 'Branch is required';
    }

    return errors;
  };

  const handleUpdateCategory = async (categoryId, updates) => {
    try {
      await axios.put(`/api/admin/categories/${categoryId}`, updates, { headers: getAuthHeaders() });
      fetchCategories();
    } catch (error) {
      console.error('Error updating category:', error);
    }
  };

  const handleDeleteCategory = async (categoryId) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      try {
        await axios.delete(`/api/admin/categories/${categoryId}`, { headers: getAuthHeaders() });
        fetchCategories();
      } catch (error) {
        console.error('Error deleting category:', error);
      }
    }
  };

  const handleCreateInteraction = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/interactions/admin', interactionForm, { headers: getAuthHeaders() });
      setInteractionForm({ noteId: '', userId: '', actionType: 'upvote', comment: '', timestamp: '' });
      setShowInteractionForm(false);
      fetchInteractions();
    } catch (error) {
      console.error('Error creating interaction:', error);
      alert('Error creating interaction: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleApproveNote = useCallback(async (noteId, approved) => {
    if (!noteId) {
      console.error('Note ID is required');
      return;
    }

    setLoading(true);
    try {
      const resp = await axios.put(`/api/admin/notes/${noteId}/approve`, 
        { approved }, 
        { 
          headers: getAuthHeaders(),
          validateStatus: function (status) {
            return status >= 200 && status < 500; // Handle 4xx errors explicitly
          }
        }
      );

      if (resp.status === 200) {
        window.alert(resp.data?.message || 'Note updated successfully');
        await Promise.all([fetchReportedNotes(), fetchNotes()]);
      } else {
        throw new Error(resp.data?.message || 'Failed to update note status');
      }
    } catch (error) {
      console.error('Error updating note approval:', error);
      window.alert(`Error updating note: ${error.response?.data?.message || error.message}`);
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders, fetchReportedNotes, fetchNotes]);

  const handleDeleteNote = async (noteId) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      try {
        await axios.delete(`/api/admin/notes/${noteId}`, { headers: getAuthHeaders() });
        fetchNotes();
      } catch (error) {
        console.error('Error deleting note:', error);
      }
    }
  };

  const handleUpdateUserRole = async (userId, role) => {
    try {
      await axios.put(`/api/admin/users/${userId}/role`, { role }, { headers: getAuthHeaders() });
      fetchUsers();
    } catch (error) {
      console.error('Error updating user role:', error);
    }
  };

  const handleUpdateUserStatus = async (userId, isActive) => {
    try {
      await axios.put(`/api/admin/users/${userId}/status`, { isActive }, { headers: getAuthHeaders() });
      fetchUsers();
    } catch (error) {
      console.error('Error updating user status:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Admin Panel 🔧
          </h1>
          <p className="text-gray-600">
            Manage the NoteFlix platform and community
          </p>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8 overflow-x-auto">
              {[
                { id: 'overview', label: 'Overview', icon: '📊' },
                { id: 'categories', label: 'Category Master', icon: '📚' },
                { id: 'interactions', label: 'Interactions', icon: '🔁' },
                { id: 'auth-logs', label: 'Auth Logs', icon: '🔐' },
                { id: 'users', label: 'User Management', icon: '👥' },
                { id: 'notes', label: 'Note Management', icon: '📝' },
                { id: 'reported', label: 'Reported Notes', icon: '🚨' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="stats-card">
                <div className="stats-number">{stats.users.totalUsers}</div>
                <div className="stats-label">Total Users</div>
                <div className="text-xs text-gray-500 mt-1">
                  {stats.users.activeUsers} active, {stats.users.adminUsers} admins
                </div>
              </div>
              <div className="stats-card">
                <div className="stats-number">{stats.notes.totalNotes}</div>
                <div className="stats-label">Total Notes</div>
                <div className="text-xs text-gray-500 mt-1">
                  {stats.notes.approvedNotes} approved, {stats.notes.pendingNotes} pending
                </div>
              </div>
              <div className="stats-card">
                <div className="stats-number">{stats.categories.totalCategories}</div>
                <div className="stats-label">Categories</div>
                <div className="text-xs text-gray-500 mt-1">
                  {stats.categories.activeCategories} active
                </div>
              </div>
              <div className="stats-card">
                <div className="stats-number">{stats.auth.totalLogins}</div>
                <div className="stats-label">Total Logins</div>
                <div className="text-xs text-gray-500 mt-1">
                  {stats.auth.successfulLogins} successful, {stats.auth.failedLogins} failed
                </div>
              </div>
            </div>

            {/* Additional Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="stats-card">
                <div className="stats-number">{stats.notes.totalUpvotes}</div>
                <div className="stats-label">Total Upvotes</div>
              </div>
              <div className="stats-card">
                <div className="stats-number">{stats.notes.totalDownloads}</div>
                <div className="stats-label">Total Downloads</div>
              </div>
              <div className="stats-card">
                <div className="stats-number">{stats.auth.totalSignups}</div>
                <div className="stats-label">Total Signups</div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="card">
                <div className="card-header">
                  <h2 className="card-title">Quick Actions</h2>
                </div>
                <div className="space-y-4">
                  <button
                    onClick={() => setActiveTab('categories')}
                    className="btn btn-outline w-full text-left"
                  >
                    📚 Manage Categories
                  </button>
                  <button
                    onClick={() => setActiveTab('users')}
                    className="btn btn-outline w-full text-left"
                  >
                    👥 Manage Users
                  </button>
                  <button
                    onClick={() => setActiveTab('notes')}
                    className="btn btn-outline w-full text-left"
                  >
                    📝 Manage Notes
                  </button>
                  <button
                    onClick={() => setActiveTab('auth-logs')}
                    className="btn btn-outline w-full text-left"
                  >
                    🔐 View Auth Logs
                  </button>
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <h2 className="card-title">Platform Health</h2>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Active Users:</span>
                    <span className="font-semibold text-green-600">{stats.users.activeUsers}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Approved Notes:</span>
                    <span className="font-semibold text-green-600">{stats.notes.approvedNotes}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Login Success Rate:</span>
                    <span className="font-semibold text-green-600">
                      {stats.auth.totalLogins > 0 
                        ? Math.round((stats.auth.successfulLogins / stats.auth.totalLogins) * 100)
                        : 0}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">System Status:</span>
                    <span className="font-semibold text-green-600">Online</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Interactions Tab */}
        {activeTab === 'interactions' && (
          <div className="space-y-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Interactions</h2>
                <button
                  onClick={() => setShowInteractionForm(true)}
                  className="btn btn-primary"
                >
                  ➕ Add Interaction
                </button>
              </div>

              {/* Search Form */}
              <div className="border rounded-lg p-4">
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const query = searchQueries.interactions;
                  const errors = validateSearch(query, 'interactions');
                  if (Object.keys(errors).length > 0) {
                    setSearchErrors(errors);
                    return;
                  }
                  setSearchErrors({});
                  // Filter interactions based on search query
                  const filteredInteractions = interactionsList.filter(interaction => 
                    interaction.actionType?.toLowerCase().includes(query.toLowerCase()) ||
                    interaction.note?.title?.toLowerCase().includes(query.toLowerCase()) ||
                    interaction.user?.name?.toLowerCase().includes(query.toLowerCase()) ||
                    interaction.comment?.toLowerCase().includes(query.toLowerCase())
                  );
                  setInteractionsList(filteredInteractions);
                }} className="flex items-center space-x-4">
                  <div className="flex-1">
                    <input
                      type="text"
                      className={`form-input w-full ${searchErrors.interactions ? 'border-red-500' : ''}`}
                      placeholder="Search by action type, note title, user name, or comment..."
                      value={searchQueries.interactions}
                      onChange={(e) => {
                        const newQuery = e.target.value;
                        setSearchQueries({...searchQueries, interactions: newQuery});
                        if (newQuery === '') {
                          // Reset to original interactions list when search is cleared
                          fetchInteractions();
                          setSearchErrors({});
                        }
                      }}
                      maxLength={50}
                    />
                    {searchErrors.interactions && (
                      <p className="mt-1 text-sm text-red-600">⚠️ {searchErrors.interactions}</p>
                    )}
                  </div>
                  <button 
                    type="submit" 
                    className="btn btn-primary"
                    disabled={!searchQueries.interactions.trim()}
                  >
                    🔍 Search
                  </button>
                  {searchQueries.interactions && (
                    <button 
                      type="button" 
                      className="btn btn-outline"
                      onClick={() => {
                        setSearchQueries({...searchQueries, interactions: ''});
                        fetchInteractions();
                        setSearchErrors({});
                      }}
                    >
                      ❌ Clear
                    </button>
                  )}
                </form>
              </div>
            </div>

            {/* Interaction Form Modal */}
            {showInteractionForm && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg p-6 w-full max-w-lg">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-gray-900">🔁 Upvote / Comment Transaction Form</h3>
                    <button
                      onClick={() => setShowInteractionForm(false)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>

                  <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-700">
                      <strong>Purpose:</strong> Record user interactions on notes
                    </p>
                  </div>

                  <form onSubmit={handleCreateInteraction}>
                    <div className="space-y-4">
                      <div>
                        <label className="form-label">Note ID <span className="text-red-500">*</span></label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="Note ObjectId or ID"
                          value={interactionForm.noteId}
                          onChange={(e) => setInteractionForm({...interactionForm, noteId: e.target.value})}
                          required
                        />
                      </div>

                      <div>
                        <label className="form-label">User ID <span className="text-red-500">*</span></label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="User ObjectId or ID"
                          value={interactionForm.userId}
                          onChange={(e) => setInteractionForm({...interactionForm, userId: e.target.value})}
                          required
                        />
                      </div>

                      <div>
                        <label className="form-label">Action Type <span className="text-red-500">*</span></label>
                        <select
                          className="form-select"
                          value={interactionForm.actionType}
                          onChange={(e) => setInteractionForm({...interactionForm, actionType: e.target.value})}
                        >
                          <option value="upvote">Upvote</option>
                          <option value="comment">Comment</option>
                          <option value="download">Download</option>
                          <option value="view">View</option>
                        </select>
                      </div>

                      <div>
                        <label className="form-label">Comment Text</label>
                        <textarea
                          className="form-textarea"
                          rows="3"
                          placeholder="Optional comment text (for comments)"
                          value={interactionForm.comment}
                          onChange={(e) => setInteractionForm({...interactionForm, comment: e.target.value})}
                        />
                      </div>

                      <div>
                        <label className="form-label">Timestamp</label>
                        <input
                          type="datetime-local"
                          className="form-input"
                          value={interactionForm.timestamp}
                          onChange={(e) => setInteractionForm({...interactionForm, timestamp: e.target.value})}
                        />
                        <p className="text-xs text-gray-500 mt-1">Optional: default is now</p>
                      </div>
                    </div>

                    <div className="flex space-x-3 mt-6 pt-4 border-t">
                      <button type="submit" className="btn btn-primary flex-1">✅ Create Interaction</button>
                      <button type="button" onClick={() => setShowInteractionForm(false)} className="btn btn-outline flex-1">❌ Cancel</button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Interactions Table */}
            <div className="card">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Note</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Comment</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Timestamp</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {loading ? (
                      <tr><td colSpan="6" className="px-6 py-4 text-center"><div className="spinner mx-auto"></div></td></tr>
                    ) : interactionsList.length > 0 ? (
                      interactionsList.map((it) => (
                        <tr key={it._id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{it.actionType}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{it.note?.title || it.note}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{it.user?.name || it.user}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{it.comment || '-'}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{new Date(it.metadata?.timestamp || it.createdAt).toLocaleString()}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2"><button onClick={() => window.confirm('Delete interaction?') && axios.delete(`/api/interactions/admin/${it._id}`).then(fetchInteractions)} className="text-red-600 hover:text-red-900">Delete</button></td>
                        </tr>
                      ))
                    ) : (
                      <tr><td colSpan="6" className="px-6 py-4 text-center text-gray-500">No interactions found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Category Master Tab */}
        {activeTab === 'categories' && (
          <div className="space-y-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Category Master</h2>
                <button
                  onClick={() => setShowCategoryForm(true)}
                  className="btn btn-primary"
                >
                  ➕ Add New Category
                </button>
              </div>

              {/* Search Form */}
              <div className="border rounded-lg p-4">
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const query = searchQueries.categories;
                  const errors = validateSearch(query, 'categories');
                  if (Object.keys(errors).length > 0) {
                    setSearchErrors(errors);
                    return;
                  }
                  setSearchErrors({});
                  // Filter categories based on search query
                  const filteredCategories = categories.filter(category => 
                    category.name?.toLowerCase().includes(query.toLowerCase()) ||
                    category.categoryId?.toLowerCase().includes(query.toLowerCase()) ||
                    category.subject?.toLowerCase().includes(query.toLowerCase()) ||
                    category.branch?.toLowerCase().includes(query.toLowerCase()) ||
                    category.semester?.toLowerCase().includes(query.toLowerCase())
                  );
                  setCategories(filteredCategories);
                }} className="flex items-center space-x-4">
                  <div className="flex-1">
                    <input
                      type="text"
                      className={`form-input w-full ${searchErrors.categories ? 'border-red-500' : ''}`}
                      placeholder="Search by name, ID, subject, branch, or semester..."
                      value={searchQueries.categories}
                      onChange={(e) => {
                        const newQuery = e.target.value;
                        setSearchQueries({...searchQueries, categories: newQuery});
                        if (newQuery === '') {
                          // Reset to original categories list when search is cleared
                          fetchCategories();
                          setSearchErrors({});
                        }
                      }}
                      maxLength={50}
                    />
                    {searchErrors.categories && (
                      <p className="mt-1 text-sm text-red-600">⚠️ {searchErrors.categories}</p>
                    )}
                  </div>
                  <button 
                    type="submit" 
                    className="btn btn-primary"
                    disabled={!searchQueries.categories.trim()}
                  >
                    🔍 Search
                  </button>
                  {searchQueries.categories && (
                    <button 
                      type="button" 
                      className="btn btn-outline"
                      onClick={() => {
                        setSearchQueries({...searchQueries, categories: ''});
                        fetchCategories();
                        setSearchErrors({});
                      }}
                    >
                      ❌ Clear
                    </button>
                  )}
                </form>
              </div>
            </div>

            {/* Category Form Modal */}
            {showCategoryForm && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-lg p-6 w-full max-w-lg">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-gray-900">📚 Notes Category Master Form</h3>
                    <button
                      onClick={() => setShowCategoryForm(false)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  
                  <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-700">
                      <strong>Purpose:</strong> Define structured categories for uploaded notes and materials
                    </p>
                  </div>

                  <form onSubmit={handleCreateCategory}>
                    {categoryServerMessage && (
                      <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700">
                        {categoryServerMessage}
                      </div>
                    )}
                    {/* DEBUG: show current categoryErrors object for troubleshooting */}
                    {Object.keys(categoryErrors || {}).length > 0 && (
                      <pre className="mb-3 p-2 bg-gray-50 border rounded text-xs text-gray-700 overflow-auto" style={{maxHeight: 120}}>
                        {JSON.stringify(categoryErrors, null, 2)}
                      </pre>
                    )}
                    {categoryRawResponse && (
                      <div className="mb-3">
                        <div className="text-xs text-gray-600 mb-1">Raw server response:</div>
                        <pre className="p-2 bg-black text-white rounded text-xs overflow-auto" style={{maxHeight: 200}}>
                          {categoryRawResponse}
                        </pre>
                      </div>
                    )}
                    <div className="space-y-4">
                      <div>
                        <label className="form-label">
                          🆔 Category ID <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          className={`form-input ${categoryErrors.categoryId || resolveCategoryError('categoryId') ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'focus:ring-blue-500 focus:border-blue-500'}`}
                          placeholder="Enter category ID (e.g., cse-100)"
                          ref={categoryIdRef}
                          value={categoryForm.categoryId}
                          onChange={(e) => {
                            setCategoryForm({...categoryForm, categoryId: e.target.value});
                            // Clear errors when user starts typing
                            if (categoryErrors.categoryId || categoryServerMessage) {
                              setCategoryErrors({});
                              setCategoryServerMessage('');
                              setCategoryRawResponse('');
                            }
                          }}
                          required
                          aria-invalid={Boolean(categoryErrors.categoryId || resolveCategoryError('categoryId'))}
                          aria-describedby="categoryId-error"
                          onBlur={() => {
                            // Validate on blur
                            if (!categoryForm.categoryId.trim()) {
                              setCategoryErrors({
                                ...categoryErrors,
                                categoryId: 'Please enter a Category ID'
                              });
                            }
                          }}
                        />
                        <div className="mt-1">
                          {(categoryErrors.categoryId || resolveCategoryError('categoryId')) ? (
                            <p id="categoryId-error" className="text-red-600 text-sm font-medium">
                              ⚠️ {categoryErrors.categoryId || resolveCategoryError('categoryId')}
                            </p>
                          ) : (
                            <p className="text-xs text-gray-500">Must be like 'cse-100' (lowercase letters, hyphen, digits)</p>
                          )}
                        </div>
                      </div>
                      <div>
                        <label className="form-label">
                          📝 Category Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          className={`form-input ${resolveCategoryError('name') ? 'border-red-500' : ''}`}
                          placeholder="e.g., Data Structures and Algorithms"
                          ref={categoryNameRef}
                          value={categoryForm.name}
                          onChange={(e) => setCategoryForm({...categoryForm, name: e.target.value})}
                          required
                          aria-invalid={Boolean(resolveCategoryError('name'))}
                          aria-describedby={resolveCategoryError('name') ? 'name-error' : undefined}
                        />
                        <div className="flex items-center justify-between mt-1">
                          <p className="text-xs text-gray-500">This will be the main category identifier</p>
                          <p className={`text-xs ${(categoryForm.name || '').trim().length > 15 ? 'text-red-500 font-medium' : 'text-gray-500'}`}>
                            {(categoryForm.name || '').trim().length} / 15
                          </p>
                        </div>
                        {resolveCategoryError('name') && (
                          <p id="name-error" className="text-red-600 text-sm mt-1 font-medium">⚠️ {resolveCategoryError('name')}</p>
                        )}
                      </div>
                      
                      <div>
                        <label className="form-label">
                          📋 Topic/Description
                        </label>
                        <textarea
                          className={`form-textarea ${categoryErrors.description || resolveCategoryError('description') ? 'border-red-500' : ''}`}
                          rows="3"
                          placeholder="Brief description of the category topic... (optional)"
                          value={categoryForm.description}
                          onChange={(e) => {
                            setCategoryForm({...categoryForm, description: e.target.value});
                            if (categoryErrors.description) {
                              const next = {...categoryErrors}; delete next.description; setCategoryErrors(next);
                            }
                          }}
                        />
                        <div className="flex items-center justify-between mt-1">
                          <p className="text-xs text-gray-500">Optional: Describe what this category covers</p>
                          <p className={`text-xs ${countWords(categoryForm.description) > 150 ? 'text-red-500 font-medium' : 'text-gray-500'}`}>
                            {countWords(categoryForm.description)} / 150 words
                          </p>
                        </div>
                        {(categoryErrors.description || resolveCategoryError('description')) && (
                          <p className="text-red-600 text-sm mt-1">⚠️ {categoryErrors.description || resolveCategoryError('description')}</p>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="form-label">
                            📚 Subject Name <span className="text-red-500">*</span>
                          </label>
                          <select
                            className={`form-select ${resolveCategoryError('subject') ? 'border-red-500' : ''}`}
                            ref={categorySubjectRef}
                            value={categoryForm.subject}
                            onChange={(e) => setCategoryForm({...categoryForm, subject: e.target.value})}
                            required
                            aria-invalid={Boolean(resolveCategoryError('subject'))}
                            aria-describedby={resolveCategoryError('subject') ? 'subject-error' : undefined}
                          >
                            <option value="">Select Subject</option>
                            <option value="Computer Science">Computer Science</option>
                            <option value="Mathematics">Mathematics</option>
                            <option value="Physics">Physics</option>
                            <option value="Chemistry">Chemistry</option>
                            <option value="Electronics">Electronics</option>
                            <option value="Mechanical">Mechanical</option>
                            <option value="Civil">Civil</option>
                            <option value="Electrical">Electrical</option>
                            <option value="Information Technology">Information Technology</option>
                            <option value="Data Science">Data Science</option>
                            <option value="Artificial Intelligence">Artificial Intelligence</option>
                            <option value="Other">Other</option>
                          </select>
                          {resolveCategoryError('subject') && (
                            <p id="subject-error" className="text-red-600 text-sm mt-1 font-medium">⚠️ {resolveCategoryError('subject')}</p>
                          )}
                        </div>

                        <div>
                          <label className="form-label">
                            🎓 Semester <span className="text-red-500">*</span>
                          </label>
                          <select
                            className={`form-select ${resolveCategoryError('semester') ? 'border-red-500' : ''}`}
                            ref={categorySemesterRef}
                            value={categoryForm.semester}
                            onChange={(e) => setCategoryForm({...categoryForm, semester: e.target.value})}
                            required
                            aria-invalid={Boolean(resolveCategoryError('semester'))}
                            aria-describedby={resolveCategoryError('semester') ? 'semester-error' : undefined}
                          >
                            <option value="">Select Semester</option>
                            <option value="1st Semester">1st Semester</option>
                            <option value="2nd Semester">2nd Semester</option>
                            <option value="3rd Semester">3rd Semester</option>
                            <option value="4th Semester">4th Semester</option>
                            <option value="5th Semester">5th Semester</option>
                            <option value="6th Semester">6th Semester</option>
                            <option value="7th Semester">7th Semester</option>
                            <option value="8th Semester">8th Semester</option>
                            <option value="Post Graduate">Post Graduate</option>
                            <option value="Research">Research</option>
                          </select>
                          {resolveCategoryError('semester') && (
                            <p id="semester-error" className="text-red-600 text-sm mt-1 font-medium">⚠️ {resolveCategoryError('semester')}</p>
                          )}
                        </div>

                        <div>
                          <label className="form-label">
                            🏢 Branch <span className="text-red-500">*</span>
                          </label>
                          <select
                            className={`form-select ${resolveCategoryError('branch') ? 'border-red-500' : ''}`}
                            ref={categoryBranchRef}
                            value={categoryForm.branch}
                            onChange={(e) => setCategoryForm({...categoryForm, branch: e.target.value})}
                            required
                            aria-invalid={Boolean(resolveCategoryError('branch'))}
                            aria-describedby={resolveCategoryError('branch') ? 'branch-error' : undefined}
                          >
                            <option value="">Select Branch</option>
                            <option value="Computer Science Engineering">Computer Science Engineering</option>
                            <option value="Information Technology">Information Technology</option>
                            <option value="Electronics and Communication">Electronics and Communication</option>
                            <option value="Mechanical Engineering">Mechanical Engineering</option>
                            <option value="Civil Engineering">Civil Engineering</option>
                            <option value="Electrical Engineering">Electrical Engineering</option>
                            <option value="Data Science">Data Science</option>
                            <option value="Artificial Intelligence">Artificial Intelligence</option>
                            <option value="Cybersecurity">Cybersecurity</option>
                            <option value="Software Engineering">Software Engineering</option>
                            <option value="General">General</option>
                          </select>
                          {resolveCategoryError('branch') && (
                            <p id="branch-error" className="text-red-600 text-sm mt-1 font-medium">⚠️ {resolveCategoryError('branch')}</p>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex space-x-3 mt-6 pt-4 border-t">
                      <button type="submit" className="btn btn-primary flex-1">
                        ✅ Create Category
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowCategoryForm(false)}
                        className="btn btn-outline flex-1"
                      >
                        ❌ Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Categories Table */}
            <div className="card">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Category ID
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Category Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Subject
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Semester
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Branch
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Notes Count
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {loading ? (
                      <tr>
                        <td colSpan="7" className="px-6 py-4 text-center">
                          <div className="spinner mx-auto"></div>
                        </td>
                      </tr>
                    ) : categories.length > 0 ? (
                      categories.map((category) => (
                        <tr key={category._id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {category.categoryId || '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">{category.name}</div>
                              {category.description && (
                                <div className="text-sm text-gray-500">{category.description}</div>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {category.subject}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {category.semester}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {category.branch}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {category.notesCount}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`badge ${category.isActive ? 'badge-success' : 'badge-danger'}`}>
                              {category.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                            <button
                              onClick={() => handleUpdateCategory(category._id, { isActive: !category.isActive })}
                              className="text-blue-600 hover:text-blue-900"
                            >
                              {category.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                            <button
                              onClick={() => handleDeleteCategory(category._id)}
                              className="text-red-600 hover:text-red-900"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="7" className="px-6 py-4 text-center text-gray-500">
                          No categories found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Authentication Logs Tab */}
        {activeTab === 'auth-logs' && (
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Authentication Logs</h2>
              <p className="card-subtitle">Track login/signup activities and authentication events</p>
            </div>

            {loading ? (
              <div className="flex justify-center py-8">
                <div className="spinner"></div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        User Email
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Action
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        IP Address
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Timestamp
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Failure Reason
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {authLogs.length > 0 ? (
                      authLogs.map((log) => (
                        <tr key={log._id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {log.userEmail}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`badge ${
                              log.action === 'login' ? 'badge-info' : 
                              log.action === 'signup' ? 'badge-success' : 'badge-warning'
                            }`}>
                              {log.action}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`badge ${
                              log.status === 'success' ? 'badge-success' : 'badge-danger'
                            }`}>
                              {log.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {log.ipAddress}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {new Date(log.timestamp).toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {log.failureReason || '-'}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                          No authentication logs found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Reported Notes Tab */}
        {activeTab === 'reported' && (
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Reported Notes</h2>
              <p className="card-subtitle">Review and moderate reported content</p>
            </div>

            {loading ? (
              <div className="flex justify-center py-8">
                <div className="spinner"></div>
              </div>
            ) : reportedNotes.length > 0 ? (
              <div className="space-y-4">
                {reportedNotes.map((note) => (
                  <div key={note._id} className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg mb-1">{note.title}</h3>
                        <p className="text-gray-600 text-sm mb-2">{note.description}</p>
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <span>📚 {note.subject}</span>
                          <span>👤 {note.author.name}</span>
                          <span>📅 {new Date(note.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                      <div className="ml-4 flex space-x-2">
                        <button
                          onClick={() => handleApproveNote(note._id, true)}
                          className="btn btn-primary text-sm"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleApproveNote(note._id, false)}
                          className="btn btn-danger text-sm"
                        >
                          Reject
                        </button>
                      </div>
                    </div>

                    {/* Reports */}
                    <div className="mt-3 p-3 bg-red-50 rounded-lg">
                      <h4 className="font-semibold text-red-800 mb-2">Reports:</h4>
                      {note.reportedBy.map((report, index) => (
                        <div key={index} className="text-sm text-red-700 mb-1">
                          <strong>{report.reason}:</strong> {report.description}
                          <span className="text-gray-500 ml-2">
                            - {report.user?.name} ({new Date(report.reportedAt).toLocaleDateString()})
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="text-6xl mb-4">✅</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No reported notes</h3>
                <p className="text-gray-600">All content is clean and community-friendly!</p>
              </div>
            )}
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">User Management</h2>
              <p className="card-subtitle">Manage user accounts and permissions</p>
            </div>

            {/* Search Form */}
            <div className="p-4 border-b">
              <form onSubmit={(e) => {
                e.preventDefault();
                const query = searchQueries.users;
                const errors = validateSearch(query, 'users');
                if (Object.keys(errors).length > 0) {
                  setSearchErrors(errors);
                  return;
                }
                setSearchErrors({});
                // Filter users based on search query
                const filteredUsers = users.filter(user => 
                  user.name?.toLowerCase().includes(query.toLowerCase()) ||
                  user.email?.toLowerCase().includes(query.toLowerCase()) ||
                  user.department?.toLowerCase().includes(query.toLowerCase())
                );
                setUsers(filteredUsers);
              }} className="flex items-center space-x-4">
                <div className="flex-1">
                  <input
                    type="text"
                    className={`form-input w-full ${searchErrors.users ? 'border-red-500' : ''}`}
                    placeholder="Search by name, email, or department..."
                    value={searchQueries.users}
                    onChange={(e) => {
                      const newQuery = e.target.value;
                      setSearchQueries({...searchQueries, users: newQuery});
                      if (newQuery === '') {
                        // Reset to original users list when search is cleared
                        fetchUsers();
                        setSearchErrors({});
                      }
                    }}
                    maxLength={50}
                  />
                  {searchErrors.users && (
                    <p className="mt-1 text-sm text-red-600">⚠️ {searchErrors.users}</p>
                  )}
                </div>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={!searchQueries.users.trim()}
                >
                  🔍 Search
                </button>
                {searchQueries.users && (
                  <button 
                    type="button" 
                    className="btn btn-outline"
                    onClick={() => {
                      setSearchQueries({...searchQueries, users: ''});
                      fetchUsers();
                      setSearchErrors({});
                    }}
                  >
                    ❌ Clear
                  </button>
                )}
              </form>
            </div>

            {loading ? (
              <div className="flex justify-center py-8">
                <div className="spinner"></div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        User
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Department
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Role
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Last Login
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {users.length > 0 ? (
                      users.map((user) => (
                        <tr key={user._id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-semibold mr-3">
                                {user.name.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <div className="text-sm font-medium text-gray-900">{user.name}</div>
                                <div className="text-sm text-gray-500">{user.email}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {user.department} - {user.semester}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <select
                              value={user.role}
                              onChange={(e) => handleUpdateUserRole(user._id, e.target.value)}
                              className="form-select text-sm"
                            >
                              <option value="student">Student</option>
                              <option value="admin">Admin</option>
                            </select>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`badge ${user.isActive ? 'badge-success' : 'badge-danger'}`}>
                              {user.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'Never'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                            <button
                              onClick={() => handleUpdateUserStatus(user._id, !user.isActive)}
                              className={`${user.isActive ? 'text-red-600 hover:text-red-900' : 'text-green-600 hover:text-green-900'}`}
                            >
                              {user.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                          No users found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Notes Management Tab */}
        {activeTab === 'notes' && (
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Note Management</h2>
              <p className="card-subtitle">Manage and moderate all notes in the system</p>
            </div>

            {/* Search Form */}
            <div className="p-4 border-b">
              <form onSubmit={(e) => {
                e.preventDefault();
                const query = searchQueries.notes;
                const errors = validateSearch(query, 'notes');
                if (Object.keys(errors).length > 0) {
                  setSearchErrors(errors);
                  return;
                }
                setSearchErrors({});
                // Filter notes based on search query and category
                const filteredNotes = notes.filter(note => {
                  const matchesSearch = query ? (
                    note.title?.toLowerCase().includes(query.toLowerCase()) ||
                    note.description?.toLowerCase().includes(query.toLowerCase()) ||
                    note.author?.name?.toLowerCase().includes(query.toLowerCase()) ||
                    note.category?.name?.toLowerCase().includes(query.toLowerCase())
                  ) : true;
                  const matchesCategory = searchQueries.selectedCategory ? 
                    note.category?._id === searchQueries.selectedCategory : 
                    true;
                  return matchesSearch && matchesCategory;
                });
                setNotes(filteredNotes);
              }} className="flex flex-wrap gap-4">
                <div className="flex-1">
                  <input
                    type="text"
                    className={`form-input w-full ${searchErrors.notes ? 'border-red-500' : ''}`}
                    placeholder="Search by title, description, author, or category..."
                    value={searchQueries.notes}
                    onChange={(e) => {
                      const newQuery = e.target.value;
                      setSearchQueries({...searchQueries, notes: newQuery});
                      if (newQuery === '' && !searchQueries.selectedCategory) {
                        // Only reset if both search text and category are empty
                        fetchNotes();
                        setSearchErrors({});
                      }
                    }}
                    maxLength={50}
                  />
                  {searchErrors.notes && (
                    <p className="mt-1 text-sm text-red-600">⚠️ {searchErrors.notes}</p>
                  )}
                </div>

                <div className="w-64">
                  <select
                    className="form-select w-full"
                    value={searchQueries.selectedCategory || ''}
                    onChange={(e) => {
                      const newCategory = e.target.value;
                      setSearchQueries({...searchQueries, selectedCategory: newCategory});
                      if (!newCategory && !searchQueries.notes) {
                        // Only reset if both category and search text are empty
                        fetchNotes(); 
                      }
                    }}
                  >
                    <option value="">All Categories</option>
                    {categories.map(cat => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name} ({cat.categoryId || 'No ID'})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-2">
                  <button 
                    type="submit" 
                    className="btn btn-primary"
                    disabled={!searchQueries.notes.trim() && !searchQueries.selectedCategory}
                  >
                    🔍 Search
                  </button>
                  {(searchQueries.notes || searchQueries.selectedCategory) && (
                    <button 
                      type="button" 
                      className="btn btn-outline"
                      onClick={() => {
                        setSearchQueries({...searchQueries, notes: '', selectedCategory: ''});
                        fetchNotes();
                        setSearchErrors({});
                      }}
                    >
                      ❌ Clear
                    </button>
                  )}
                </div>
              </form>
            </div>

            {loading ? (
              <div className="flex justify-center py-8">
                <div className="spinner"></div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Note
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Author
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Category
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Stats
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {notes.length > 0 ? (
                      notes.map((note) => (
                        <tr key={note._id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">{note.title}</div>
                              <div className="text-sm text-gray-500 truncate max-w-xs">{note.description}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{note.author?.name}</div>
                            <div className="text-sm text-gray-500">{note.author?.email}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {note.category?.name || 'No Category'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <div className="flex space-x-2">
                              <span>👍 {note.upvotes || 0}</span>
                              <span>📥 {note.downloads || 0}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`badge ${note.isApproved ? 'badge-success' : 'badge-warning'}`}>
                              {note.isApproved ? 'Approved' : 'Pending'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                            <button
                              onClick={() => {
                                if (window.confirm(`Are you sure you want to ${note.isApproved ? 'unapprove' : 'approve'} this note?`)) {
                                  handleApproveNote(note._id, !note.isApproved);
                                }
                              }}
                              disabled={loading}
                              className={`inline-flex items-center px-3 py-1 rounded-md transition-colors
                                ${note.isApproved 
                                  ? 'text-yellow-600 hover:text-yellow-900 hover:bg-yellow-50' 
                                  : 'text-green-600 hover:text-green-900 hover:bg-green-50'}
                                ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                              >
                              {note.isApproved ? '⚠️ Unapprove' : '✅ Approve'}
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm('Are you sure you want to delete this note? This action cannot be undone.')) {
                                  handleDeleteNote(note._id);
                                }
                              }}
                              disabled={loading}
                              className={`inline-flex items-center px-3 py-1 rounded-md text-red-600 hover:text-red-900 hover:bg-red-50 transition-colors
                                ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                              🗑️ Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                          No notes found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;
