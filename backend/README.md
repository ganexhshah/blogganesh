# Blog Platform Backend API

A robust Node.js backend API for Ganesh Shah's blog platform with MongoDB database and Cloudinary image storage.

## 🚀 Features

- **Authentication & Authorization**
  - JWT-based authentication
  - Google OAuth integration
  - Role-based access control (User, Author, Admin)
  - Session management

- **Blog Management**
  - CRUD operations for blog posts
  - Rich text content support
  - Categories and tags
  - Featured posts
  - View tracking
  - Like/bookmark system

- **Comment System**
  - Nested comments (replies)
  - Like system for comments
  - Comment moderation
  - Report functionality

- **User Management**
  - User profiles with avatars
  - Social links
  - User statistics
  - Admin user management

- **File Upload**
  - Cloudinary integration
  - Image optimization
  - Multiple file upload support
  - Avatar upload

- **Security**
  - Rate limiting
  - CORS protection
  - Helmet security headers
  - Input validation
  - Password hashing

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT + Passport.js (Google OAuth)
- **File Storage**: Cloudinary
- **Validation**: Express Validator
- **Security**: Helmet, CORS, Rate Limiting
- **Development**: Nodemon, Morgan logging

## 📋 Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or MongoDB Atlas)
- Cloudinary account
- Google OAuth credentials (optional)

## ⚙️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env
   ```
   
   Update the `.env` file with your configuration:
   ```env
   # Server Configuration
   PORT=5000
   NODE_ENV=development
   
   # Database
   MONGODB_URI=mongodb://localhost:27017/blog-platform
   
   # JWT
   JWT_SECRET=your-super-secret-jwt-key-here
   JWT_EXPIRE=7d
   
   # Cloudinary
   CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
   CLOUDINARY_API_KEY=your-cloudinary-api-key
   CLOUDINARY_API_SECRET=your-cloudinary-api-secret
   
   # Google OAuth
   GOOGLE_CLIENT_ID=your-google-client-id
   GOOGLE_CLIENT_SECRET=your-google-client-secret
   
   # Session
   SESSION_SECRET=your-session-secret-key
   
   # Frontend URL
   FRONTEND_URL=http://localhost:3000
   ```

4. **Create uploads directory**
   ```bash
   mkdir -p uploads/temp
   ```

5. **Seed the database (optional)**
   ```bash
   node scripts/seedData.js
   ```

6. **Start the server**
   ```bash
   # Development
   npm run dev
   
   # Production
   npm start
   ```

## 📚 API Documentation

### Authentication Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| POST | `/api/auth/register` | Register new user | Public |
| POST | `/api/auth/login` | Login user | Public |
| GET | `/api/auth/google` | Google OAuth login | Public |
| GET | `/api/auth/google/callback` | Google OAuth callback | Public |
| GET | `/api/auth/me` | Get current user | Private |
| PUT | `/api/auth/profile` | Update user profile | Private |
| POST | `/api/auth/logout` | Logout user | Private |

### Blog Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| GET | `/api/blogs` | Get all blogs | Public |
| GET | `/api/blogs/:slug` | Get single blog | Public |
| POST | `/api/blogs` | Create new blog | Author/Admin |
| PUT | `/api/blogs/:id` | Update blog | Author/Admin |
| DELETE | `/api/blogs/:id` | Delete blog | Author/Admin |
| POST | `/api/blogs/:id/like` | Like/unlike blog | Private |
| POST | `/api/blogs/:id/bookmark` | Bookmark/unbookmark blog | Private |
| GET | `/api/blogs/featured` | Get featured blogs | Public |
| GET | `/api/blogs/trending` | Get trending blogs | Public |

### Comment Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| GET | `/api/comments/blog/:blogId` | Get blog comments | Public |
| POST | `/api/comments` | Create comment | Private |
| PUT | `/api/comments/:id` | Update comment | Private |
| DELETE | `/api/comments/:id` | Delete comment | Private |
| POST | `/api/comments/:id/like` | Like/unlike comment | Private |
| POST | `/api/comments/:id/report` | Report comment | Private |
| GET | `/api/comments/user/:userId` | Get user comments | Public |

### User Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| GET | `/api/users` | Get all users | Admin |
| GET | `/api/users/:id` | Get single user | Public |
| GET | `/api/users/:id/blogs` | Get user's blogs | Public |
| GET | `/api/users/role/authors` | Get authors | Public |
| PUT | `/api/users/:id/role` | Update user role | Admin |
| PUT | `/api/users/:id/deactivate` | Deactivate user | Admin |
| GET | `/api/users/:id/stats` | Get user statistics | Public |

### Upload Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|---------|
| POST | `/api/upload/image` | Upload single image | Private |
| POST | `/api/upload/images` | Upload multiple images | Private |
| POST | `/api/upload/avatar` | Upload avatar | Private |
| DELETE | `/api/upload/image/:publicId` | Delete image | Author/Admin |
| GET | `/api/upload/stats` | Get upload statistics | Admin |

## 🔧 Configuration

### MongoDB Setup

**Local MongoDB:**
```bash
# Install MongoDB
# Start MongoDB service
mongod

# Use in .env
MONGODB_URI=mongodb://localhost:27017/blog-platform
```

**MongoDB Atlas:**
```bash
# Create cluster on MongoDB Atlas
# Get connection string
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/blog-platform
```

### Cloudinary Setup

1. Create account at [Cloudinary](https://cloudinary.com/)
2. Get your credentials from the dashboard
3. Add to `.env` file

### Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URIs:
   - `http://localhost:5000/api/auth/google/callback` (development)
   - `https://yourdomain.com/api/auth/google/callback` (production)

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage
```

## 📁 Project Structure

```
backend/
├── config/
│   ├── database.js          # MongoDB connection
│   ├── cloudinary.js        # Cloudinary configuration
│   └── passport.js          # Passport strategies
├── middleware/
│   ├── auth.js              # Authentication middleware
│   └── errorHandler.js      # Error handling middleware
├── models/
│   ├── User.js              # User model
│   ├── Blog.js              # Blog model
│   └── Comment.js           # Comment model
├── routes/
│   ├── auth.js              # Authentication routes
│   ├── blogs.js             # Blog routes
│   ├── comments.js          # Comment routes
│   ├── users.js             # User routes
│   └── upload.js            # Upload routes
├── scripts/
│   └── seedData.js          # Database seeding script
├── utils/
│   └── slugify.js           # Utility functions
├── uploads/
│   └── temp/                # Temporary upload directory
├── .env.example             # Environment variables template
├── .gitignore              # Git ignore rules
├── package.json            # Dependencies and scripts
├── README.md               # This file
└── server.js               # Main server file
```

## 🚀 Deployment

### Environment Variables for Production

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=your-production-mongodb-uri
JWT_SECRET=your-production-jwt-secret
CLOUDINARY_CLOUD_NAME=your-cloudinary-cloud-name
CLOUDINARY_API_KEY=your-cloudinary-api-key
CLOUDINARY_API_SECRET=your-cloudinary-api-secret
FRONTEND_URL=https://yourdomain.com
```

### Deployment Platforms

**Heroku:**
```bash
# Install Heroku CLI
# Login to Heroku
heroku login

# Create app
heroku create your-app-name

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set MONGODB_URI=your-mongodb-uri
# ... set other variables

# Deploy
git push heroku main
```

**Railway/Render/DigitalOcean:**
- Follow platform-specific deployment guides
- Set environment variables in platform dashboard
- Connect to GitHub repository for auto-deployment

## 🔒 Security Considerations

- Always use HTTPS in production
- Keep JWT secrets secure and rotate regularly
- Implement proper rate limiting
- Validate and sanitize all inputs
- Use environment variables for sensitive data
- Regularly update dependencies
- Monitor for security vulnerabilities

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 📞 Support

For support, email ganesh@example.com or create an issue in the repository.