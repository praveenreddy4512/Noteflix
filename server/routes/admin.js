const express = require('express');
const { auth, adminAuth } = require('../middleware/auth');
const Category = require('../models/Category');
const AuthLog = require('../models/AuthLog');
const User = require('../models/User');
const Note = require('../models/Note');
const router = express.Router();

// Apply admin authentication to all routes
router.use(auth);
router.use(adminAuth);

// Get Categories for Dropdown
router.get('/categories/dropdown', async (req, res) => {
  try {
    // Get active categories with essential fields for dropdown
    const categories = await Category.find({ isActive: true })
      .select('categoryId name subject semester branch')
      .sort({ 
        subject: 1,       // Sort by subject first
        semester: 1,      // Then by semester
        name: 1          // Then alphabetically by name
      });

    // Transform data for dropdown use
    const formattedCategories = categories.map(cat => ({
      _id: cat._id,
      value: cat.categoryId,
      label: `${cat.name} (${cat.categoryId || 'No ID'})`,
      subject: cat.subject,
      semester: cat.semester,
      branch: cat.branch,
      group: `${cat.subject} - ${cat.semester}`  // For grouped dropdown
    }));

    // Group categories by subject and semester
    const groupedCategories = formattedCategories.reduce((acc, cat) => {
      const group = cat.group;
      if (!acc[group]) {
        acc[group] = [];
      }
      acc[group].push(cat);
      return acc;
    }, {});

    res.json({
      categories: formattedCategories,
      grouped: Object.entries(groupedCategories).map(([group, items]) => ({
        group,
        items
      })),
      metadata: {
        totalCategories: categories.length,
        subjects: [...new Set(categories.map(c => c.subject))],
        semesters: [...new Set(categories.map(c => c.semester))],
        branches: [...new Set(categories.map(c => c.branch))]
      }
    });
  } catch (error) {
    console.error('Error fetching categories for dropdown:', error);
    res.status(500).json({ message: 'Server error fetching categories' });
  }
});

// Category Master Management
router.get('/categories', async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', subject = '', semester = '', branch = '' } = req.query;
    
    const query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    if (subject) query.subject = subject;
    if (semester) query.semester = semester;
    if (branch) query.branch = branch;

    const categories = await Category.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Category.countDocuments(query);

    res.json({
      categories,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/categories', async (req, res) => {
  try {
    const { categoryId, name, description, subject, semester, branch } = req.body;

    // Server-side validation
    const errors = {};
    if (categoryId && typeof categoryId === 'string' && categoryId.trim()) {
      const id = categoryId.trim();
      // Expect pattern like cse-100: lowercase letters, a single hyphen, then digits
      const idPattern = /^[a-z]{2,6}-\d{1,4}$/;
      if (!idPattern.test(id)) errors.categoryId = "Category ID must be like 'cse-100' (lowercase letters, hyphen, digits)";
    }
    if (!name || !String(name).trim()) errors.name = 'Category name is required';
    else if (String(name).trim().length > 15) errors.name = 'Category name must be 15 characters or less';
    if (description && String(description).length > 1000) errors.description = 'Description must be 1000 characters or less';
    if (!subject) errors.subject = 'Subject is required';
    if (!semester) errors.semester = 'Semester is required';
    if (!branch) errors.branch = 'Branch is required';
    if (Object.keys(errors).length > 0) return res.status(400).json({ message: 'Validation failed', errors });

    // Check if category already exists
    const orClauses = [];
    if (categoryId) {
      orClauses.push({ categoryId });
    }
    orClauses.push({ name: { $regex: new RegExp(`^${name}$`, 'i') }, subject, semester, branch });

    const existingCategory = await Category.findOne({ $or: orClauses });

    if (existingCategory) {
      return res.status(400).json({ message: 'Category already exists with this combination or Category ID' });
    }

    const category = new Category({
      categoryId,
      name,
      description,
      subject,
      semester,
      branch
    });

    await category.save();
    res.status(201).json(category);
  } catch (error) {
    console.error('Error creating category:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/categories/:id', async (req, res) => {
  try {
    const { categoryId, name, description, subject, semester, branch, isActive } = req.body;
    
    // If only toggling isActive, skip validation and just update that field
    if (Object.keys(req.body).length === 1 && 'isActive' in req.body) {
      const category = await Category.findByIdAndUpdate(
        req.params.id,
        { isActive },
        { new: true }
      );

      if (!category) {
        return res.status(404).json({ message: 'Category not found' });
      }

      return res.json(category);
    }

    // Full update - validate all fields
    const errors = {};
    if (categoryId && typeof categoryId === 'string' && categoryId.trim()) {
      const id = categoryId.trim();
      const idPattern = /^[a-z]{2,6}-\d{1,4}$/;
      if (!idPattern.test(id)) errors.categoryId = "Category ID must be like 'cse-100' (lowercase letters, hyphen, digits)";
    }
    if (!name || !String(name).trim()) errors.name = 'Category name is required';
    else if (String(name).trim().length > 15) errors.name = 'Category name must be 15 characters or less';
    if (description && String(description).length > 1000) errors.description = 'Description must be 1000 characters or less';
    if (!subject) errors.subject = 'Subject is required';
    if (!semester) errors.semester = 'Semester is required';
    if (!branch) errors.branch = 'Branch is required';
    if (Object.keys(errors).length > 0) return res.status(400).json({ message: 'Validation failed', errors });
    
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { categoryId, name, description, subject, semester, branch, isActive },
      { new: true, runValidators: true }
    );

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    res.json(category);
  } catch (error) {
    console.error('Error updating category:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/categories/:id', async (req, res) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Error deleting category:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Authentication Logs Management
router.get('/auth-logs', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      userEmail = '', 
      action = '', 
      status = '',
      startDate = '',
      endDate = ''
    } = req.query;

    const query = {};
    
    if (userEmail) {
      query.userEmail = { $regex: userEmail, $options: 'i' };
    }
    if (action) query.action = action;
    if (status) query.status = status;
    
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) query.timestamp.$lte = new Date(endDate);
    }

    const logs = await AuthLog.find(query)
      .sort({ timestamp: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await AuthLog.countDocuments(query);

    // Get summary statistics
    const stats = await AuthLog.aggregate([
      { $match: query },
      {
        $group: {
          _id: null,
          totalLogs: { $sum: 1 },
          successfulLogins: {
            $sum: { $cond: [{ $and: [{ $eq: ['$action', 'login'] }, { $eq: ['$status', 'success'] }] }, 1, 0] }
          },
          failedLogins: {
            $sum: { $cond: [{ $and: [{ $eq: ['$action', 'login'] }, { $eq: ['$status', 'failed'] }] }, 1, 0] }
          },
          signups: {
            $sum: { $cond: [{ $eq: ['$action', 'signup'] }, 1, 0] }
          }
        }
      }
    ]);

    res.json({
      logs,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
      stats: stats[0] || { totalLogs: 0, successfulLogins: 0, failedLogins: 0, signups: 0 }
    });
  } catch (error) {
    console.error('Error fetching auth logs:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// System Statistics
router.get('/stats', async (req, res) => {
  try {
    const [
      userStats,
      noteStats,
      categoryStats,
      authStats,
      recentActivity
    ] = await Promise.all([
      User.aggregate([
        {
          $group: {
            _id: null,
            totalUsers: { $sum: 1 },
            activeUsers: { $sum: { $cond: ['$isActive', 1, 0] } },
            adminUsers: { $sum: { $cond: [{ $eq: ['$role', 'admin'] }, 1, 0] } },
            studentUsers: { $sum: { $cond: [{ $eq: ['$role', 'student'] }, 1, 0] } }
          }
        }
      ]),
      Note.aggregate([
        {
          $group: {
            _id: null,
            totalNotes: { $sum: 1 },
            approvedNotes: { $sum: { $cond: ['$isApproved', 1, 0] } },
            pendingNotes: { $sum: { $cond: [{ $not: '$isApproved' }, 1, 0] } },
            totalUpvotes: { $sum: '$upvotes' },
            totalDownloads: { $sum: '$downloads' }
          }
        }
      ]),
      Category.aggregate([
        {
          $group: {
            _id: null,
            totalCategories: { $sum: 1 },
            activeCategories: { $sum: { $cond: ['$isActive', 1, 0] } }
          }
        }
      ]),
      AuthLog.aggregate([
        {
          $group: {
            _id: null,
            totalLogins: { $sum: { $cond: [{ $eq: ['$action', 'login'] }, 1, 0] } },
            successfulLogins: { $sum: { $cond: [{ $and: [{ $eq: ['$action', 'login'] }, { $eq: ['$status', 'success'] }] }, 1, 0] } },
            failedLogins: { $sum: { $cond: [{ $and: [{ $eq: ['$action', 'login'] }, { $eq: ['$status', 'failed'] }] }, 1, 0] } },
            totalSignups: { $sum: { $cond: [{ $eq: ['$action', 'signup'] }, 1, 0] } }
          }
        }
      ]),
      AuthLog.find()
        .sort({ timestamp: -1 })
        .limit(10)
        .select('userEmail action status timestamp ipAddress')
    ]);

    res.json({
      users: userStats[0] || { totalUsers: 0, activeUsers: 0, adminUsers: 0, studentUsers: 0 },
      notes: noteStats[0] || { totalNotes: 0, approvedNotes: 0, pendingNotes: 0, totalUpvotes: 0, totalDownloads: 0 },
      categories: categoryStats[0] || { totalCategories: 0, activeCategories: 0 },
      auth: authStats[0] || { totalLogins: 0, successfulLogins: 0, failedLogins: 0, totalSignups: 0 },
      recentActivity
    });
  } catch (error) {
    console.error('Error fetching admin stats:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// User Management
router.get('/users', async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '', role = '', status = '' } = req.query;
    
    const query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    if (role) query.role = role;
    if (status) query.isActive = status === 'active';

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await User.countDocuments(query);

    res.json({
      users,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/users/:id/role', async (req, res) => {
  try {
    const { role } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Error updating user role:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/users/:id/status', async (req, res) => {
  try {
    const { isActive } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Error updating user status:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Note Management
router.get('/notes', async (req, res) => {
  try {
    // Extract and validate query parameters
    let { 
      page = 1, 
      limit = 20, 
      status = '', 
      search = '', 
      categoryId = '', 
      subject = '',
      semester = '',
      branch = ''
    } = req.query;
    
    // Validate page number
    page = parseInt(page);
    if (isNaN(page) || page < 1) {
      return res.status(400).json({ 
        message: 'Invalid page number', 
        errors: { page: 'Page must be a positive number' }
      });
    }

    // Handle multiple category IDs
    let categoryIds = Array.isArray(categoryId) ? categoryId : categoryId ? [categoryId] : [];
    
    // Validate each categoryId if provided
    if (categoryIds.length > 0) {
      const categoryIdPattern = /^[a-z]{2,6}-\d{1,4}$/;
      const invalidIds = categoryIds.filter(id => !categoryIdPattern.test(id));
      if (invalidIds.length > 0) {
        return res.status(400).json({
          message: 'Invalid category ID format',
          errors: {
            categoryId: `Following IDs are invalid: ${invalidIds.join(', ')}. Format should be like 'cse-100'`
          }
        });
      }
    }

    // Validate subject
    if (subject && typeof subject !== 'string') {
      return res.status(400).json({
        message: 'Invalid subject format',
        errors: { subject: 'Subject must be a string' }
      });
    }

    // Validate semester
    if (semester && typeof semester !== 'string') {
      return res.status(400).json({
        message: 'Invalid semester format',
        errors: { semester: 'Semester must be a string' }
      });
    }

    // Validate branch
    if (branch && typeof branch !== 'string') {
      return res.status(400).json({
        message: 'Invalid branch format',
        errors: { branch: 'Branch must be a string' }
      });
    }

    // Validate limit
    limit = parseInt(limit);
    if (isNaN(limit) || limit < 1 || limit > 100) {
      return res.status(400).json({ 
        message: 'Invalid limit value', 
        errors: { limit: 'Limit must be between 1 and 100' }
      });
    }

    // Validate status
    if (status && !['approved', 'pending', ''].includes(status)) {
      return res.status(400).json({ 
        message: 'Invalid status value', 
        errors: { status: 'Status must be either "approved", "pending", or empty' }
      });
    }

    // Validate search string
    if (search) {
      // Check for potential NoSQL injection patterns
      if (search.includes('$') || search.includes('{') || search.includes('}')) {
        return res.status(400).json({ 
          message: 'Invalid search characters', 
          errors: { search: 'Search contains invalid characters' }
        });
      }
      // Limit search length
      if (search.length > 50) {
        return res.status(400).json({ 
          message: 'Search query too long', 
          errors: { search: 'Search query cannot exceed 50 characters' }
        });
      }
    }
    
    // Advanced search validation and processing
    const validateAndProcessSearch = (searchTerm) => {
      // Basic validation
      if (typeof searchTerm !== 'string') {
        throw new Error('Search term must be a string');
      }

      // Remove multiple spaces and trim
      searchTerm = searchTerm.replace(/\s+/g, ' ').trim();

      // Check for minimum length (if not empty)
      if (searchTerm && searchTerm.length < 2) {
        throw new Error('Search term must be at least 2 characters long');
      }

      // Check for maximum length
      if (searchTerm.length > 50) {
        throw new Error('Search term cannot exceed 50 characters');
      }

      // Check for valid characters
      const validSearchPattern = /^[a-zA-Z0-9\s\-_.]+$/;
      if (searchTerm && !validSearchPattern.test(searchTerm)) {
        throw new Error('Search term contains invalid characters. Only letters, numbers, spaces, hyphens, underscores, and dots are allowed.');
      }

      // Escape special regex characters
      return searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    };

    const query = {};
    if (status === 'approved') query.isApproved = true;
    if (status === 'pending') query.isApproved = false;

    try {
      // Build the base query
      const baseQuery = {};
      
      // Handle category filters
      if (categoryIds.length > 0 || subject || semester || branch) {
        const categoryQuery = {};

        // Find categories by IDs if provided
        if (categoryIds.length > 0) {
          const categories = await Category.find({ categoryId: { $in: categoryIds } });
          if (categories.length === 0) {
            return res.status(404).json({
              message: 'Categories not found',
              errors: { categoryId: 'No categories exist with the provided IDs' }
            });
          }
          if (categories.length !== categoryIds.length) {
            const foundIds = categories.map(c => c.categoryId);
            const missingIds = categoryIds.filter(id => !foundIds.includes(id));
            return res.status(404).json({
              message: 'Some categories not found',
              errors: { categoryId: `Following categories were not found: ${missingIds.join(', ')}` }
            });
          }
          categoryQuery._id = { $in: categories.map(c => c._id) };
        }

        // Add other category filters
        if (subject) categoryQuery.subject = subject;
        if (semester) categoryQuery.semester = semester;
        if (branch) categoryQuery.branch = branch;

        // Find matching categories
        const matchingCategories = await Category.find(categoryQuery);
        if (matchingCategories.length === 0) {
          return res.status(404).json({
            message: 'No matching categories',
            errors: { category: 'No categories match the provided filters' }
          });
        }

        baseQuery.category = { $in: matchingCategories.map(c => c._id) };
      }

      // Add search conditions if search term is provided
      if (search) {
        const processedSearch = validateAndProcessSearch(search);
        
        // Create a comprehensive search query
        const searchQuery = {
          $or: [
            { title: { $regex: processedSearch, $options: 'i' } },
            { description: { $regex: processedSearch, $options: 'i' } },
            { 'author.name': { $regex: processedSearch, $options: 'i' } },
            { 'category.name': { $regex: processedSearch, $options: 'i' } },
            { subject: { $regex: processedSearch, $options: 'i' } },
            // Split search terms for better matching
            ...processedSearch.split(' ').map(term => ({
              $or: [
                { title: { $regex: term, $options: 'i' } },
                { description: { $regex: term, $options: 'i' } },
                { 'author.name': { $regex: term, $options: 'i' } }
              ]
            }))
          ]
        };

        // Combine with base query using $and to ensure both conditions are met
        query.$and = [baseQuery, searchQuery];
      } else {
        // If no search term, just use the base query
        Object.assign(query, baseQuery);
      }
    } catch (searchError) {
      return res.status(400).json({
        message: 'Search validation failed',
        errors: { search: searchError.message }
      });
    }

    // Execute search with improved aggregation and sorting
    const [notes, searchStats] = await Promise.all([
      Note.find(query)
        .populate('author', 'name email')
        .populate('category', 'name subject semester branch')
        .sort({ 
          isApproved: -1,  // Approved notes first
          upvotes: -1,     // Most upvoted next
          createdAt: -1    // Then by date
        })
        .limit(limit)
        .skip((page - 1) * limit),
      
      // Get search statistics
      Note.aggregate([
        { $match: query },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            approved: { $sum: { $cond: ['$isApproved', 1, 0] } },
            pending: { $sum: { $cond: [{ $not: '$isApproved' }, 1, 0] } },
            totalUpvotes: { $sum: '$upvotes' },
            avgUpvotes: { $avg: '$upvotes' },
            categories: { $addToSet: '$category' },
            subjects: { $addToSet: '$subject' }
          }
        }
      ])
    ]);

    const stats = searchStats[0] || {
      total: 0,
      approved: 0,
      pending: 0,
      totalUpvotes: 0,
      avgUpvotes: 0,
      categories: [],
      subjects: []
    };

    // If categoryId was provided, get additional category stats
    let categoryStats = null;
    if (categoryId) {
      const category = await Category.findOne({ categoryId }).select('name subject semester branch');
      if (category) {
        categoryStats = {
          name: category.name,
          subject: category.subject,
          semester: category.semester,
          branch: category.branch,
          totalNotes: stats.total,
          approvalRate: stats.total > 0 ? Math.round((stats.approved / stats.total) * 100) : 0
        };
      }
    }

    res.json({
      notes,
      pagination: {
        totalPages: Math.ceil(stats.total / limit),
        currentPage: page,
        total: stats.total,
        hasMore: (page * limit) < stats.total
      },
      stats: {
        approved: stats.approved,
        pending: stats.pending,
        totalUpvotes: stats.totalUpvotes,
        avgUpvotes: Math.round(stats.avgUpvotes * 100) / 100,
        uniqueCategories: stats.categories.length,
        uniqueSubjects: stats.subjects.length
      },
      searchInfo: search ? {
        term: search,
        matchedNotes: stats.total,
        efficiency: `${Math.round((stats.total / notes.length) * 100)}%`
      } : null,
      categoryInfo: categoryStats
    });
  } catch (error) {
    console.error('Error fetching notes:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/notes/:id/approve', async (req, res) => {
  try {
    const { approved } = req.body;
    
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    // Set approval flag
    note.isApproved = approved;

    // If admin approves, clear the reports so it no longer appears in reported list
    if (approved) {
      note.reportedBy = [];
    } else {
      // If admin rejects, mark note as inactive (soft delete)
      note.isActive = false;
    }

    await note.save();

    res.json({ message: `Note ${approved ? 'approved' : 'rejected'} successfully`, note });
  } catch (error) {
    console.error('Error updating note approval:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/notes/:id', async (req, res) => {
  try {
    const note = await Note.findByIdAndDelete(req.params.id);
    
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    res.json({ message: 'Note deleted successfully' });
  } catch (error) {
    console.error('Error deleting note:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
