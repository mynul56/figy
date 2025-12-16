# Developer Setup Guide

## Prerequisites

Install the following on your machine:

- **Node.js** ≥ 18.0.0
- **npm** ≥ 9.0.0
- **PostgreSQL** ≥ 14
- **Redis** ≥ 6
- **Git**

## Installation

### 1. Clone Repository

```bash
git clone <repository-url>
cd website
```

### 2. Install Dependencies

```bash
npm install
```

This will install dependencies for all workspaces (frontend, backend, shared).

### 3. Database Setup

**Create PostgreSQL database:**
```bash
createdb figma_flutter_db
```

**Run migrations:**
```bash
cd backend
npm run migration:run
```

### 4. Environment Configuration

**Backend** (`backend/.env`):
```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env`:
```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/figma_flutter_db
REDIS_URL=redis://localhost:6379
FIGMA_CLIENT_ID=<your_figma_client_id>
FIGMA_CLIENT_SECRET=<your_figma_client_secret>
JWT_SECRET=<generate_random_secret>
PORT=3001
```

**Frontend** (`frontend/.env.local`):
```bash
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### 5. Start Services

**Terminal 1 - Redis:**
```bash
redis-server
```

**Terminal 2 - Backend:**
```bash
cd backend
npm run start:dev
```

**Terminal 3 - Frontend:**
```bash
cd frontend
npm run dev
```

### 6. Verify Setup

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001/api

## Figma API Setup

### Option 1: Personal Access Token (Quick Start)

1. Go to [Figma Account Settings](https://www.figma.com/settings)
2. Scroll to "Personal access tokens"
3. Click "Create new token"
4. Copy token and use in API requests

### Option 2: OAuth2 (Production)

1. Go to [Figma Developer Apps](https://www.figma.com/developers/apps)
2. Create new app
3. Set redirect URI: `http://localhost:3001/auth/figma/callback`
4. Copy Client ID and Client Secret to `.env`

## Development Workflow

### Running Tests

**Backend:**
```bash
cd backend
npm test
```

**Frontend:**
```bash
cd frontend
npm test
```

### Code Formatting

**All workspaces:**
```bash
npm run lint
```

### Database Migrations

**Generate migration:**
```bash
cd backend
npm run migration:generate -- src/database/migrations/MigrationName
```

**Run migrations:**
```bash
npm run migration:run
```

**Revert migration:**
```bash
npm run migration:revert
```

## Project Structure

```
/
├── backend/          # NestJS API
├── frontend/         # Next.js UI
├── shared/           # Shared types
└── docs/             # Documentation
```

## Common Tasks

### Add Backend Dependency

```bash
cd backend
npm install <package-name>
```

### Add Frontend Dependency

```bash
cd frontend
npm install <package-name>
```

### Create New NestJS Module

```bash
cd backend
nest generate module <module-name>
nest generate service <module-name>
nest generate controller <module-name>
```

### Create New React Component

```bash
cd frontend/src/components
touch NewComponent.tsx
```

## Troubleshooting

### Backend won't start

**Check PostgreSQL:**
```bash
psql -U postgres -c "SELECT version();"
```

**Check Redis:**
```bash
redis-cli ping
```

### Database connection error

Verify `DATABASE_URL` in `backend/.env`:
```bash
psql postgresql://postgres:postgres@localhost:5432/figma_flutter_db
```

### Frontend can't connect to backend

Check CORS settings in `backend/src/main.ts`:
```typescript
app.enableCors({
  origin: 'http://localhost:3000',
  credentials: true,
});
```

### Redis connection failed

Start Redis:
```bash
# macOS (Homebrew)
brew services start redis

# Linux
sudo systemctl start redis

# Manual
redis-server
```

## Debugging

### Backend Debugging (VS Code)

Create `.vscode/launch.json`:
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Debug NestJS",
      "runtimeExecutable": "npm",
      "runtimeArgs": ["run", "start:debug"],
      "cwd": "${workspaceFolder}/backend",
      "console": "integratedTerminal"
    }
  ]
}
```

### Frontend Debugging

Open Chrome DevTools, go to Sources tab, and use breakpoints.

## Production Build

### Build Backend

```bash
cd backend
npm run build
```

### Build Frontend

```bash
cd frontend
npm run build
npm run start
```

### Run Production

```bash
# Backend
cd backend
NODE_ENV=production npm run start:prod

# Frontend
cd frontend
npm run start
```

## Environment Variables Reference

### Backend

| Variable | Description | Required |
|----------|-------------|----------|
| DATABASE_URL | PostgreSQL connection string | Yes |
| REDIS_URL | Redis connection string | Yes |
| FIGMA_CLIENT_ID | Figma OAuth client ID | Yes |
| FIGMA_CLIENT_SECRET | Figma OAuth secret | Yes |
| JWT_SECRET | JWT signing secret | Yes |
| PORT | Server port | No (3001) |
| NODE_ENV | Environment | No (development) |

### Frontend

| Variable | Description | Required |
|----------|-------------|----------|
| NEXT_PUBLIC_API_URL | Backend API URL | Yes |

## Git Workflow

### Branch Naming

- Feature: `feature/add-widget-generator`
- Bug fix: `fix/token-parser-crash`
- Docs: `docs/update-setup-guide`

### Commit Messages

Follow conventional commits:
```
feat: add button component classification
fix: resolve spacing token duplication
docs: update architecture documentation
```

## Getting Help

- Check [ARCHITECTURE.md](./ARCHITECTURE.md) for system design
- Review existing code in similar modules
- Open an issue on GitHub

## Next Steps

After setup:

1. Read [ARCHITECTURE.md](./ARCHITECTURE.md)
2. Explore the codebase
3. Run example generation
4. Make your first contribution

---

Happy coding! 🚀
