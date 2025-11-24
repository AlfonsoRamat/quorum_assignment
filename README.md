# Quorum Assignment - REST API

A REST API for managing users, roles, and permissions, built with Express.js, TypeScript, Prisma, and PostgreSQL.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Docker Setup](#docker-setup)
  - [Local Development](#local-development)
- [API Documentation](#api-documentation)
  - [Authentication](#authentication)
  - [Users Endpoints](#users-endpoints)
  - [Roles Endpoints](#roles-endpoints)
  - [Permissions Endpoints](#permissions-endpoints)
- [Database Schema](#database-schema)
- [Environment Variables](#environment-variables)

## Features

- **User Management**: Create, read, update, and delete client users
- **Role Management**: Create, read, update, and delete roles
- **Permission Management**: Create, read, update, and delete permissions
- **Role Assignment**: Assign and remove roles from users
- **Permission Assignment**: Assign and remove permissions from users
- **Admin Authorization**: Middleware-based admin authentication
- **Data Validation**: Request validation using Zod
- **Layered Architecture**: Separation of concerns (routes → service → database)

## Tech Stack

- **Runtime**: Node.js 20
- **Framework**: Express.js 5
- **Language**: TypeScript
- **ORM**: Prisma 6
- **Database**: PostgreSQL 16
- **Validation**: Zod 
- **Containerization**: Docker & Docker Compose

## Project Structure

```
.
├── db/                 # Database layer (Prisma queries)
│   ├── users.ts
│   ├── roles.ts
│   └── permissions.ts
├── service/            # Business logic layer
│   ├── users.ts
│   ├── roles.ts
│   └── permissions.ts
├── routes/             # API routes (Express endpoints)
│   ├── users.ts
│   ├── roles.ts
│   └── permissions.ts
├── dto/                # Data Transfer Objects (validation & responses)
│   ├── user.dto.ts
│   ├── role.dto.ts
│   └── permission.dto.ts
├── middleware/         # Express middleware
│   └── auth.middleware.ts
├── lib/               # Library files
│   └── prisma.ts
├── prisma/            # Prisma schema and migrations
│   ├── schema.prisma
│   ├── seed.ts
│   └── migrations/
└── generated/         # Generated Prisma Client
```

## Getting Started

### Prerequisites

- Node.js 20 or higher
- PostgreSQL 16 or higher
- Docker and Docker Compose (optional, for containerized setup)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd quorum-assignment
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
# create .env wit:
DATABASE_URL="postgresql://user:password@localhost:5432/dbname"
PORT=3000
```

4. Generate Prisma Client:
```bash
npx prisma generate
```

5. Run migrations:
```bash
npx prisma migrate dev
```

6. Seed the database:
```bash
npx prisma db seed
```

### Docker Setup

The easiest way to run the application is using Docker Compose:

```bash
# Build and start all services
docker compose up --build

# Or run in detached mode
docker compose up -d --build
```

This will start:
- PostgreSQL on port 5432
- API REST on port 3000

#### Docker Commands

```bash
# View logs
docker compose logs -f api

# Stop services
docker compose down

# Stop and remove volumes
docker compose down -v

# Rebuild after code changes
docker compose up --build
```

#### Startup Process

When the API container starts, it automatically:
1. Waits for PostgreSQL to be ready
2. Runs Prisma migrations (`prisma migrate deploy`)
3. Seeds the database (`prisma db seed`)
4. Starts the REST API application

### Local Development

1. Start PostgreSQL (or use Docker):
```bash
docker compose up postgres -d
```

2. Run migrations:
```bash
npx prisma migrate dev
```

3. Seed the database:
```bash
npx prisma db seed
```

4. Start the development server:
```bash
tsx index.ts
# Or with nodemon for hot reload
npx nodemon --exec tsx index.ts
```

## API Documentation

### Base URL

- Local: `http://localhost:3000`
- Docker: `http://localhost:3000`

### Authentication

All endpoints require admin authentication. Currently, authentication is done via a header:

**Header**: `x-user-id: <admin_user_id>`

**Note**: In production, this should be replaced with JWT tokens or session-based authentication.

**Default Admin User** (created by seed):
- Email: `quorum@quorum.it`
- Password: `secret123`
- ID: Usually `1` (check your database)

### Users Endpoints

#### Get All Users
```http
GET /users
Headers: x-user-id: 1
```

**Response:**
```json
{
  "users": [
    {
      "id": 1,
      "email": "user@example.com",
      "name": "User Name",
      "roles": ["client"]
    }
  ],
  "total": 1
}
```

#### Get User by ID
```http
GET /users/:id
Headers: x-user-id: 1
```

#### Create User
```http
POST /users
Headers: x-user-id: 1
Content-Type: application/json

{
  "email": "newuser@example.com",
  "name": "New User",
  "password": "password123"
}
```

#### Update User
```http
PUT /users/:id
Headers: x-user-id: 1
Content-Type: application/json

{
  "email": "updated@example.com",
  "name": "Updated Name"
}
```

#### Delete User
```http
DELETE /users/:id
Headers: x-user-id: 1
```

### Roles Endpoints

#### Get All Roles
```http
GET /roles
Headers: x-user-id: 1
```

#### Get Role by ID
```http
GET /roles/:id
Headers: x-user-id: 1
```

#### Create Role
```http
POST /roles
Headers: x-user-id: 1
Content-Type: application/json

{
  "name": "manager"
}
```

#### Update Role
```http
PUT /roles/:id
Headers: x-user-id: 1
Content-Type: application/json

{
  "name": "supervisor"
}
```

#### Delete Role
```http
DELETE /roles/:id
Headers: x-user-id: 1
```

#### Get User Roles
```http
GET /roles/users/:userId
Headers: x-user-id: 1
```

#### Assign Role to User
```http
POST /roles/assign
Headers: x-user-id: 1
Content-Type: application/json

{
  "userId": 2,
  "roleId": 1
}
```

#### Assign Role to User by Name
```http
POST /roles/assign-by-name
Headers: x-user-id: 1
Content-Type: application/json

{
  "userId": 2,
  "roleName": "client"
}
```

#### Remove Role from User
```http
DELETE /roles/remove
Headers: x-user-id: 1
Content-Type: application/json

{
  "userId": 2,
  "roleId": 1
}
```

### Permissions Endpoints

#### Get All Permissions
```http
GET /permissions
Headers: x-user-id: 1
```

#### Get Permission by ID
```http
GET /permissions/:id
Headers: x-user-id: 1
```

#### Create Permission
```http
POST /permissions
Headers: x-user-id: 1
Content-Type: application/json

{
  "name": "execute"
}
```

#### Update Permission
```http
PUT /permissions/:id
Headers: x-user-id: 1
Content-Type: application/json

{
  "name": "run"
}
```

#### Delete Permission
```http
DELETE /permissions/:id
Headers: x-user-id: 1
```

#### Get User Permissions
```http
GET /permissions/users/:userId
Headers: x-user-id: 1
```

#### Assign Permission to User
```http
POST /permissions/assign
Headers: x-user-id: 1
Content-Type: application/json

{
  "userId": 2,
  "permissionId": 1
}
```

#### Assign Permission to User by Name
```http
POST /permissions/assign-by-name
Headers: x-user-id: 1
Content-Type: application/json

{
  "userId": 2,
  "permissionName": "read"
}
```

#### Remove Permission from User
```http
DELETE /permissions/remove
Headers: x-user-id: 1
Content-Type: application/json

{
  "userId": 2,
  "permissionId": 1
}
```

## Database Schema

The application uses the following main entities:

- **User**: Represents a user in the system
- **Role**: Represents a role that can be assigned to users
- **Permission**: Represents a permission that can be assigned to users or roles
- **UserRoles**: Many-to-many relationship between users and roles
- **UserPermissions**: Many-to-many relationship between users and permissions
- **RolesPermissions**: Many-to-many relationship between roles and permissions

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | Required |
| `PORT` | API server port | 3000 |

Example `.env`:
```
DATABASE_URL=postgresql://quorum:secretpassword123@localhost:5432/quorum_db
PORT=3000
```

## Error Responses

All endpoints return errors in the following format:

```json
{
  "error": "Error message",
  "details": [] // Optional, for validation errors
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created
- `204` - No Content (successful deletion)
- `400` - Bad Request (validation errors)
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict (duplicate resource)
- `500` - Internal Server Error

## License

ISC

