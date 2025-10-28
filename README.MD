# Ricesh Backend Project - Complete Documentation

## Project Overview 🚀

Ricesh is a comprehensive MERN stack backend application with Express.js, PostgreSQL, and Docker containerization. The project provides APIs for job management, center partnerships, CMS functionality, and user authentication.

# Tech Stack 🛠️

- Backend: Node.js, Express.js

- Database: PostgreSQL with Prisma ORM

- Containerization: Docker & Docker Compose

- File Storage: Cloudinary

- Authentication: JWT with refresh tokens

- Email: Nodemailer

- Validation: Zod

- Security: Helmet, CORS, Rate Limiting

## Prod Commands:

```bash
mkdir logs
docker-compose down
docker-compose build
docker-compose up -d
docker logs -f ricesh_app
docker exec -it ricesh_app pm2 list
docker exec -it ricesh_app pm2 monit
docker exec -it ricesh_app pm2 logs
```

```ts
        ricesh_backend/
        ├── cloudinary/          # Cloudinary configuration
        ├── config/              # Database and app configuration
        ├── controllers/         # Route controllers
        │   ├── auth.controller.js
        │   ├── centerPartner.controller.js
        │   ├── cms/            # Content Management System
        │   └── job*.js         # Job-related controllers
        ├── middlewares/         # Custom middleware
        ├── routes/              # API routes
        ├── services/            # Business logic services
        ├── utils/               # Utility functions
        ├── validators/          # Zod validation schemas
        ├── prisma/              # Database schema
        └── docker-compose.yml   # Docker configuration
```

# Docker Setup 🐳

## Quick Start

## Clone and setup

### SSH

```bash
git clone git@github.com:Webgenius0/ricesh_mern_express.git
cd ricesh_mern_express
```

### HTTPS

```bash
git clone https://github.com/Webgenius0/ricesh_mern_express.git
cd ricesh_mern_express
```

## Start all services

```bash
docker compose up -d
```

## Start with rebuild (after code changes)

```bash
docker compose up --build -d
```

## Stop services

```bash
docker compose down
```

## Stop and remove database data

```bash
docker compose down -v
```

## View logs

```bash
    docker compose logs -f app
    docker compose logs -f postgres
```

-Services Configuration
-PostgreSQL Database
Image: postgres:15-alpine

Port: 5432

Database: ricesh

Credentials: postgres/postgres123

Volume: Persistent data storage

Node.js Application
Port: 5010

Environment: Development

Auto-reload: Nodemon for development

Database: Automatic Prisma migrations
