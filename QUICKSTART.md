# Quick Start Guide

Get the Figma → Flutter Generator running in under 10 minutes.

## Prerequisites Checklist

- [ ] Node.js ≥ 18.0.0 installed
- [ ] PostgreSQL ≥ 14 installed and running
- [ ] Redis ≥ 6 installed and running
- [ ] npm ≥ 9.0.0 installed

**Check versions:**
```bash
node --version    # Should be ≥18.0.0
npm --version     # Should be ≥9.0.0
psql --version    # Should be ≥14
redis-cli --version  # Should be ≥6
```

---

## Step 1: Install Dependencies (2 min)

```bash
# Clone repository (or navigate to project)
cd /home/mynul-islam/projects/website

# Install all dependencies
npm install
```

This installs dependencies for:
- Root (monorepo tools)
- Backend (NestJS, TypeORM, BullMQ, etc.)
- Frontend (Next.js, React, TailwindCSS, etc.)
- Shared (types)

---

## Step 2: Setup Database (2 min)

```bash
# Create database
createdb figma_flutter_db

# Or with psql
psql -U postgres
CREATE DATABASE figma_flutter_db;
\q

# Run migrations
cd backend
npm run migration:run
```

**Expected output:**
```
Migration InitialSchema1234567890123 has been executed successfully.
```

---

## Step 3: Configure Environment (3 min)

### Backend Configuration

```bash
# Copy example
cd backend
cp .env.example .env
```

**Edit `backend/.env`:**
```env
# REQUIRED: Update these
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/figma_flutter_db
REDIS_URL=redis://localhost:6379
JWT_SECRET=change-this-to-random-32-char-string

# OPTIONAL: Add if you have Figma OAuth (can skip for now)
# FIGMA_CLIENT_ID=your_client_id
# FIGMA_CLIENT_SECRET=your_client_secret
```

### Frontend Configuration

```bash
cd ../frontend
cp .env.local.example .env.local
```

**Edit `frontend/.env.local`:**
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

---

## Step 4: Start Services (3 min)

Open **3 terminals** and run:

### Terminal 1: Redis
```bash
redis-server
```

**Expected output:**
```
Ready to accept connections
```

### Terminal 2: Backend
```bash
cd backend
npm run start:dev
```

**Expected output:**
```
🚀 Backend server running on http://localhost:3001
📚 API available at http://localhost:3001/api
```

### Terminal 3: Frontend
```bash
cd frontend
npm run dev
```

**Expected output:**
```
✓ Ready in 2.5s
○ Local: http://localhost:3000
```

---

## Step 5: Test the Platform (2 min)

### Browser Test

1. Open http://localhost:3000
2. You should see the landing page with "Figma → Flutter (BLoC) Generator"

### API Test

```bash
# Test health endpoint
curl http://localhost:3001/api

# Should return 404 (expected - no root route)
# This confirms the server is running
```

---

## Quick Usage Example

### 1. Get a Figma File Key

For testing, use any public Figma file:
- Example: `https://www.figma.com/file/abc123xyz/My-Design`
- File key is: `abc123xyz`

**Note**: You'll need a Figma access token for private files.

### 2. Submit Generation Request

**In the browser:**
1. Go to http://localhost:3000
2. Enter Figma URL: `https://www.figma.com/file/abc123xyz/My-Design`
3. Enter project name: `my_test_app`
4. Click "Generate Flutter Project"

**Via API (alternative):**
```bash
# Step 1: Fetch Figma file
curl -X POST http://localhost:3001/api/figma/fetch \
  -H "Content-Type: application/json" \
  -d '{"fileUrl": "https://www.figma.com/file/abc123xyz/My-Design"}'

# Returns: { "data": { "id": "file-uuid-here" } }

# Step 2: Create generation job
curl -X POST http://localhost:3001/api/jobs \
  -H "Content-Type: application/json" \
  -d '{
    "figmaFileId": "file-uuid-here",
    "projectName": "my_test_app",
    "featureName": "home"
  }'

# Returns: { "data": { "jobId": "job-uuid-here" } }

# Step 3: Check job status
curl http://localhost:3001/api/jobs/job-uuid-here

# Step 4: Download (when complete)
curl http://localhost:3001/api/jobs/job-uuid-here/download -o my_test_app.zip
```

---

## Troubleshooting Common Issues

### Issue: "Cannot connect to database"

**Solution:**
```bash
# Check PostgreSQL is running
psql -U postgres -c "SELECT 1"

# Check DATABASE_URL in backend/.env
cat backend/.env | grep DATABASE_URL

# Verify database exists
psql -U postgres -l | grep figma_flutter
```

### Issue: "Redis connection failed"

**Solution:**
```bash
# Check Redis is running
redis-cli ping
# Should return: PONG

# Start Redis if not running
redis-server

# Check REDIS_URL in backend/.env
cat backend/.env | grep REDIS_URL
```

### Issue: "Port 3000/3001 already in use"

**Solution:**
```bash
# Find process using port
lsof -i :3000
lsof -i :3001

# Kill process
kill -9 <PID>

# Or use different ports
# Backend: Edit backend/.env PORT=3002
# Frontend: npm run dev -- -p 3003
```

### Issue: "Module not found" errors

**Solution:**
```bash
# Clean install
rm -rf node_modules
rm -rf backend/node_modules
rm -rf frontend/node_modules
npm install
```

### Issue: "Migration failed"

**Solution:**
```bash
# Drop and recreate database
dropdb figma_flutter_db
createdb figma_flutter_db

# Run migrations again
cd backend
npm run migration:run
```

---

## Verify Installation

Run these checks:

### 1. Backend Health
```bash
curl http://localhost:3001/api/jobs
# Should return: { "success": true, "data": [] }
```

### 2. Frontend Loading
```bash
curl http://localhost:3000
# Should return: HTML with "Figma → Flutter"
```

### 3. Database Connection
```bash
psql postgresql://postgres:postgres@localhost:5432/figma_flutter_db -c "\dt"
# Should list: users, figma_files, generation_jobs, figma_tokens
```

### 4. Redis Connection
```bash
redis-cli ping
# Should return: PONG
```

---

## What's Next?

After successful setup:

1. **Read Documentation**
   - [SETUP.md](./docs/SETUP.md) - Detailed setup
   - [ARCHITECTURE.md](./docs/ARCHITECTURE.md) - System design
   - [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md) - Overview

2. **Explore Code**
   - Backend: `backend/src/`
   - Frontend: `frontend/src/`
   - Shared types: `shared/`

3. **Try Generation**
   - Use a real Figma file
   - Configure Figma OAuth (optional)
   - Generate a Flutter project

4. **Run Tests** (once implemented)
   ```bash
   npm run test
   ```

5. **Make Contributions**
   - Fix bugs
   - Add features
   - Improve documentation

---

## Development Commands

### Backend
```bash
cd backend

# Development
npm run start:dev      # Watch mode

# Build
npm run build          # Production build
npm run start:prod     # Run production

# Database
npm run migration:generate -- MigrationName
npm run migration:run
npm run migration:revert

# Testing
npm run test           # Unit tests
npm run test:e2e       # E2E tests
npm run test:cov       # Coverage
```

### Frontend
```bash
cd frontend

# Development
npm run dev            # Dev server

# Build
npm run build          # Production build
npm run start          # Run production

# Testing
npm run lint           # Lint code
```

### Root (All Workspaces)
```bash
# Run all dev servers
npm run dev

# Build all
npm run build

# Lint all
npm run lint

# Test all
npm run test
```

---

## Stop Services

To stop all services:

1. Press `Ctrl+C` in each terminal
2. Stop Redis: `redis-cli shutdown` or `Ctrl+C`
3. PostgreSQL stays running (optional to stop)

---

## Reset Everything

To start fresh:

```bash
# 1. Drop database
dropdb figma_flutter_db
createdb figma_flutter_db

# 2. Clear Redis
redis-cli FLUSHALL

# 3. Remove generated files
rm -rf backend/generated/*

# 4. Reinstall dependencies
rm -rf node_modules
npm install

# 5. Run migrations
cd backend
npm run migration:run

# 6. Restart services
npm run start:dev
```

---

## Getting Help

If you encounter issues:

1. Check [SETUP.md](./docs/SETUP.md) for detailed guide
2. Review error messages carefully
3. Check environment variables
4. Ensure all services are running
5. Open an issue with logs

---

## Success! ✅

You should now have:
- ✅ Backend API running on http://localhost:3001
- ✅ Frontend UI running on http://localhost:3000
- ✅ PostgreSQL database ready
- ✅ Redis cache ready
- ✅ All dependencies installed

**You're ready to generate Flutter projects from Figma! 🚀**

---

**Time to complete**: ~10 minutes  
**Difficulty**: Easy  
**Support**: Check [docs/](./docs/) for more help
