# Blog REST API

A fully featured blog backend API with authentication, role-based access control, posts, comments, and likes. Built with Node.js, Express, and MongoDB.

## Tech Stack

- Node.js + Express
- MongoDB + Mongoose
- JWT (access + refresh tokens)
- bcryptjs
- cookie-parser
- cors

## Features

- Full auth system (register, login, logout, refresh token)
- Create, read, update, delete posts
- Pagination and search on posts
- Comments on posts (CRUD)
- Like / unlike toggle on posts
- Role-based access control (admin vs user)
- Ownership checks — users can only edit their own content
- Admins can manage all content

## Getting Started

### Prerequisites
- Node.js v18+
- MongoDB Atlas account

### Installation

1. Clone the repo
```bash
git clone https://github.com/rony-codes/blog-api.git
cd blog-api
```

2. Install dependencies
```bash
npm install
```

3. Create `.env` in the root
```
PORT=8000
MONGO_URI=your_mongodb_connection_string
JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
NODE_ENV=development
```

4. Run the server
```bash
npm run dev
```

Server runs on `http://localhost:8000`

## API Endpoints

### Auth

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| POST | /api/auth/register | No | Register a new user |
| POST | /api/auth/login | No | Login, returns access token |
| POST | /api/auth/logout | No | Logout, clears cookie |
| POST | /api/auth/refresh | No | Get new access token via cookie |
| GET | /api/auth/me | Yes | Get logged in user profile |

### Posts

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| GET | /api/posts | No | Get all posts (paginated) |
| GET | /api/posts/search?q= | No | Search posts by title or tag |
| GET | /api/posts/:id | No | Get single post |
| POST | /api/posts | Yes | Create a post |
| PUT | /api/posts/:id | Yes | Update post (owner or admin) |
| DELETE | /api/posts/:id | Yes | Delete post (owner or admin) |
| POST | /api/posts/:id/like | Yes | Toggle like on a post |

### Comments

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| GET | /api/posts/:postId/comments | No | Get all comments on a post |
| POST | /api/posts/:postId/comments | Yes | Add a comment |
| PUT | /api/posts/:postId/comments/:id | Yes | Edit comment (owner or admin) |
| DELETE | /api/posts/:postId/comments/:id | Yes | Delete comment (owner or admin) |

## Request & Response Examples

### Register

**Request**
```
POST /api/auth/register
```
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response 201**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "64f1a2b3c4d5e6f7a8b9c0d1",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

### Login

**Request**
```
POST /api/auth/login
```
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response 200**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "64f1a2b3c4d5e6f7a8b9c0d1",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

### Create Post

**Request**
```
POST /api/posts
Authorization: Bearer <accessToken>
```
```json
{
  "title": "My first post",
  "content": "This is the content of my post",
  "tags": ["node", "express", "api"]
}
```

**Response 201**
```json
{
  "message": "Post created",
  "post": {
    "_id": "64f1a2b3c4d5e6f7a8b9c0d2",
    "title": "My first post",
    "content": "This is the content of my post",
    "tags": ["node", "express", "api"],
    "likes": [],
    "likesCount": 0
  }
}
```

### Toggle Like

**Request**
```
POST /api/posts/:id/like
Authorization: Bearer <accessToken>
```

**Response 200**
```json
{
  "message": "Post liked",
  "likesCount": 1
}
```

Call again on same post to unlike:
```json
{
  "message": "Post unliked",
  "likesCount": 0
}
```

### Add Comment

**Request**
```
POST /api/posts/:postId/comments
Authorization: Bearer <accessToken>
```
```json
{
  "content": "Great post!"
}
```

**Response 201**
```json
{
  "message": "Comment added",
  "comment": {
    "_id": "64f1a2b3c4d5e6f7a8b9c0d3",
    "content": "Great post!",
    "author": {
      "name": "John Doe",
      "email": "john@example.com"
    }
  }
}
```

## Pagination

Add `?page=1&limit=10` to any list endpoint:

```
GET /api/posts?page=2&limit=5
```

Response includes pagination info:
```json
{
  "data": [...],
  "pagination": {
    "total": 50,
    "page": 2,
    "limit": 5,
    "totalPages": 10
  }
}
```

## Roles

- `user` — default on register. Can create posts and manage their own content.
- `admin` — can manage all posts and comments. Set manually in MongoDB Atlas by changing the `role` field to `"admin"`.

## Error Responses

All errors follow this format:

```json
{
  "message": "Human readable message",
  "error": "Technical detail"
}
```

| Status | Meaning |
|--------|---------|
| 400 | Bad request — missing or invalid fields |
| 401 | Not logged in or token expired |
| 403 | Logged in but not allowed (wrong ownership or role) |
| 404 | Resource not found |
| 500 | Server error |

## Environment Variables

| Variable | Description |
|----------|-------------|
| PORT | Server port (default 8000) |
| MONGO_URI | MongoDB Atlas connection string |
| JWT_ACCESS_SECRET | Secret for signing access tokens |
| JWT_REFRESH_SECRET | Secret for signing refresh tokens |
| NODE_ENV | development or production |

## Project Structure

```
src/
├── config/
│   └── db.js
├── controller/
│   ├── auth.controller.js
│   ├── post.controller.js
│   └── comment.controller.js
├── middleware/
│   ├── auth.middleware.js
│   └── error.middleware.js
├── models/
│   ├── user.model.js
│   ├── post.model.js
│   └── comment.model.js
└── routes/
    ├── auth.route.js
    ├── post.route.js
    └── comment.route.js
```

## Author

Rohan — [github.com/rony-codes](https://github.com/rony-codes)