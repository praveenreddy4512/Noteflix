import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { validateDescription, sanitizeDescription, countWords } from '../utils/descriptionValidation';

const NoteDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportDescription, setReportDescription] = useState('');
  const [reportErrors, setReportErrors] = useState({});
  const [reportServerMessage, setReportServerMessage] = useState('');
  const [showReportModal, setShowReportModal] = useState(false);
  const [submittingReport, setSubmittingReport] = useState(false);

  useEffect(() => {
    const fetchNote = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`/api/notes/${id}`);
        setNote(response.data);
      } catch (error) {
        setError('Note not found or access denied');
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchNote();
  }, [id]);

  const handleUpvote = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      const response = await axios.post(`/api/notes/${id}/vote`, {
        action: 'upvote'
      });
      setNote(prev => ({
        ...prev,
        upvotes: response.data.upvotes
      }));
      // record interaction for analytics/transactions
      try {
        await axios.post('/api/interactions', { noteId: id, actionType: 'upvote' });
      } catch (err) {
        // ignore duplicate upvote errors or other interaction recording issues
        if (err.response?.status !== 400) console.warn('Interaction record error:', err);
      }
    } catch (error) {
      console.error('Error upvoting:', error);
    }
  };

  const handleDownload = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      const response = await axios.get(`/api/notes/${id}/download`, {
        responseType: 'blob'
      });
      
      // Create blob link to download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', note.file.originalName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      // Update download count
      setNote(prev => ({
        ...prev,
        downloads: prev.downloads + 1
      }));
      // record download interaction
      try {
        await axios.post('/api/interactions', { noteId: id, actionType: 'download' });
      } catch (err) {
        console.warn('Interaction record error (download):', err);
      }
    } catch (error) {
      console.error('Error downloading:', error);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }

    if (!commentText.trim()) return;

    try {
      setSubmittingComment(true);
      const response = await axios.post(`/api/notes/${id}/comments`, {
        text: commentText
      });

      setNote(prev => ({
        ...prev,
        comments: response.data.comments
      }));

      // record comment interaction (send the text we just posted)
      try {
        await axios.post('/api/interactions', { noteId: id, actionType: 'comment', comment: commentText });
      } catch (err) {
        console.warn('Interaction record error (comment):', err);
      }

      setCommentText('');
    } catch (error) {
      console.error('Error adding comment:', error);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleReport = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }

    // Clear previous errors
    setReportErrors({});
    setReportServerMessage('');

    // Client-side validation for description (required)
    const descErr = validateDescription(reportDescription, { required: true, maxWords: 150, maxChars: 1500 });
    if (!reportReason) {
      setReportErrors({ reason: 'Please select a reason' });
      return;
    }
    if (descErr) {
      setReportErrors({ description: descErr });
      return;
    }

    try {
      setSubmittingReport(true);
      await axios.post(`/api/notes/${id}/report`, {
        reason: reportReason,
        description: sanitizeDescription(reportDescription)
      });

      setShowReportModal(false);
      setReportReason('');
      setReportDescription('');
      alert('Note reported successfully. Thank you for helping maintain community standards.');
    } catch (error) {
      console.error('Error reporting note:', error);
      const resp = error.response?.data;
      if (resp?.errors) {
        setReportErrors(resp.errors);
        setReportServerMessage(resp.message || 'Validation failed');
      } else {
        setReportServerMessage(resp?.message || 'Server error while reporting');
      }
    } finally {
      setSubmittingReport(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    );
  }

  if (error || !note) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">😞</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Note Not Found</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <Link to="/notes" className="btn btn-primary">
            Browse Notes
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <div className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="btn btn-outline"
          >
            ← Back
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <div className="card">
              {/* Note Header */}
              <div className="mb-6">
                <h1 className="text-3xl font-bold text-gray-900 mb-4">{note.title}</h1>
                
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="tag tag-subject">{note.subject}</span>
                  <span className="tag tag-semester">{note.semester}</span>
                  <span className="tag tag-branch">{note.branch}</span>
                </div>

                {note.tags && note.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {note.tags.map((tag, index) => (
                      <span key={index} className="tag">{tag}</span>
                    ))}
                  </div>
                )}

                <p className="text-gray-700 leading-relaxed">{note.description}</p>
              </div>

              {/* File Info */}
              <div className="border-t pt-6 mb-6">
                <h3 className="font-semibold mb-3">File Information</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{note.file.originalName}</p>
                      <p className="text-sm text-gray-600">
                        {(note.file.size / 1024 / 1024).toFixed(2)} MB • {note.file.mimetype}
                      </p>
                    </div>
                    <button
                      onClick={handleDownload}
                      className="btn btn-primary"
                    >
                      📥 Download
                    </button>
                  </div>
                </div>
              </div>

              {/* Author Info */}
              <div className="border-t pt-6 mb-6">
                <h3 className="font-semibold mb-3">Author</h3>
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white text-lg font-semibold">
                    {note.author.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium">{note.author.name}</p>
                    <p className="text-sm text-gray-600">
                      Reputation: {note.author.reputation} • {new Date(note.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>

              {/* Comments Section */}
              <div className="border-t pt-6">
                <h3 className="font-semibold mb-4">Comments ({note.comments.length})</h3>
                
                {/* Add Comment */}
                {user && (
                  <form onSubmit={handleComment} className="mb-6">
                    <textarea
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Share your thoughts about this note..."
                      className="form-textarea mb-3"
                      rows={3}
                      maxLength={500}
                    />
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-500">
                        {commentText.length}/500 characters
                      </span>
                      <button
                        type="submit"
                        disabled={submittingComment || !commentText.trim()}
                        className="btn btn-primary"
                      >
                        {submittingComment ? 'Posting...' : 'Post Comment'}
                      </button>
                    </div>
                  </form>
                )}

                {/* Comments List */}
                <div className="space-y-4">
                  {note.comments.map((comment, index) => (
                    <div key={index} className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3 mb-2">
                        <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                          {comment.user.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{comment.user.name}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(comment.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <p className="text-gray-700">{comment.text}</p>
                    </div>
                  ))}
                  
                  {note.comments.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      <p>No comments yet. Be the first to share your thoughts!</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Stats */}
            <div className="card mb-6">
              <h3 className="font-semibold mb-4">Statistics</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">👍 Upvotes:</span>
                  <span className="font-semibold">{note.upvotes}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">📥 Downloads:</span>
                  <span className="font-semibold">{note.downloads}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">👁️ Views:</span>
                  <span className="font-semibold">{note.views}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">💬 Comments:</span>
                  <span className="font-semibold">{note.comments.length}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="card mb-6">
              <h3 className="font-semibold mb-4">Actions</h3>
              <div className="space-y-3">
                <button
                  onClick={handleUpvote}
                  className="btn btn-primary w-full"
                >
                  👍 Upvote ({note.upvotes})
                </button>
                <button
                  onClick={handleDownload}
                  className="btn btn-outline w-full"
                >
                  📥 Download
                </button>
                <button
                  onClick={() => setShowReportModal(true)}
                  className="btn btn-danger w-full"
                >
                  🚨 Report
                </button>
              </div>
            </div>

            {/* Related Notes */}
            <div className="card">
              <h3 className="font-semibold mb-4">Related Notes</h3>
              <p className="text-sm text-gray-600">
                More notes from {note.subject} - {note.semester}
              </p>
              <Link
                to={`/notes?subject=${note.subject}&semester=${note.semester}`}
                className="btn btn-outline w-full mt-3"
              >
                Browse Similar
              </Link>
            </div>
          </div>
        </div>

        {/* Report Modal */}
        {showReportModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <h3 className="text-lg font-semibold mb-4">Report Note</h3>
              <form onSubmit={handleReport}>
                {reportServerMessage && (
                  <div className="mb-3 p-2 bg-red-50 border border-red-200 text-red-700 rounded">{reportServerMessage}</div>
                )}
                <div className="form-group">
                  <label className="form-label">Reason</label>
                  <select
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="form-select"
                    required
                  >
                    <option value="">Select a reason</option>
                    <option value="inappropriate">Inappropriate Content</option>
                    <option value="spam">Spam</option>
                    <option value="copyright">Copyright Violation</option>
                    <option value="inaccurate">Inaccurate Information</option>
                    <option value="other">Other</option>
                  </select>
                  {reportErrors.reason && (
                    <p className="mt-1 text-sm text-red-600">⚠️ {reportErrors.reason}</p>
                  )}
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    value={reportDescription}
                    onChange={(e) => {
                      setReportDescription(e.target.value);
                      if (reportErrors.description) {
                        setReportErrors({ ...reportErrors, description: undefined });
                      }
                    }}
                    className={`form-textarea ${reportErrors.description ? 'border-red-500' : ''}`}
                    rows={3}
                    placeholder="Please provide more details..."
                    required
                  />
                  <div className="flex items-center justify-between mt-1">
                    {reportErrors.description ? (
                      <p className="text-sm text-red-600">⚠️ {reportErrors.description}</p>
                    ) : (
                      <p className="text-sm text-gray-500">{countWords(reportDescription)} / 150 words</p>
                    )}
                  </div>
                </div>
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowReportModal(false)}
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingReport}
                    className="btn btn-danger"
                  >
                    {submittingReport ? 'Reporting...' : 'Submit Report'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default NoteDetail;
