# Frontend Setup Guide

## Features Added

### Authentication System
- **User Registration**: Create new accounts with email, name, and password
- **User Login**: Secure login with JWT tokens
- **Protected Routes**: Chat functionality only accessible to authenticated users
- **Automatic Redirects**: Redirects based on authentication status

### Chat Features
- **Persistent Chat History**: All conversations saved to database per user
- **Chat History Loading**: Automatically loads previous conversations on login
- **Clear Chat History**: Option to delete all chat history
- **Real-time Chat**: Live chat with Gemini AI

### UI/UX Improvements
- **Responsive Design**: Works on desktop and mobile
- **Loading States**: Proper loading indicators throughout the app
- **Error Handling**: User-friendly error messages
- **Form Validation**: Client-side validation for all forms

## Installation

```bash
npm install
```

## Running the Application

```bash
# Development
npm run dev

# Build for production
npm run build

# Preview production build
npm run serve
```

## API Integration

The frontend now integrates with the backend authentication system:

### Authentication Endpoints
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `GET /auth/profile` - Get user profile (protected)

### Chat Endpoints (Protected)
- `POST /chat` - Send chat message
- `GET /chat/history` - Get chat history
- `DELETE /chat/history` - Clear chat history

## Environment Setup

Make sure your backend is running on `http://localhost:5000` with the following environment variables:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=password
DB_DATABASE=gemini_chat_db

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key

# Gemini AI Configuration
GEMINI_API_KEY=your-gemini-api-key
```

## Usage Flow

1. **First Visit**: Redirected to login page
2. **Registration**: New users can create accounts
3. **Login**: Existing users can sign in
4. **Chat Access**: Only authenticated users can access chat
5. **Chat History**: Previous conversations are automatically loaded
6. **Logout**: Users can logout and return to login page

## Key Components

- `AuthProvider`: Manages authentication state
- `ProtectedRoute`: Protects routes requiring authentication
- `LoginForm`/`RegisterForm`: Authentication forms
- `ChatBox`: Enhanced chat interface with history
- `Header`: Navigation with authentication features
