# NoteFlix - Peer Notes Exchange Platform

NoteFlix is a comprehensive peer-to-peer notes exchange platform designed for students to share, discover, and collaborate on study materials. Built with React and Node.js, it features a modern UI, robust authentication, and gamification elements to encourage knowledge sharing.

## 🚀 Features

### Core Functionality
- **User Authentication**: Secure email/password login and registration
- **Note Management**: Upload, browse, and download study materials (PDF, DOC, TXT)
- **Categorization**: Organize notes by subject, semester, and branch
- **Search & Filter**: Advanced search with multiple filter options
- **File Upload**: Support for PDF, DOC, DOCX, and TXT files (up to 10MB)

### Community Features
- **Upvoting System**: Rate and recognize quality content
- **Comments**: Engage with notes through comments
- **User Profiles**: Comprehensive user profiles with statistics
- **Reputation System**: Earn reputation points for contributions
- **Badges**: Recognition system for top contributors

### Admin Features
- **Content Moderation**: Review and approve reported content
- **User Management**: Manage user roles and account status
- **Analytics Dashboard**: Platform statistics and insights

## 🛠️ Tech Stack

### Frontend
- **React 18**: Modern React with hooks
- **React Router**: Client-side routing
- **Axios**: HTTP client for API calls
- **CSS3**: Custom styling with modern design patterns

### Backend
- **Node.js**: Server runtime
- **Express.js**: Web framework
- **MongoDB**: Database with Mongoose ODM
- **JWT**: Authentication tokens
- **Multer**: File upload handling
- **bcryptjs**: Password hashing

## 📋 Prerequisites

Before running the application, make sure you have:

- Node.js (v14 or higher)
- MongoDB Atlas account (or local MongoDB instance)
- Git

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd noteflix
```

### 2. Install Dependencies
```bash
# Install server dependencies
npm install

# Install client dependencies (if not already installed)
npm install
```

### 3. Environment Configuration
Create a `.env` file in the root directory with the following variables:

```env
# MongoDB Atlas Connection String
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/noteflix?retryWrites=true&w=majority

# JWT Secret Key
JWT_SECRET=your_super_secret_jwt_key_here

# Server Port
PORT=5000

# File Upload Settings
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads
```

### 4. MongoDB Atlas Setup
1. Create a MongoDB Atlas account at [mongodb.com](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster
3. Create a database user
4. Whitelist your IP address
5. Get your connection string and update the `MONGODB_URI` in your `.env` file

### 5. Create Upload Directory
```bash
mkdir uploads
```

## 🏃‍♂️ Running the Application

### Development Mode
```bash
# Start both server and client concurrently
npm run dev

# Or start them separately:
# Terminal 1 - Start server
npm run server

# Terminal 2 - Start client
npm start
```

### Production Mode
```bash
# Build the React app
npm run build

# Start the server
npm start
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 📁 Project Structure

```
noteflix/
├── public/                 # Static files
├── src/                   # React frontend
│   ├── components/        # Reusable components
│   ├── contexts/          # React contexts
│   ├── pages/            # Page components
│   ├── App.js            # Main app component
│   └── index.js          # Entry point
├── server/               # Node.js backend
│   ├── models/           # MongoDB models
│   ├── routes/           # API routes
│   ├── middleware/       # Custom middleware
│   └── index.js          # Server entry point
├── uploads/              # File upload directory
├── config.js             # Configuration
└── package.json          # Dependencies
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### Notes
- `GET /api/notes` - Get all notes (with filters)
- `GET /api/notes/:id` - Get note by ID
- `POST /api/notes` - Upload new note
- `PUT /api/notes/:id` - Update note
- `DELETE /api/notes/:id` - Delete note
- `POST /api/notes/:id/vote` - Upvote/downvote note
- `POST /api/notes/:id/comments` - Add comment
- `GET /api/notes/:id/download` - Download note

### Users
- `GET /api/users/:id` - Get user profile
- `GET /api/users/leaderboard/top-contributors` - Get leaderboard
- `GET /api/users/:id/notes` - Get user's notes

### Categories
- `GET /api/categories` - Get all categories
- `GET /api/categories/data/subjects` - Get subjects list
- `GET /api/categories/data/semesters` - Get semesters list
- `GET /api/categories/data/branches` - Get branches list

## 🎯 Usage Guide

### For Students
1. **Register**: Create an account with your academic details
2. **Upload Notes**: Share your study materials with the community
3. **Browse & Download**: Find relevant notes using search and filters
4. **Engage**: Upvote quality content and leave helpful comments
5. **Build Reputation**: Earn points and badges for contributions

### For Admins
1. **Content Moderation**: Review reported notes and take appropriate action
2. **User Management**: Manage user roles and account status
3. **Platform Analytics**: Monitor platform health and user engagement

## 🔒 Security Features

- Password hashing with bcrypt
- JWT-based authentication
- File type validation
- File size limits
- Input sanitization
- CORS protection

## 🎨 UI/UX Features

- Responsive design for all devices
- Modern, clean interface
- Intuitive navigation
- Loading states and error handling
- Accessibility considerations
- Dark/light theme support (planned)

## 🚀 Deployment

### Heroku Deployment
1. Create a Heroku app
2. Set environment variables in Heroku dashboard
3. Connect your GitHub repository
4. Deploy the application

### Vercel Deployment (Frontend)
1. Connect your GitHub repository to Vercel
2. Set build command: `npm run build`
3. Set output directory: `build`
4. Deploy

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the GitHub repository
- Contact the development team

## 🔮 Future Enhancements

- Real-time notifications
- Advanced search with AI
- Mobile app (React Native)
- Video note support
- Study groups and collaboration
- Integration with learning management systems
- Advanced analytics and insights

---

**NoteFlix** - Empowering students through collaborative learning! 📚✨
# Noteflix
