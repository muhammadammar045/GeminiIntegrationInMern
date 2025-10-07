# Environment Setup Guide

## Quick Setup

1. Copy the sample environment file:
   ```bash
   cp env.sample .env
   ```

2. Edit the `.env` file with your actual values

## Environment Variables Explained

### MongoDB Configuration
```env
MONGODB_URI=mongodb://localhost:27017/gemini_chat_db
```
- **Default**: `mongodb://localhost:27017/gemini_chat_db`
- **Description**: MongoDB connection string
- **Local MongoDB**: `mongodb://localhost:27017/gemini_chat_db`
- **MongoDB Atlas**: `mongodb+srv://username:password@cluster.mongodb.net/gemini_chat_db`

### JWT Configuration
```env
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-make-it-long-and-random
```
- **Required**: Yes
- **Description**: Secret key for JWT token signing
- **Recommendation**: Use a long, random string (32+ characters)
- **Example**: `my-super-secret-jwt-key-2024-production-safe-random-string`

### Gemini AI Configuration
```env
GEMINI_API_KEY=your-gemini-api-key-here
```
- **Required**: Yes
- **Description**: Google Gemini AI API key
- **How to get**: 
  1. Go to [Google AI Studio](https://aistudio.google.com/)
  2. Create a new API key
  3. Copy and paste it here

### Application Configuration
```env
PORT=5000
NODE_ENV=development
```
- **PORT**: Server port (default: 5000)
- **NODE_ENV**: Environment mode (development/production)

## Complete Example .env File

```env
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/gemini_chat_db

# JWT Configuration
JWT_SECRET=my-super-secret-jwt-key-2024-production-safe-random-string-xyz123

# Gemini AI Configuration
GEMINI_API_KEY=AIzaSyBxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Application Configuration
PORT=5000
NODE_ENV=development
```

## MongoDB Setup Options

### Option 1: Local MongoDB
1. Install MongoDB locally
2. Start MongoDB service
3. Use: `MONGODB_URI=mongodb://localhost:27017/gemini_chat_db`

### Option 2: MongoDB Atlas (Cloud)
1. Create account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get connection string
4. Use: `MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/gemini_chat_db`

### Option 3: Docker MongoDB
```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```
Then use: `MONGODB_URI=mongodb://localhost:27017/gemini_chat_db`

## Security Notes

1. **Never commit `.env` files to version control**
2. **Use strong JWT secrets in production**
3. **Keep your Gemini API key secure**
4. **Use environment-specific configurations**

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running
- Check connection string format
- Verify database permissions

### JWT Issues
- Ensure JWT_SECRET is set
- Use a strong secret key
- Don't change secret after users are created

### Gemini API Issues
- Verify API key is correct
- Check API key permissions
- Ensure you have quota remaining
