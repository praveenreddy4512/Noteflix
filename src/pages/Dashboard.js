import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    notesUploaded: 0,
    totalUpvotes: 0,
    totalDownloads: 0
  });
  const [recentNotes, setRecentNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsResponse, notesResponse] = await Promise.all([
        axios.get('/api/users/stats/overview'),
        axios.get('/api/notes', {
          params: { limit: 5, sortBy: 'createdAt', sortOrder: 'desc' }
        })
      ]);

      setStats(statsResponse.data);
      setRecentNotes(notesResponse.data.notes);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8 animate-fade-in">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-xl border border-white/20">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-3">
              Welcome back, {user.name}! 👋
            </h1>
            <p className="text-gray-600 text-lg">
              Here's what's happening in your NoteFlix dashboard
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="stats-card animate-slide-up hover:scale-105 transition-transform duration-300">
            <div className="flex items-center justify-between">
              <div>
                <div className="stats-number">{stats.notesUploaded}</div>
                <div className="stats-label">Notes Uploaded</div>
              </div>
              <div className="text-4xl opacity-20">📚</div>
            </div>
          </div>
          <div className="stats-card animate-slide-up hover:scale-105 transition-transform duration-300" style={{animationDelay: '0.1s'}}>
            <div className="flex items-center justify-between">
              <div>
                <div className="stats-number">{stats.totalUpvotes}</div>
                <div className="stats-label">Total Upvotes</div>
              </div>
              <div className="text-4xl opacity-20">👍</div>
            </div>
          </div>
          <div className="stats-card animate-slide-up hover:scale-105 transition-transform duration-300" style={{animationDelay: '0.2s'}}>
            <div className="flex items-center justify-between">
              <div>
                <div className="stats-number">{stats.totalDownloads}</div>
                <div className="stats-label">Total Downloads</div>
              </div>
              <div className="text-4xl opacity-20">📥</div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="card hover:shadow-xl transition-shadow duration-300">
            <div className="card-header">
              <h2 className="card-title flex items-center">
                <span className="mr-2">⚡</span>
                Quick Actions
              </h2>
              <p className="card-subtitle">Get started with these common tasks</p>
            </div>
            <div className="space-y-4">
              <Link to="/upload" className="btn btn-primary w-full group">
                <span className="group-hover:scale-110 transition-transform">📤</span>
                Upload New Note
              </Link>
              <Link to="/notes" className="btn btn-outline w-full group">
                <span className="group-hover:scale-110 transition-transform">🔍</span>
                Browse Notes
              </Link>
              <Link to="/profile" className="btn btn-outline w-full group">
                <span className="group-hover:scale-110 transition-transform">👤</span>
                View Profile
              </Link>
            </div>
          </div>

          <div className="card hover:shadow-xl transition-shadow duration-300">
            <div className="card-header">
              <h2 className="card-title flex items-center">
                <span className="mr-2">👤</span>
                Your Profile
              </h2>
              <p className="card-subtitle">Manage your account settings</p>
            </div>
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-xl font-bold shadow-lg">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-bold text-lg text-gray-900">{user.name}</p>
                  <p className="text-sm text-gray-600">{user.department} - {user.semester}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="badge badge-info">Reputation: {user.reputation}</span>
                {user.badges && user.badges.length > 0 && (
                  <span className="badge badge-success">{user.badges.length} Badges</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Recent Notes */}
        <div className="card hover:shadow-xl transition-shadow duration-300">
          <div className="card-header">
            <h2 className="card-title flex items-center">
              <span className="mr-2">📚</span>
              Recent Notes
            </h2>
            <p className="card-subtitle">Latest notes from the community</p>
          </div>
          {recentNotes.length > 0 ? (
            <div className="space-y-4">
              {recentNotes.map((note, index) => (
                <div key={note._id} className="note-card hover:shadow-lg transition-all duration-300 group">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="font-bold text-lg mb-2 text-gray-900 group-hover:text-blue-600 transition-colors">
                        {note.title}
                      </h3>
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">{note.description}</p>
                      <div className="flex flex-wrap items-center gap-3 text-sm">
                        <span className="badge badge-info">📚 {note.subject}</span>
                        <span className="badge badge-warning">🎓 {note.semester}</span>
                        <span className="badge badge-success">🏢 {note.branch}</span>
                        <span className="flex items-center text-gray-600">
                          <span className="mr-1">👍</span>
                          {note.upvotes || 0}
                        </span>
                        <span className="flex items-center text-gray-600">
                          <span className="mr-1">📥</span>
                          {note.downloads || 0}
                        </span>
                      </div>
                    </div>
                    <div className="ml-4">
                      <Link 
                        to={`/notes/${note._id}`}
                        className="btn btn-primary text-sm group-hover:scale-105 transition-transform"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
              <div className="text-center pt-4">
                <Link to="/notes" className="btn btn-outline">
                  View All Notes
                </Link>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📝</div>
              <p className="text-gray-500 mb-6 text-lg">No notes available yet</p>
              <Link to="/upload" className="btn btn-primary">
                Upload First Note
              </Link>
            </div>
          )}
        </div>

        {/* Study Tips */}
        <div className="mt-8 card hover:shadow-xl transition-shadow duration-300">
          <div className="card-header">
            <h2 className="card-title flex items-center">
              <span className="mr-2">💡</span>
              Study Tips
            </h2>
            <p className="card-subtitle">Tips to make the most of NoteFlix</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border border-blue-200 hover:shadow-md transition-shadow duration-300">
              <div className="text-3xl mb-3">📝</div>
              <h3 className="font-bold mb-3 text-blue-900">Upload Quality Notes</h3>
              <p className="text-sm text-blue-700">
                Share well-organized, clear notes to help your peers and earn reputation points.
              </p>
            </div>
            <div className="p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-xl border border-green-200 hover:shadow-md transition-shadow duration-300">
              <div className="text-3xl mb-3">👍</div>
              <h3 className="font-bold mb-3 text-green-900">Rate & Review</h3>
              <p className="text-sm text-green-700">
                Upvote helpful notes and leave constructive comments to build a better community.
              </p>
            </div>
            <div className="p-6 bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl border border-yellow-200 hover:shadow-md transition-shadow duration-300">
              <div className="text-3xl mb-3">🏷️</div>
              <h3 className="font-bold mb-3 text-yellow-900">Use Tags</h3>
              <p className="text-sm text-yellow-700">
                Add relevant tags to your notes to make them easier to find and discover.
              </p>
            </div>
            <div className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl border border-purple-200 hover:shadow-md transition-shadow duration-300">
              <div className="text-3xl mb-3">🎯</div>
              <h3 className="font-bold mb-3 text-purple-900">Be Specific</h3>
              <p className="text-sm text-purple-700">
                Include subject, semester, and branch information for better categorization.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
