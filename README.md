# AuthService

🔐 A comprehensive authentication and authorization service built with Node.js/Express, featuring JWT (JSON Web Tokens), OAuth2, and role-based access control (RBAC).

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Installation](#installation)
- [Configuration](#configuration)
- [API Endpoints](#api-endpoints)
- [Authentication](#authentication)
- [Authorization (RBAC)](#authorization-rbac)
- [Usage Examples](#usage-examples)
- [Contributing](#contributing)

## ✨ Features

- **JWT Authentication** - Secure token-based authentication
- **OAuth2 Support** - Third-party authentication integration (Google, GitHub, etc.)
- **Role-Based Access Control (RBAC)** - Fine-grained permission management
- **MongoDB Integration** - Persistent data storage with Mongoose ODM
- **Middleware** - Custom authentication and authorization middleware
- **Secure Password Handling** - Best practices for password management
- **Token Refresh** - Access token and refresh token mechanism
- **User Management** - Create, update, delete users

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js ^5.2.1
- **Database**: MongoDB with Mongoose ^9.2.4
- **Environment**: dotenv ^17.3.1
- **Development**: nodemon (for development)

## 📦 Installation

```bash
# Clone repository
git clone https://github.com/vanduy199/AuthService.git
cd AuthService

# Install dependencies
npm install

# Install additional dependencies for JWT and OAuth2
npm install jsonwebtoken bcryptjs passport passport-oauth2 passport-jwt
```

## ⚙️ Configuration

Create a `.env` file in the root directory:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/authservice
DATABASE_NAME=authservice

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_here_change_this
JWT_ACCESS_TOKEN_EXPIRY=15m
JWT_REFRESH_TOKEN_EXPIRY=7d

# OAuth2 Configuration
OAUTH_GOOGLE_CLIENT_ID=your_google_client_id
OAUTH_GOOGLE_CLIENT_SECRET=your_google_client_secret
OAUTH_GITHUB_CLIENT_ID=your_github_client_id
OAUTH_GITHUB_CLIENT_SECRET=your_github_client_secret

# Server
PORT=3000
NODE_ENV=development
```

## 📡 API Endpoints

### Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login with credentials |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/logout` | Logout user |
| GET | `/api/auth/oauth/google` | Google OAuth2 login |
| GET | `/api/auth/oauth/github` | GitHub OAuth2 login |

### User Endpoints (Protected)

| Method | Endpoint | Description | Required Role |
|--------|----------|-------------|---|
| GET | `/api/users` | Get all users | admin |
| GET | `/api/users/:id` | Get user profile | user, admin |
| PUT | `/api/users/:id` | Update user | user, admin |
| DELETE | `/api/users/:id` | Delete user | admin |

## 🔐 Authentication

### JWT Authentication

The service uses JWT tokens for stateless authentication. Tokens contain user information and must be sent in the `Authorization` header:

```
Authorization: Bearer <access_token>
```

#### Token Structure

- **Header**: Contains algorithm and token type
- **Payload**: Contains user ID, role, and other claims
- **Signature**: Ensures token integrity

**Example Payload:**
```json
{
  "userId": "user123",
  "email": "user@example.com",
  "role": "user",
  "iat": 1678886400,
  "exp": 1678890000
}
```

### OAuth2 Integration

The service supports OAuth2 for third-party providers:

1. **Google OAuth2**
   - Redirect to: `GET /api/auth/oauth/google`
   - Callback: Automatically handles token exchange

2. **GitHub OAuth2**
   - Redirect to: `GET /api/auth/oauth/github`
   - Callback: Automatically handles token exchange

## 👥 Authorization (RBAC)

The service implements role-based access control with the following roles:

| Role | Permissions |
|------|------------|
| **admin** | Full access to all resources |
| **moderator** | Can manage content and users |
| **user** | Can access their own profile and resources |
| **guest** | Limited read-only access |

### Middleware Usage

```javascript
// Protect route with authentication
router.get('/profile', authMiddleware, userController.getProfile);

// Protect route with role requirement
router.delete('/users/:id', authMiddleware, roleMiddleware(['admin']), userController.deleteUser);

// Multiple roles allowed
router.get('/reports', authMiddleware, roleMiddleware(['admin', 'moderator']), reportController.getReports);
```

## 💻 Usage Examples

### User Registration

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePassword123!",
    "name": "John Doe"
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "userId": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "user"
  }
}
```

### User Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePassword123!"
  }'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "userId": "507f1f77bcf86cd799439011",
      "email": "user@example.com",
      "role": "user"
    }
  }
}
```

### Access Protected Resource

```bash
curl -X GET http://localhost:3000/api/users/profile \
  -H "Authorization: Bearer <access_token>"
```

### Refresh Token

```bash
curl -X POST http://localhost:3000/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "<refresh_token>"
  }'
```

## 🚀 Running the Service

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start

# Testing
npm test
```

The service will start on the port specified in `.env` (default: 3000).

## 📝 Database Schema

### User Model

```javascript
{
  _id: ObjectId,
  email: String (unique),
  name: String,
  password: String (hashed),
  role: Enum ['user', 'moderator', 'admin'],
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date,
  lastLogin: Date,
  refreshTokens: [{ token: String, expiresAt: Date }]
}
```

## 🔒 Security Best Practices

- Passwords are hashed using bcryptjs
- JWT tokens have expiration times
- Refresh tokens are stored securely
- HTTPS should be enabled in production
- Environment variables protect sensitive data
- Input validation on all endpoints
- Rate limiting recommended for authentication endpoints

## 📄 License

ISC

## 👨‍💻 Author

Vandu - [GitHub](https://github.com/vanduy199)

## 📞 Support

For issues or questions, please open an issue on [GitHub](https://github.com/vanduy199/AuthService/issues)

---

**Last Updated**: March 2026