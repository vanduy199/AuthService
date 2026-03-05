# AuthService

Authentication microservice for a Human Resource system, built with **Node.js**, **Express**, **MongoDB** (Mongoose), and **JWT**.

## Features

- **Register** – create a new user account (roles: `employee`, `manager`, `admin`)
- **Login** – authenticate and receive an access token + refresh token
- **Refresh token** – obtain a new access token using a valid refresh token
- **Logout** – invalidate the refresh token
- **Get current user** – protected endpoint that returns the authenticated user's profile

## Project Structure

```
src/
├── app.js                  # Express application entry point
├── config/
│   └── db.js               # MongoDB connection
├── controllers/
│   └── authController.js   # Register, login, refresh, logout, me
├── middleware/
│   └── authMiddleware.js   # JWT protection & role authorization
├── models/
│   └── userModel.js        # Mongoose User schema
├── routes/
│   └── authRoutes.js       # API routes
└── utils/
    └── tokenUtils.js       # JWT helpers
tests/
└── auth.test.js            # Jest + Supertest integration tests
```

## Getting Started

### Prerequisites

- Node.js ≥ 18
- MongoDB instance (local or cloud)

### Installation

```bash
npm install
```

### Configuration

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

| Variable                 | Description                              | Default           |
|--------------------------|------------------------------------------|-------------------|
| `PORT`                   | HTTP port                                | `3000`            |
| `MONGODB_URI`            | MongoDB connection string                | (required)        |
| `JWT_ACCESS_SECRET`      | Secret for signing access tokens         | (required)        |
| `JWT_REFRESH_SECRET`     | Secret for signing refresh tokens        | (required)        |
| `JWT_ACCESS_EXPIRES_IN`  | Access token lifetime                    | `15m`             |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token lifetime                   | `7d`              |
| `BCRYPT_SALT_ROUNDS`     | bcrypt cost factor                       | `10`              |

### Running

```bash
# Development (auto-reload)
npm run dev

# Production
npm start
```

## API Reference

Base path: `/api/auth`

### `POST /api/auth/register`

Register a new user.

**Body**

```json
{
  "email": "alice@example.com",
  "password": "password123",
  "role": "employee"
}
```

`role` is optional; defaults to `employee`. Allowed values: `employee`, `manager`, `admin`.

**Response `201`**

```json
{
  "message": "User registered successfully",
  "user": { "id": "...", "email": "alice@example.com", "role": "employee" }
}
```

---

### `POST /api/auth/login`

Authenticate a user.

**Body**

```json
{ "email": "alice@example.com", "password": "password123" }
```

**Response `200`**

```json
{ "accessToken": "<jwt>", "refreshToken": "<jwt>" }
```

---

### `POST /api/auth/refresh-token`

Get a new access token.

**Body**

```json
{ "refreshToken": "<jwt>" }
```

**Response `200`**

```json
{ "accessToken": "<jwt>", "refreshToken": "<jwt>" }
```

---

### `POST /api/auth/logout`

Invalidate the refresh token.

**Body**

```json
{ "refreshToken": "<jwt>" }
```

**Response `200`**

```json
{ "message": "Logged out successfully" }
```

---

### `GET /api/auth/me`

Returns the currently authenticated user. Requires `Authorization: Bearer <accessToken>` header.

**Response `200`**

```json
{ "id": "...", "email": "alice@example.com", "role": "employee" }
```

## Testing

```bash
npm test
```

Tests use Jest + Supertest with mocked Mongoose models — no real MongoDB required.

## License

ISC
