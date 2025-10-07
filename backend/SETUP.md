# Backend Setup Guide

## Environment Variables

Create a `.env` file in the backend directory with the following variables:

```env
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/gemini_chat_db

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Gemini AI Configuration
GEMINI_API_KEY=your-gemini-api-key-here

# Application Configuration
PORT=5000
NODE_ENV=development
```

## Database Setup

1. Install MongoDB
2. Start MongoDB service
3. The application will automatically create the database `gemini_chat_db` on first run

### MongoDB Installation Options:

#### Option 1: Local MongoDB
```bash
# Ubuntu/Debian
sudo apt-get install mongodb

# macOS with Homebrew
brew install mongodb-community

# Start MongoDB service
sudo systemctl start mongod  # Linux
brew services start mongodb-community  # macOS
```

#### Option 2: MongoDB Atlas (Cloud)
1. Create account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a cluster
3. Get connection string and update `MONGODB_URI` in `.env`

## Installation

```bash
npm install
```

## Running the Application

```bash
# Development
npm run start:dev

# Production
npm run start:prod
```

## API Endpoints

### Authentication
- `POST /auth/register` - Register a new user
- `POST /auth/login` - Login user
- `GET /auth/profile` - Get user profile (protected)

### Chat
- `POST /chat` - Send a chat message (protected)
- `GET /chat/history` - Get chat history (protected)
- `DELETE /chat/history` - Clear chat history (protected)

## Database Schema

The application uses MongoDB with Mongoose schemas:

### User Schema
```javascript
{
  email: String (unique),
  password: String (hashed),
  name: String,
  createdAt: Date,
  updatedAt: Date
}
```

### ChatMessage Schema
```javascript
{
  userId: ObjectId (reference to User),
  prompt: String,
  response: String,
  createdAt: Date,
  updatedAt: Date
}
```
