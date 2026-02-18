import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { validateDescription, sanitizeDescription } from '../utils/descriptionValidation';

const UploadNote = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    subject: '',
    semester: '',
    branch: '',
    tags: '',
    categoryId: ''
  });

  const [file, setFile] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [dragActive, setDragActive] = useState(false);

  const subjects = [
    'Computer Science',
    'Information Technology',
    'Electronics & Communication',
    'Mechanical Engineering',
    'Civil Engineering',
    'Electrical Engineering',
    'Chemical Engineering',
    'Aerospace Engineering',
    'Biotechnology',
    'Mathematics',
    'Physics',
    'Chemistry',
    'Other'
  ];

  const semesters = [
    '1st Semester','2nd Semester','3rd Semester','4th Semester','5th Semester','6th Semester','7th Semester','8th Semester'
  ];

  const branches = [
    'Computer Science','Information Technology','Electronics & Communication','Mechanical Engineering','Civil Engineering','Electrical Engineering','Chemical Engineering','Aerospace Engineering','Biotechnology','Other'
  ];

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const params = {};
        if (formData.subject) params.subject = formData.subject;
        if (formData.semester) params.semester = formData.semester;
        if (formData.branch) params.branch = formData.branch;
        const resp = await axios.get('/api/categories', { params });
        setCategories(resp.data || []);
      } catch (err) {
        // ignore
      }
    };
    fetchCategories();
    const onUpdated = () => fetchCategories();
    const storageHandler = (e) => { if (e.key === 'categoriesUpdatedAt') fetchCategories(); };
    window.addEventListener('categoriesUpdated', onUpdated);
    window.addEventListener('storage', storageHandler);
    return () => { window.removeEventListener('categoriesUpdated', onUpdated); window.removeEventListener('storage', storageHandler); };
  }, [formData.subject, formData.semester, formData.branch]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;
    const allowed = ['application/pdf','text/plain','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowed.includes(selectedFile.type)) { setError('Please select a PDF or text file'); return; }
    if (selectedFile.size > 10 * 1024 * 1024) { setError('File size must be less than 10MB'); return; }
    setFile(selectedFile); setError('');
  };

  const handleDrag = (e) => { e.preventDefault(); e.stopPropagation(); if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true); else setDragActive(false); };
  const handleDrop = (e) => { e.preventDefault(); e.stopPropagation(); setDragActive(false); const f = e.dataTransfer.files?.[0]; if (f) handleFileInput(f); };
  const handleFileInput = (f) => { const allowed = ['application/pdf','text/plain','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document']; if (!allowed.includes(f.type)) { setError('Please select a PDF or text file'); return; } if (f.size > 10 * 1024 * 1024) { setError('File size must be less than 10MB'); return; } setFile(f); setError(''); };

  const fillDummyContent = () => {
    setFormData({ title: 'Dummy Note: Intro to Testing', description: 'Dummy note for testing', subject: 'Computer Science', semester: '1st Semester', branch: 'Computer Science', tags: 'dummy,test', categoryId: '' });
    const blob = new Blob(['Dummy content'], { type: 'application/pdf' });
    try { setFile(new File([blob], 'dummy.pdf', { type: 'application/pdf' })); setSuccess('Dummy content filled'); setError(''); } catch { setFile(blob); setSuccess('Dummy content filled (blob)'); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setError(''); setSuccess('');
    if (!user) { setLoading(false); navigate('/login'); return; }
    if (!file) { setError('Please select a file to upload'); setLoading(false); return; }
  if (!formData.title.trim() || !formData.description.trim() || !formData.subject || !formData.semester || !formData.branch) { setError('Please fill required fields'); setLoading(false); return; }

  // validate description (required for notes)
  const descError = validateDescription(formData.description, { required: true, maxWords: 150, maxChars: 1500 });
  if (descError) { setError(descError); setLoading(false); return; }

    try {
      let token = null;
      try { if (typeof window !== 'undefined' && typeof window.__refreshAuthHeader === 'function') token = window.__refreshAuthHeader(); } catch (err) {}
      if (!token) token = localStorage.getItem('token');
      if (!token) { setError('No token found — please login again.'); setLoading(false); navigate('/login'); return; }

  const uploadData = new FormData();
      uploadData.append('file', file);
      uploadData.append('title', formData.title);
  uploadData.append('description', sanitizeDescription(formData.description));
      uploadData.append('subject', formData.subject);
      uploadData.append('semester', formData.semester);
      uploadData.append('branch', formData.branch);
      uploadData.append('tags', formData.tags);
      if (formData.categoryId) uploadData.append('categoryId', formData.categoryId);

      await axios.post('/api/notes', uploadData, { headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${token}` } });
      setSuccess('Note uploaded successfully!');
      setTimeout(() => navigate('/dashboard'), 1200);
    } catch (error) {
      const serverMessage = error.response?.data?.message;
      if (error.response?.status === 401) setError(serverMessage || 'You must be logged in to upload notes.');
      else if (error.response?.status === 403) setError(serverMessage || 'You are not authorized to upload notes.');
      else setError(serverMessage || 'Upload failed. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Upload New Note 📤</h1>
          <p className="text-gray-600">Share your study materials with the community</p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Upload Note</h2>
              <div>
                <button type="button" onClick={fillDummyContent} className="btn btn-outline mr-2">Fill Dummy Content</button>
              </div>
            </div>

            {error && <div className="alert alert-error mb-4">{error}</div>}
            {success && <div className="alert alert-success mb-4">{success}</div>}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="col-span-1">
                <label className="form-label mb-2 block">Upload File *</label>
                <div className={`file-upload-area ${dragActive ? 'dragover' : ''} p-6 rounded-lg border border-dashed`} onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop} onClick={() => document.getElementById('file-input').click()}>
                  <input id="file-input" type="file" accept=".pdf,.txt,.doc,.docx" onChange={handleFileChange} className="hidden" />
                  {file ? (
                    <div className="text-center">
                      <div className="text-5xl mb-3">📄</div>
                      <p className="font-semibold text-gray-900">{file.name}</p>
                      <p className="text-sm text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                      <div className="mt-3"><button type="button" onClick={(e) => { e.stopPropagation(); setFile(null); }} className="btn btn-secondary">Remove</button></div>
                    </div>
                  ) : (
                    <div className="text-center">
                      <div className="text-5xl mb-2">📁</div>
                      <p className="font-semibold text-gray-900 mb-1">Drop file here or click to browse</p>
                      <p className="text-sm text-gray-500">PDF, DOC, DOCX, TXT — max 10MB</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="col-span-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="title" className="form-label">Title *</label>
                    <input type="text" id="title" name="title" className="form-input" placeholder="Enter a descriptive title" value={formData.title} onChange={handleChange} maxLength={200} />
                  </div>
                  <div>
                    <label htmlFor="categoryId" className="form-label">Category (optional)</label>
                    <select id="categoryId" name="categoryId" className="form-select" value={formData.categoryId} onChange={handleChange}>
                      <option value="">-- Select Category --</option>
                      {categories.map(cat => (<option key={cat._id} value={cat._id}>{cat.name}</option>))}
                    </select>
                  </div>
                </div>

                <div className="mt-4">
                  <label htmlFor="description" className="form-label">Description *</label>
                  <textarea id="description" name="description" className="form-textarea" placeholder="Short description" value={formData.description} onChange={handleChange} rows={4} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                  <div>
                    <label htmlFor="subject" className="form-label">Subject *</label>
                    <select id="subject" name="subject" className="form-select" value={formData.subject} onChange={handleChange}>
                      <option value="">Select Subject</option>
                      {subjects.map(s => (<option key={s} value={s}>{s}</option>))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="semester" className="form-label">Semester *</label>
                    <select id="semester" name="semester" className="form-select" value={formData.semester} onChange={handleChange}>
                      <option value="">Select Semester</option>
                      {semesters.map(s => (<option key={s} value={s}>{s}</option>))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="branch" className="form-label">Branch *</label>
                    <select id="branch" name="branch" className="form-select" value={formData.branch} onChange={handleChange}>
                      <option value="">Select Branch</option>
                      {branches.map(b => (<option key={b} value={b}>{b}</option>))}
                    </select>
                  </div>
                </div>

                <div className="mt-4">
                  <label htmlFor="tags" className="form-label">Tags</label>
                  <input id="tags" name="tags" type="text" className="form-input" placeholder="comma separated tags" value={formData.tags} onChange={handleChange} />
                </div>

                <div className="mt-6 flex justify-end space-x-3">
                  <button type="button" onClick={() => navigate('/dashboard')} className="btn btn-secondary">Cancel</button>
                  <button type="submit" disabled={loading} className="btn btn-primary">{loading ? (<div className="flex items-center"><div className="spinner mr-2"></div>Uploading...</div>) : 'Upload Note'}</button>
                </div>
              </div>
            </div>
          </form>
        </div>

        <div className="mt-8 card">
          <div className="card-header"><h2 className="card-title">📋 Upload Guidelines</h2></div>
          <div className="space-y-3">
            <div className="flex items-start space-x-3"><span className="text-green-600 font-bold">✓</span><p className="text-sm text-gray-600"><strong>Quality Content:</strong> Upload clear, well-organized notes that will genuinely help other students.</p></div>
            <div className="flex items-start space-x-3"><span className="text-green-600 font-bold">✓</span><p className="text-sm text-gray-600"><strong>Accurate Information:</strong> Ensure your notes contain correct and up-to-date information.</p></div>
            <div className="flex items-start space-x-3"><span className="text-green-600 font-bold">✓</span><p className="text-sm text-gray-600"><strong>Proper Categorization:</strong> Select the correct subject, semester, and branch for better discoverability.</p></div>
            <div className="flex items-start space-x-3"><span className="text-red-600 font-bold">✗</span><p className="text-sm text-gray-600"><strong>No Copyrighted Material:</strong> Only upload your own notes or materials you have permission to share.</p></div>
            <div className="flex items-start space-x-3"><span className="text-red-600 font-bold">✗</span><p className="text-sm text-gray-600"><strong>No Spam:</strong> Don't upload irrelevant or low-quality content.</p></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadNote;

