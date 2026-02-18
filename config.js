module.exports = {
  // MongoDB Atlas Connection String
  // Replace with your actual MongoDB Atlas connection string
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb+srv://username:password@cluster.mongodb.net/noteflix?retryWrites=true&w=majority',
  
  // JWT Secret Key
  JWT_SECRET: process.env.JWT_SECRET || 'your_super_secret_jwt_key_here',
  
  // Server Port
  PORT: process.env.PORT || 5000,
  
  // File Upload Settings
  MAX_FILE_SIZE: 10485760, // 10MB
  UPLOAD_PATH: './uploads'
};
