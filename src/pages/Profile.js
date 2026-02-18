// import React, { useState, useEffect } from 'react';
// import { useAuth } from '../contexts/AuthContext';
// import axios from 'axios';

// const Profile = () => {
//   const { user, updateProfile } = useAuth();
//   const [profileData, setProfileData] = useState({
//     name: user?.name || '',
//     bio: user?.bio || '',
//     department: user?.department || '',
//     semester: user?.semester || ''
//   });
//   const [userNotes, setUserNotes] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState('');
//   const [success, setSuccess] = useState('');
//   const [activeTab, setActiveTab] = useState('profile');

//   const departments = [
//     'Computer Science',
//     'Information Technology',
//     'Electronics & Communication',
//     'Mechanical Engineering',
//     'Civil Engineering',
//     'Electrical Engineering',
//     'Chemical Engineering',
//     'Aerospace Engineering',
//     'Biotechnology',
//     'Other'
//   ];

//   const semesters = [
//     '1st Semester',
//     '2nd Semester',
//     '3rd Semester',
//     '4th Semester',
//     '5th Semester',
//     '6th Semester',
//     '7th Semester',
//     '8th Semester'
//   ];

//   useEffect(() => {
//     if (activeTab === 'notes') {
//       fetchUserNotes();
//     }
//   }, [activeTab]);

//   const fetchUserNotes = async () => {
//     try {
//       const response = await axios.get(`/api/users/${user._id}/notes`);
//       setUserNotes(response.data.notes);
//     } catch (error) {
//       console.error('Error fetching user notes:', error);
//     }
//   };

//   const [validationErrors, setValidationErrors] = useState({});

//   const validateProfileData = (data) => {
//     const errors = {};

//     // Name validation
//     if (!data.name.trim()) {
//       errors.name = 'Name is required';
//     } else if (data.name.trim().length < 2) {
//       errors.name = 'Name must be at least 2 characters long';
//     } else if (data.name.trim().length > 50) {
//       errors.name = 'Name cannot exceed 50 characters';
//     } else if (!/^[a-zA-Z\s.]+$/.test(data.name)) {
//       errors.name = 'Name can only contain letters, spaces, and dots';
//     }

//     // Bio validation
//     if (data.bio && data.bio.length > 500) {
//       errors.bio = 'Bio cannot exceed 500 characters';
//     }

//     // Department validation
//     if (!data.department) {
//       errors.department = 'Department is required';
//     } else if (!departments.includes(data.department)) {
//       errors.department = 'Please select a valid department';
//     }

//     // Semester validation
//     if (!data.semester) {
//       errors.semester = 'Semester is required';
//     } else if (!semesters.includes(data.semester)) {
//       errors.semester = 'Please select a valid semester';
//     }

//     return errors;
//   };

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setProfileData(prev => ({
//       ...prev,
//       [name]: value
//     }));

//     // Clear validation error for this field when user starts typing
//     if (validationErrors[name]) {
//       setValidationErrors(prev => ({
//         ...prev,
//         [name]: ''
//       }));
//     }
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError('');
//     setSuccess('');
    
//     // Validate form data
//     const errors = validateProfileData(profileData);
//     if (Object.keys(errors).length > 0) {
//       setValidationErrors(errors);
//       const firstError = Object.values(errors)[0];
//       setError(firstError);
//       return;
//     }

//     setLoading(true);
//     try {
//       // Sanitize data before sending
//       const sanitizedData = {
//         ...profileData,
//         name: profileData.name.trim(),
//         bio: profileData.bio?.trim() || '',
//         department: profileData.department.trim(),
//         semester: profileData.semester.trim()
//       };

//       const result = await updateProfile(sanitizedData);
//       if (result.success) {
//         setSuccess('Profile updated successfully! 🎉');
//         setValidationErrors({}); // Clear any validation errors
//       } else {
//         setError(result.error || 'Failed to update profile');
//       }
//     } catch (error) {
//       console.error('Profile update error:', error);
//       setError(error.response?.data?.message || 'Failed to update profile. Please try again.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const getBadgeColor = (badge) => {
//     const colors = {
//       contributor: 'badge-info',
//       top_contributor: 'badge-success',
//       helpful: 'badge-warning',
//       expert: 'badge-error',
//       mentor: 'badge-info'
//     };
//     return colors[badge] || 'badge-info';
//   };

//   const getBadgeLabel = (badge) => {
//     const labels = {
//       contributor: 'Contributor',
//       top_contributor: 'Top Contributor',
//       helpful: 'Helpful',
//       expert: 'Expert',
//       mentor: 'Mentor'
//     };
//     return labels[badge] || badge;
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 py-8">
//       <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
//         {/* Header */}
//         <div className="mb-8">
//           <h1 className="text-3xl font-bold text-gray-900 mb-2">
//             My Profile 👤
//           </h1>
//           <p className="text-gray-600">
//             Manage your account settings and view your contributions
//           </p>
//         </div>

//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
//           {/* Profile Sidebar */}
//           <div className="lg:col-span-1">
//             <div className="card">
//               <div className="text-center">
//                 <div className="w-24 h-24 bg-blue-600 rounded-full flex items-center justify-center text-white text-3xl font-bold mx-auto mb-4">
//                   {user.name.charAt(0).toUpperCase()}
//                 </div>
//                 <h2 className="text-xl font-semibold mb-2">{user.name}</h2>
//                 <p className="text-gray-600 mb-4">{user.department} - {user.semester}</p>
                
//                 <div className="space-y-3 mb-6">
//                   <div className="flex justify-between">
//                     <span className="text-gray-600">Reputation:</span>
//                     <span className="font-semibold">{user.reputation}</span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span className="text-gray-600">Notes Uploaded:</span>
//                     <span className="font-semibold">{user.notesUploaded}</span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span className="text-gray-600">Notes Downloaded:</span>
//                     <span className="font-semibold">{user.notesDownloaded}</span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span className="text-gray-600">Upvotes Received:</span>
//                     <span className="font-semibold">{user.upvotesReceived}</span>
//                   </div>
//                 </div>

//                 {user.badges && user.badges.length > 0 && (
//                   <div>
//                     <h3 className="font-semibold mb-3">Badges</h3>
//                     <div className="flex flex-wrap gap-2 justify-center">
//                       {user.badges.map((badge, index) => (
//                         <span key={index} className={`badge ${getBadgeColor(badge)}`}>
//                           {getBadgeLabel(badge)}
//                         </span>
//                       ))}
//                     </div>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>

//           {/* Main Content */}
//           <div className="lg:col-span-2">
//             {/* Tabs */}
//             <div className="mb-6">
//               <div className="border-b border-gray-200">
//                 <nav className="-mb-px flex space-x-8">
//                   <button
//                     onClick={() => setActiveTab('profile')}
//                     className={`py-2 px-1 border-b-2 font-medium text-sm ${
//                       activeTab === 'profile'
//                         ? 'border-blue-500 text-blue-600'
//                         : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
//                     }`}
//                   >
//                     Profile Settings
//                   </button>
//                   <button
//                     onClick={() => setActiveTab('notes')}
//                     className={`py-2 px-1 border-b-2 font-medium text-sm ${
//                       activeTab === 'notes'
//                         ? 'border-blue-500 text-blue-600'
//                         : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
//                     }`}
//                   >
//                     My Notes
//                   </button>
//                 </nav>
//               </div>
//             </div>

//             {/* Profile Settings Tab */}
//             {activeTab === 'profile' && (
//               <div className="card">
//                 <div className="card-header">
//                   <h2 className="card-title">Edit Profile</h2>
//                   <p className="card-subtitle">Update your personal information</p>
//                 </div>

//                 {error && (
//                   <div className="p-4 mb-6 rounded-lg bg-red-50 border border-red-200">
//                     <div className="flex">
//                       <div className="flex-shrink-0">
//                         <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
//                           <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
//                         </svg>
//                       </div>
//                       <div className="ml-3">
//                         <h3 className="text-sm font-medium text-red-800">Error</h3>
//                         <p className="mt-1 text-sm text-red-700">{error}</p>
//                       </div>
//                     </div>
//                   </div>
//                 )}

//                 {success && (
//                   <div className="p-4 mb-6 rounded-lg bg-green-50 border border-green-200">
//                     <div className="flex">
//                       <div className="flex-shrink-0">
//                         <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
//                           <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
//                         </svg>
//                       </div>
//                       <div className="ml-3">
//                         <h3 className="text-sm font-medium text-green-800">Success</h3>
//                         <p className="mt-1 text-sm text-green-700">{success}</p>
//                       </div>
//                     </div>
//                   </div>
//                 )}

//                 <form onSubmit={handleSubmit}>
//                   <div className="form-group">
//                     <label htmlFor="name" className="form-label">
//                       Full Name <span className="text-red-500">*</span>
//                     </label>
//                     <input
//                       type="text"
//                       id="name"
//                       name="name"
//                       className={`form-input ${validationErrors.name ? 'border-red-500' : ''}`}
//                       value={profileData.name}
//                       onChange={handleChange}
//                       onBlur={(e) => {
//                         const errors = validateProfileData({...profileData, name: e.target.value});
//                         if (errors.name) {
//                           setValidationErrors(prev => ({...prev, name: errors.name}));
//                         }
//                       }}
//                       required
//                       aria-describedby="name-error"
//                     />
//                     {validationErrors.name && (
//                       <p className="mt-1 text-sm text-red-600" id="name-error">
//                         ⚠️ {validationErrors.name}
//                       </p>
//                     )}
//                   </div>

//                   <div className="form-group">
//                     <label htmlFor="bio" className="form-label">
//                       Bio <span className="text-gray-400">(Optional)</span>
//                     </label>
//                     <textarea
//                       id="bio"
//                       name="bio"
//                       className={`form-textarea ${validationErrors.bio ? 'border-red-500' : ''}`}
//                       rows={3}
//                       placeholder="Tell us about yourself..."
//                       value={profileData.bio || ''}
//                       onChange={handleChange}
//                       maxLength={500}
//                       aria-describedby="bio-error bio-count"
//                     />
//                     <div className="flex justify-between mt-1">
//                       <p id="bio-count" className={`text-sm ${profileData.bio?.length >= 450 ? 'text-orange-500' : 'text-gray-500'}`}>
//                         {profileData.bio?.length || 0}/500 characters
//                       </p>
//                       {validationErrors.bio && (
//                         <p className="text-sm text-red-600" id="bio-error">
//                           ⚠️ {validationErrors.bio}
//                         </p>
//                       )}
//                     </div>
//                   </div>

//                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                     <div className="form-group">
//                       <label htmlFor="department" className="form-label">
//                         Department <span className="text-red-500">*</span>
//                       </label>
//                       <select
//                         id="department"
//                         name="department"
//                         className={`form-select ${validationErrors.department ? 'border-red-500' : ''}`}
//                         value={profileData.department}
//                         onChange={handleChange}
//                         onBlur={(e) => {
//                           const errors = validateProfileData({...profileData, department: e.target.value});
//                           if (errors.department) {
//                             setValidationErrors(prev => ({...prev, department: errors.department}));
//                           }
//                         }}
//                         required
//                         aria-describedby="department-error"
//                       >
//                         <option value="">Select Department</option>
//                         {departments.map(dept => (
//                           <option key={dept} value={dept}>{dept}</option>
//                         ))}
//                       </select>
//                       {validationErrors.department && (
//                         <p className="mt-1 text-sm text-red-600" id="department-error">
//                           ⚠️ {validationErrors.department}
//                         </p>
//                       )}
//                     </div>

//                     <div className="form-group">
//                       <label htmlFor="semester" className="form-label">
//                         Semester <span className="text-red-500">*</span>
//                       </label>
//                       <select
//                         id="semester"
//                         name="semester"
//                         className={`form-select ${validationErrors.semester ? 'border-red-500' : ''}`}
//                         value={profileData.semester}
//                         onChange={handleChange}
//                         onBlur={(e) => {
//                           const errors = validateProfileData({...profileData, semester: e.target.value});
//                           if (errors.semester) {
//                             setValidationErrors(prev => ({...prev, semester: errors.semester}));
//                           }
//                         }}
//                         required
//                         aria-describedby="semester-error"
//                       >
//                         <option value="">Select Semester</option>
//                         {semesters.map(sem => (
//                           <option key={sem} value={sem}>{sem}</option>
//                         ))}
//                       </select>
//                       {validationErrors.semester && (
//                         <p className="mt-1 text-sm text-red-600" id="semester-error">
//                           ⚠️ {validationErrors.semester}
//                         </p>
//                       )}
//                     </div>
//                   </div>

//                   <div className="flex justify-end">
//                     <button
//                       type="submit"
//                       disabled={loading}
//                       className="btn btn-primary"
//                     >
//                       {loading ? (
//                         <div className="flex items-center">
//                           <div className="spinner mr-2"></div>
//                           Updating...
//                         </div>
//                       ) : (
//                         'Update Profile'
//                       )}
//                     </button>
//                   </div>
//                 </form>
//               </div>
//             )}

//             {/* My Notes Tab */}
//             {activeTab === 'notes' && (
//               <div className="card">
//                 <div className="card-header">
//                   <h2 className="card-title">My Notes</h2>
//                   <p className="card-subtitle">Notes you've uploaded to the community</p>
//                 </div>

//                 {userNotes.length > 0 ? (
//                   <div className="space-y-4">
//                     {userNotes.map((note) => (
//                       <div key={note._id} className="p-4 border border-gray-200 rounded-lg">
//                         <div className="flex justify-between items-start">
//                           <div className="flex-1">
//                             <h3 className="font-semibold text-lg mb-1">{note.title}</h3>
//                             <p className="text-gray-600 text-sm mb-2">{note.description}</p>
//                             <div className="flex items-center space-x-4 text-sm text-gray-500">
//                               <span>📚 {note.subject}</span>
//                               <span>🎓 {note.semester}</span>
//                               <span>🏢 {note.branch}</span>
//                               <span>👍 {note.upvotes}</span>
//                               <span>📥 {note.downloads}</span>
//                               <span>👁️ {note.views}</span>
//                             </div>
//                           </div>
//                           <div className="ml-4">
//                             <span className={`badge ${note.isApproved ? 'badge-success' : 'badge-warning'}`}>
//                               {note.isApproved ? 'Approved' : 'Pending'}
//                             </span>
//                           </div>
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 ) : (
//                   <div className="text-center py-8">
//                     <div className="text-6xl mb-4">📚</div>
//                     <h3 className="text-xl font-semibold text-gray-900 mb-2">No notes uploaded yet</h3>
//                     <p className="text-gray-600 mb-6">
//                       Start sharing your knowledge with the community by uploading your first note.
//                     </p>
//                     <a href="/upload" className="btn btn-primary">
//                       Upload Note
//                     </a>
//                   </div>
//                 )}
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Profile;

// import React, { useState } from "react";
// import { useAuth } from "../contexts/AuthContext";

// const Profile = () => {
//   const { user, updateProfile } = useAuth();
//   const [profileData, setProfileData] = useState({
//     name: user?.name || "",
//     bio: user?.bio || "",
//     department: user?.department || "",
//     semester: user?.semester || "",
//   });

//   const [errors, setErrors] = useState({});
//   const [message, setMessage] = useState("");
//   const [loading, setLoading] = useState(false);

//   const departments = [
//     "Computer Science",
//     "Information Technology",
//     "Mechanical Engineering",
//     "Civil Engineering",
//   ];

//   const semesters = [
//     "1st Semester",
//     "2nd Semester",
//     "3rd Semester",
//     "4th Semester",
//     "5th Semester",
//     "6th Semester",
//     "7th Semester",
//     "8th Semester",
//   ];

//   // Validation Function
//   const validateField = (name, value) => {
//     switch (name) {
//       case "name":
//         if (!value.trim()) return "Name is required.";
//         if (value.length < 2) return "Name must be at least 2 characters.";
//         if (value.length > 50) return "Name cannot exceed 50 characters.";
//         if (!/^[A-Za-z\s.]+$/.test(value))
//           return "Name can only contain letters, spaces, and dots.";
//         if (/[@#$%^&*()_+=\[{\]};:'"\\|<>/?]/.test(value))
//           return "Special characters are not allowed in name.";
//         return "";
//       case "bio":
//         if (value.length > 500) return "Bio cannot exceed 500 characters.";
//         if (/[@#$%^&*_=<>]/.test(value))
//           return "Bio cannot contain special characters.";
//         if (/<[^>]*script|<\/script>/i.test(value))
//           return "HTML or script tags are not allowed.";
//         return "";
//       case "department":
//         if (!value) return "Please select a department.";
//         if (!departments.includes(value))
//           return "Invalid department selected.";
//         return "";
//       case "semester":
//         if (!value) return "Please select a semester.";
//         if (!semesters.includes(value)) return "Invalid semester selected.";
//         return "";
//       default:
//         return "";
//     }
//   };

//   // Real-time input handler
//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     const newValue = value.replace(/[<>]/g, ""); // prevent tags
//     setProfileData((prev) => ({ ...prev, [name]: newValue }));

//     // Validate on change
//     const errorMessage = validateField(name, newValue);
//     setErrors((prev) => ({ ...prev, [name]: errorMessage }));
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setMessage("");

//     // Validate all fields before submit
//     const newErrors = {};
//     Object.keys(profileData).forEach((key) => {
//       const err = validateField(key, profileData[key]);
//       if (err) newErrors[key] = err;
//     });

//     if (Object.keys(newErrors).length > 0) {
//       setErrors(newErrors);
//       setMessage("❌ Please fix the errors before submitting.");
//       return;
//     }

//     setLoading(true);
//     try {
//       const result = await updateProfile(profileData);
//       if (result.success) {
//         setMessage("✅ Profile updated successfully!");
//         setErrors({});
//       } else {
//         setMessage("❌ Failed to update profile.");
//       }
//     } catch (err) {
//       console.error(err);
//       setMessage("❌ Error while updating profile.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="max-w-2xl mx-auto mt-10 bg-white p-6 rounded-xl shadow">
//       <h2 className="text-2xl font-bold mb-4">Edit Profile</h2>

//       {message && (
//         <p
//           className={`mb-4 text-sm ${
//             message.startsWith("✅") ? "text-green-600" : "text-red-600"
//           }`}
//         >
//           {message}
//         </p>
//       )}

//       <form onSubmit={handleSubmit} noValidate>
//         {/* Name */}
//         <div className="mb-4">
//           <label className="block text-gray-700 font-medium">Full Name *</label>
//           <input
//             type="text"
//             name="name"
//             value={profileData.name}
//             onChange={handleChange}
//             className={`w-full p-2 border rounded ${
//               errors.name ? "border-red-500" : "border-gray-300"
//             }`}
//           />
//           {errors.name && (
//             <p className="text-red-500 text-sm mt-1">⚠️ {errors.name}</p>
//           )}
//         </div>

//         {/* Bio */}
//         <div className="mb-4">
//           <label className="block text-gray-700 font-medium">Bio</label>
//           <textarea
//             name="bio"
//             rows="3"
//             value={profileData.bio}
//             onChange={handleChange}
//             className={`w-full p-2 border rounded ${
//               errors.bio ? "border-red-500" : "border-gray-300"
//             }`}
//           ></textarea>
//           <div className="flex justify-between text-sm">
//             <span>{profileData.bio.length}/500</span>
//             {errors.bio && (
//               <p className="text-red-500 text-sm mt-1">⚠️ {errors.bio}</p>
//             )}
//           </div>
//         </div>

//         {/* Department */}
//         <div className="mb-4">
//           <label className="block text-gray-700 font-medium">
//             Department *
//           </label>
//           <select
//             name="department"
//             value={profileData.department}
//             onChange={handleChange}
//             className={`w-full p-2 border rounded ${
//               errors.department ? "border-red-500" : "border-gray-300"
//             }`}
//           >
//             <option value="">Select Department</option>
//             {departments.map((dept) => (
//               <option key={dept} value={dept}>
//                 {dept}
//               </option>
//             ))}
//           </select>
//           {errors.department && (
//             <p className="text-red-500 text-sm mt-1">⚠️ {errors.department}</p>
//           )}
//         </div>

//         {/* Semester */}
//         <div className="mb-4">
//           <label className="block text-gray-700 font-medium">Semester *</label>
//           <select
//             name="semester"
//             value={profileData.semester}
//             onChange={handleChange}
//             className={`w-full p-2 border rounded ${
//               errors.semester ? "border-red-500" : "border-gray-300"
//             }`}
//           >
//             <option value="">Select Semester</option>
//             {semesters.map((sem) => (
//               <option key={sem} value={sem}>
//                 {sem}
//               </option>
//             ))}
//           </select>
//           {errors.semester && (
//             <p className="text-red-500 text-sm mt-1">⚠️ {errors.semester}</p>
//           )}
//         </div>

//         {/* Submit */}
//         <button
//           type="submit"
//           disabled={loading}
//           className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
//         >
//           {loading ? "Updating..." : "Update Profile"}
//         </button>
//       </form>
//     </div>
//   );
// };

// export default Profile;

// import React, { useState, useEffect } from "react";
// import { useAuth } from "../contexts/AuthContext";

// const departments = [
//   "Computer Science",
//   "Information Technology",
//   "Mechanical Engineering",
//   "Civil Engineering",
// ];

// const semesters = [
//   "1st Semester",
//   "2nd Semester",
//   "3rd Semester",
//   "4th Semester",
//   "5th Semester",
//   "6th Semester",
//   "7th Semester",
//   "8th Semester",
// ];

// const Profile = () => {
//   const { user, updateProfile } = useAuth();

//   // Always initialize with current user data once loaded
//   const [profileData, setProfileData] = useState({
//     name: "",
//     bio: "",
//     department: "",
//     semester: "",
//   });

//   useEffect(() => {
//     if (user) {
//       setProfileData({
//         name: user.name || "",
//         bio: user.bio || "",
//         department: user.department || "",
//         semester: user.semester || "",
//       });
//     }
//   }, [user]);

//   const [errors, setErrors] = useState({});
//   const [message, setMessage] = useState("");
//   const [loading, setLoading] = useState(false);

//   // Strict validation function for all fields
//   const validateField = (name, value) => {
//     switch (name) {
//       case "name":
//         if (!value.trim()) return "Name is required.";
//         if (value.length < 2) return "Name must be at least 2 characters.";
//         if (value.length > 50) return "Name cannot exceed 50 characters.";
//         if (!/^[A-Za-z\s.]+$/.test(value))
//           return "Name can only contain letters, spaces, and dots.";
//         return "";
//       case "bio":
//         if (value.length > 500) return "Bio cannot exceed 500 characters.";
//         if (/[@#$%^&*_=<>]/.test(value))
//           return "Bio cannot contain special characters.";
//         if (/<[^>]*script|<\/script>/i.test(value))
//           return "HTML or script tags are not allowed.";
//         return "";
//       case "department":
//         if (!value) return "Please select a department.";
//         if (!departments.includes(value)) return "Invalid department selected.";
//         return "";
//       case "semester":
//         if (!value) return "Please select a semester.";
//         if (!semesters.includes(value)) return "Invalid semester selected.";
//         return "";
//       default:
//         return "";
//     }
//   };

//   // Runs validation per field and primes error states
//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     const newValue = value.replace(/[<>]/g, ""); // prevent tags
//     setProfileData((prev) => ({ ...prev, [name]: newValue }));

//     const errorMessage = validateField(name, newValue);
//     setErrors((prev) => ({ ...prev, [name]: errorMessage }));
//     setMessage(""); // Clear form-level messages on any input change
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setMessage("");

//     // Validate all fields before submit
//     const newErrors = {};
//     Object.entries(profileData).forEach(([key, value]) => {
//       const err = validateField(key, value);
//       if (err) newErrors[key] = err;
//     });

//     setErrors(newErrors);

//     if (Object.keys(newErrors).length > 0) {
//       setMessage("❌ Please fix the errors before submitting.");
//       return;
//     }

//     setLoading(true);
//     try {
//       const result = await updateProfile(profileData);
//       if (result.success) {
//         setMessage("✅ Profile updated successfully!");
//         setErrors({});
//       } else {
//         setMessage(`❌ ${result.error || "Failed to update profile."}`);
//       }
//     } catch (err) {
//       console.error(err);
//       setMessage("❌ Error while updating profile.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="max-w-2xl mx-auto mt-10 bg-white p-6 rounded-xl shadow">
//       <h2 className="text-2xl font-bold mb-4">Edit Profile</h2>

//       {message && (
//         <p
//           className={`mb-4 text-sm ${
//             message.startsWith("✅") ? "text-green-600" : "text-red-600"
//           }`}
//         >
//           {message}
//         </p>
//       )}

//       <form onSubmit={handleSubmit} noValidate>
//         {/* Name */}
//         <div className="mb-4">
//           <label className="block text-gray-700 font-medium">
//             Full Name *
//           </label>
//           <input
//             type="text"
//             name="name"
//             value={profileData.name}
//             onChange={handleChange}
//             className={`w-full p-2 border rounded ${
//               errors.name ? "border-red-500" : "border-gray-300"
//             }`}
//             autoComplete="name"
//           />
//           {errors.name && (
//             <p className="text-red-500 text-sm mt-1">⚠️ {errors.name}</p>
//           )}
//         </div>

//         {/* Bio */}
//         <div className="mb-4">
//           <label className="block text-gray-700 font-medium">Bio</label>
//           <textarea
//             name="bio"
//             rows="3"
//             value={profileData.bio}
//             onChange={handleChange}
//             className={`w-full p-2 border rounded ${
//               errors.bio ? "border-red-500" : "border-gray-300"
//             }`}
//             autoComplete="off"
//           ></textarea>
//           <div className="flex justify-between text-sm">
//             <span>{profileData.bio.length}/500</span>
//             {errors.bio && (
//               <p className="text-red-500 text-sm mt-1">⚠️ {errors.bio}</p>
//             )}
//           </div>
//         </div>

//         {/* Department */}
//         <div className="mb-4">
//           <label className="block text-gray-700 font-medium">
//             Department *
//           </label>
//           <select
//             name="department"
//             value={profileData.department}
//             onChange={handleChange}
//             className={`w-full p-2 border rounded ${
//               errors.department ? "border-red-500" : "border-gray-300"
//             }`}
//             autoComplete="organization"
//           >
//             <option value="">Select Department</option>
//             {departments.map((dept) => (
//               <option key={dept} value={dept}>{dept}</option>
//             ))}
//           </select>
//           {errors.department && (
//             <p className="text-red-500 text-sm mt-1">⚠️ {errors.department}</p>
//           )}
//         </div>

//         {/* Semester */}
//         <div className="mb-4">
//           <label className="block text-gray-700 font-medium">Semester *</label>
//           <select
//             name="semester"
//             value={profileData.semester}
//             onChange={handleChange}
//             className={`w-full p-2 border rounded ${
//               errors.semester ? "border-red-500" : "border-gray-300"
//             }`}
//             autoComplete="off"
//           >
//             <option value="">Select Semester</option>
//             {semesters.map((sem) => (
//               <option key={sem} value={sem}>{sem}</option>
//             ))}
//           </select>
//           {errors.semester && (
//             <p className="text-red-500 text-sm mt-1">⚠️ {errors.semester}</p>
//           )}
//         </div>

//         {/* Submit */}
//         <button
//           type="submit"
//           disabled={loading}
//           className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
//         >
//           {loading ? "Updating..." : "Update Profile"}
//         </button>
//       </form>
//     </div>
//   );
// };

// export default Profile;

import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";

const departments = [
  "Computer Science",
  "Information Technology",
  "Mechanical Engineering",
  "Civil Engineering",
];

const semesters = [
  "1st Semester",
  "2nd Semester",
  "3rd Semester",
  "4th Semester",
  "5th Semester",
  "6th Semester",
  "7th Semester",
  "8th Semester",
];

const Profile = () => {
  const { user, updateProfile } = useAuth();

  // Initialize profile data once user data is available
  const [profileData, setProfileData] = useState({
    name: "",
    bio: "",
    department: "",
    semester: "",
  });

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || "",
        bio: user.bio || "",
        department: user.department || "",
        semester: user.semester || "",
      });
    }
  }, [user]);

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Validation function for all fields
  const validateField = (name, value) => {
    switch (name) {
      case "name":
        if (!value.trim()) return "Name is required.";
        if (value.length < 2) return "Name must be at least 2 characters.";
        if (value.length > 50) return "Name cannot exceed 50 characters.";
        if (!/^[A-Za-z\s.]+$/.test(value))
          return "Name can only contain letters, spaces, and dots.";
        return "";
      case "bio":
        if (value.length > 500) return "Bio cannot exceed 500 characters.";
        if (/[@#$%^&*_=<>]/.test(value))
          return "Bio cannot contain special characters.";
        if (/<[^>]*script|<\/script>/i.test(value))
          return "HTML or script tags are not allowed.";
        return "";
      case "department":
        if (!value) return "Please select a department.";
        if (!departments.includes(value)) return "Invalid department selected.";
        return "";
      case "semester":
        if (!value) return "Please select a semester.";
        if (!semesters.includes(value)) return "Invalid semester selected.";
        return "";
      default:
        return "";
    }
  };

  // Handle input changes with realtime validation
  const handleChange = (e) => {
    const { name, value } = e.target;
    const newValue = value.replace(/[<>]/g, ""); // sanitizing inputs
    setProfileData((prev) => ({ ...prev, [name]: newValue }));

    const errorMessage = validateField(name, newValue);
    setErrors((prev) => ({ ...prev, [name]: errorMessage }));

    setMessage(""); // clear any form-wide message on input change
  };

  // Handle form submission with validation enforcement
  // const handleSubmit = async (e) => {
  //   e.preventDefault();
  //   setMessage("");

  //   // Validate all fields before submit
  //   const newErrors = {};
  //   Object.entries(profileData).forEach(([key, value]) => {
  //     const error = validateField(key, value);
  //     if (error) newErrors[key] = error;
  //   });

  //   setErrors(newErrors);

  //   // Block submission if any validation error exists
  //   if (Object.values(newErrors).some((errMsg) => errMsg.length > 0)) {
  //     setMessage("❌ Please fix the errors before submitting.");
  //     return;
  //   }

  //   setLoading(true);
  //   try {
  //     const result = await updateProfile(profileData);
  //     if (result.success) {
  //       setMessage("✅ Profile updated successfully!");
  //       setErrors({});
  //     } else {
  //       setMessage(`❌ ${result.error || "Failed to update profile."}`);
  //     }
  //   } catch (err) {
  //     console.error(err);
  //     setMessage("❌ Error while updating profile.");
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleSubmit = async (e) => {
  e.preventDefault();
  setMessage("");

  // Validate all fields before submission
  const newErrors = {};
  Object.entries(profileData).forEach(([key, value]) => {
    const error = validateField(key, value);
    if (error) newErrors[key] = error;
  });

  setErrors(newErrors);

  // Block submission if any validation error exists
  if (Object.values(newErrors).some((errMsg) => errMsg && errMsg.length > 0)) {
    setMessage("❌ Please fix the errors before submitting.");
    return;
  }

  setLoading(true);

  try {
    const result = await updateProfile(profileData);
    console.log("Update profile result:", result); // Debug log

    if (result.success) {
      setMessage("✅ Profile updated successfully!");
      setErrors({});
    } else {
      setMessage(`❌ ${result.error || "Failed to update profile."}`);
    }
  } catch (err) {
    console.error("Error updating profile:", err);
    setMessage("❌ Error while updating profile.");
  } finally {
    setLoading(false);
  }
};


  return (
    <div className="max-w-2xl mx-auto mt-10 bg-white p-6 rounded-xl shadow">
      <h2 className="text-2xl font-bold mb-4">Edit Profile</h2>

      {message && (
        <p
          className={`mb-4 text-sm ${
            message.startsWith("✅") ? "text-green-600" : "text-red-600"
          }`}
        >
          {message}
        </p>
      )}

      <form onSubmit={handleSubmit} noValidate>
        {/* Name */}
        <div className="mb-4">
          <label className="block text-gray-700 font-medium">Full Name *</label>
          <input
            type="text"
            name="name"
            value={profileData.name}
            onChange={handleChange}
            className={`w-full p-2 border rounded ${
              errors.name ? "border-red-500" : "border-gray-300"
            }`}
            autoComplete="name"
          />
          {errors.name && (
            <p className="text-red-500 text-sm mt-1">⚠️ {errors.name}</p>
          )}
        </div>

        {/* Bio */}
        <div className="mb-4">
          <label className="block text-gray-700 font-medium">Bio</label>
          <textarea
            name="bio"
            rows="3"
            value={profileData.bio}
            onChange={handleChange}
            className={`w-full p-2 border rounded ${
              errors.bio ? "border-red-500" : "border-gray-300"
            }`}
            autoComplete="off"
          ></textarea>
          <div className="flex justify-between text-sm">
            <span>{profileData.bio.length}/500</span>
            {errors.bio && (
              <p className="text-red-500 text-sm mt-1">⚠️ {errors.bio}</p>
            )}
          </div>
        </div>

        {/* Department */}
        <div className="mb-4">
          <label className="block text-gray-700 font-medium">Department *</label>
          <select
            name="department"
            value={profileData.department}
            onChange={handleChange}
            className={`w-full p-2 border rounded ${
              errors.department ? "border-red-500" : "border-gray-300"
            }`}
            autoComplete="organization"
          >
            <option value="">Select Department</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
          {errors.department && (
            <p className="text-red-500 text-sm mt-1">⚠️ {errors.department}</p>
          )}
        </div>

        {/* Semester */}
        <div className="mb-4">
          <label className="block text-gray-700 font-medium">Semester *</label>
          <select
            name="semester"
            value={profileData.semester}
            onChange={handleChange}
            className={`w-full p-2 border rounded ${
              errors.semester ? "border-red-500" : "border-gray-300"
            }`}
            autoComplete="off"
          >
            <option value="">Select Semester</option>
            {semesters.map((sem) => (
              <option key={sem} value={sem}>
                {sem}
              </option>
            ))}
          </select>
          {errors.semester && (
            <p className="text-red-500 text-sm mt-1">⚠️ {errors.semester}</p>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
        >
          {loading ? "Updating..." : "Update Profile"}
        </button>
      </form>
    </div>
  );
};

export default Profile;
