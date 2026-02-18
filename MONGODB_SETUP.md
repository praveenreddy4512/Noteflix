# MongoDB Atlas Setup Guide

## Prerequisites
- A MongoDB Atlas account (free tier available)
- Node.js and npm installed

## Step 1: Create MongoDB Atlas Account
1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Sign up for a free account
3. Create a new cluster (choose the free M0 tier)

## Step 2: Configure Database Access
1. In your Atlas dashboard, go to "Database Access"
2. Click "Add New Database User"
3. Create a username and password (save these credentials)
4. Set privileges to "Read and write to any database"

## Step 3: Configure Network Access
1. Go to "Network Access" in your Atlas dashboard
2. Click "Add IP Address"
3. For development, you can add "0.0.0.0/0" to allow access from anywhere
4. For production, add only your server's IP address

## Step 4: Get Connection String
1. Go to "Clusters" in your Atlas dashboard
2. Click "Connect" on your cluster
3. Choose "Connect your application"
4. Copy the connection string
5. Replace `<password>` with your database user password
6. Replace `<dbname>` with your database name (e.g., "noteflix")

## Step 5: Configure Environment Variables
1. Create a `.env` file in your project root
2. Add the following variables:

```env
# MongoDB Atlas Connection
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/noteflix?retryWrites=true&w=majority

# JWT Secret Key
JWT_SECRET=your_super_secret_jwt_key_here_change_this_in_production

# Server Port
PORT=5000

# File Upload Settings
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads
```

## Step 6: Test Connection
1. Start your server: `npm run server`
2. Check the console for connection success message
3. You should see: "✅ Connected to MongoDB successfully!"

## Troubleshooting
- Make sure your IP address is whitelisted in Network Access
- Verify your username and password are correct
- Check that your cluster is running (not paused)
- Ensure the connection string format is correct

## Security Notes
- Never commit your `.env` file to version control
- Use strong passwords for database users
- In production, restrict network access to specific IP addresses
- Use environment-specific JWT secrets
