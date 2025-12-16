# Deployment Guide

## Overview

This guide covers deployment strategies for the Figma → Flutter Generator platform.

## Architecture Requirements

### Minimum Requirements

**Backend:**
- Node.js ≥ 18.0
- 2 CPU cores
- 4 GB RAM
- 20 GB storage

**Database:**
- PostgreSQL ≥ 14
- 10 GB storage
- Automated backups

**Cache:**
- Redis ≥ 6
- 2 GB RAM

**Frontend:**
- Node.js ≥ 18.0 (build time)
- Static file hosting
- CDN recommended

---

## Option 1: Docker Compose (Recommended for Dev/Staging)

### 1. Create docker-compose.yml

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:14
    environment:
      POSTGRES_DB: figma_flutter_db
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  redis:
    image: redis:6
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    environment:
      DATABASE_URL: postgresql://postgres:${DB_PASSWORD}@postgres:5432/figma_flutter_db
      REDIS_URL: redis://redis:6379
      FIGMA_CLIENT_ID: ${FIGMA_CLIENT_ID}
      FIGMA_CLIENT_SECRET: ${FIGMA_CLIENT_SECRET}
      JWT_SECRET: ${JWT_SECRET}
      NODE_ENV: production
    ports:
      - "3001:3001"
    depends_on:
      - postgres
      - redis
    volumes:
      - ./generated:/app/generated

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    environment:
      NEXT_PUBLIC_API_URL: http://backend:3001
    ports:
      - "3000:3000"
    depends_on:
      - backend

volumes:
  postgres_data:
  redis_data:
```

### 2. Create Backend Dockerfile

`backend/Dockerfile`:
```dockerfile
FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:18-alpine

WORKDIR /app

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY package*.json ./

EXPOSE 3001

CMD ["node", "dist/main.js"]
```

### 3. Create Frontend Dockerfile

`frontend/Dockerfile`:
```dockerfile
FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:18-alpine

WORKDIR /app

COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/public ./public

EXPOSE 3000

CMD ["npm", "start"]
```

### 4. Deploy

```bash
# Create .env file
cp .env.example .env
# Edit .env with production values

# Start services
docker-compose up -d

# Run migrations
docker-compose exec backend npm run migration:run

# Check logs
docker-compose logs -f
```

---

## Option 2: Cloud Platform Deployment

### Heroku

**Backend:**
```bash
# Create app
heroku create figma-flutter-backend

# Add addons
heroku addons:create heroku-postgresql:hobby-dev
heroku addons:create heroku-redis:hobby-dev

# Set environment variables
heroku config:set FIGMA_CLIENT_ID=xxx
heroku config:set FIGMA_CLIENT_SECRET=xxx
heroku config:set JWT_SECRET=xxx

# Deploy
git subtree push --prefix backend heroku main

# Run migrations
heroku run npm run migration:run
```

**Frontend:**
```bash
# Deploy to Vercel
cd frontend
vercel --prod

# Or Netlify
netlify deploy --prod
```

### AWS

**Backend (Elastic Beanstalk):**
```bash
# Install EB CLI
pip install awsebcli

# Initialize
cd backend
eb init -p node.js-18 figma-flutter-backend

# Create environment
eb create production

# Deploy
eb deploy
```

**Frontend (Amplify/S3+CloudFront):**
```bash
# Build
cd frontend
npm run build

# Deploy to S3
aws s3 sync out/ s3://your-bucket-name

# Invalidate CloudFront cache
aws cloudfront create-invalidation --distribution-id XXX --paths "/*"
```

### DigitalOcean

**App Platform:**
1. Connect GitHub repository
2. Configure build settings:
   - Backend: `npm run build && npm run start:prod`
   - Frontend: `npm run build`
3. Add managed PostgreSQL database
4. Add managed Redis cluster
5. Set environment variables

---

## Option 3: Kubernetes (Production)

### 1. Create Kubernetes Manifests

`k8s/backend-deployment.yaml`:
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: backend
  template:
    metadata:
      labels:
        app: backend
    spec:
      containers:
      - name: backend
        image: your-registry/figma-flutter-backend:latest
        ports:
        - containerPort: 3001
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: db-secret
              key: url
        - name: REDIS_URL
          valueFrom:
            secretKeyRef:
              name: redis-secret
              key: url
        resources:
          requests:
            memory: "512Mi"
            cpu: "500m"
          limits:
            memory: "2Gi"
            cpu: "1000m"
```

`k8s/backend-service.yaml`:
```yaml
apiVersion: v1
kind: Service
metadata:
  name: backend
spec:
  selector:
    app: backend
  ports:
  - port: 80
    targetPort: 3001
  type: LoadBalancer
```

### 2. Deploy to Kubernetes

```bash
# Create secrets
kubectl create secret generic db-secret --from-literal=url='postgresql://...'
kubectl create secret generic redis-secret --from-literal=url='redis://...'

# Apply manifests
kubectl apply -f k8s/

# Check status
kubectl get pods
kubectl get services
```

---

## Database Migration Strategy

### Production Migrations

**Before deployment:**
```bash
# Create migration
npm run migration:generate -- AddNewColumn

# Review generated SQL
cat src/database/migrations/*-AddNewColumn.ts

# Test in staging
NODE_ENV=staging npm run migration:run

# Verify data integrity
npm run test:migrations
```

**During deployment:**
```bash
# Zero-downtime approach
1. Deploy new code (backward compatible)
2. Run migrations
3. Verify health checks
4. Complete deployment
```

---

## Environment Variables

### Production .env

**Backend:**
```env
NODE_ENV=production
PORT=3001

# Database
DATABASE_URL=postgresql://user:pass@host:5432/db?sslmode=require

# Redis
REDIS_URL=redis://:password@host:6379

# Figma
FIGMA_CLIENT_ID=prod_client_id
FIGMA_CLIENT_SECRET=prod_client_secret
FIGMA_REDIRECT_URI=https://yourdomain.com/auth/figma/callback

# JWT
JWT_SECRET=<strong-random-secret>
JWT_EXPIRES_IN=7d

# File Storage
GENERATED_FILES_PATH=/var/app/generated
MAX_FILE_SIZE_MB=100

# Monitoring
SENTRY_DSN=https://...
LOG_LEVEL=info
```

**Frontend:**
```env
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
NODE_ENV=production
```

---

## Security Checklist

- [ ] HTTPS enabled (SSL/TLS certificates)
- [ ] Environment variables secured
- [ ] Database credentials rotated
- [ ] Figma tokens encrypted at rest
- [ ] JWT secret is strong (32+ chars)
- [ ] Rate limiting enabled
- [ ] CORS configured properly
- [ ] SQL injection prevention (use ORM)
- [ ] XSS protection (sanitize inputs)
- [ ] CSRF tokens implemented
- [ ] Security headers (helmet.js)
- [ ] Regular dependency updates
- [ ] Vulnerability scanning

---

## Monitoring & Logging

### Application Monitoring

**Sentry Integration:**
```typescript
// backend/src/main.ts
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
});
```

**Health Check Endpoint:**
```typescript
// backend/src/health/health.controller.ts
@Get('health')
async check() {
  return {
    status: 'ok',
    timestamp: new Date(),
    uptime: process.uptime(),
  };
}
```

### Logging Strategy

**Winston Logger:**
```typescript
// backend/src/logger/logger.service.ts
import { createLogger, transports } from 'winston';

export const logger = createLogger({
  level: process.env.LOG_LEVEL || 'info',
  transports: [
    new transports.File({ filename: 'error.log', level: 'error' }),
    new transports.File({ filename: 'combined.log' }),
  ],
});
```

### Metrics

**Prometheus + Grafana:**
```typescript
// Track generation metrics
jobsCompleted.inc();
generationDuration.observe(duration);
```

---

## Backup Strategy

### Database Backups

**Automated daily backups:**
```bash
# Backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
pg_dump $DATABASE_URL > backup_$DATE.sql
aws s3 cp backup_$DATE.sql s3://backups/postgres/
```

**Cron job:**
```cron
0 2 * * * /path/to/backup.sh
```

### Redis Persistence

Enable RDB + AOF:
```conf
# redis.conf
save 900 1
save 300 10
appendonly yes
appendfsync everysec
```

---

## Scaling Considerations

### Horizontal Scaling

**Backend:**
- Use load balancer (NGINX, ALB)
- Stateless API design
- Session storage in Redis

**Workers:**
- Scale BullMQ workers independently
- Monitor queue size
- Auto-scale based on job count

### Vertical Scaling

**When to scale up:**
- CPU usage >70% consistently
- Memory pressure
- Long generation times

### Caching Strategy

**Redis caching:**
```typescript
// Cache Figma files for 1 hour
await redis.setex(`figma:${fileKey}`, 3600, JSON.stringify(data));
```

---

## CI/CD Pipeline

### GitHub Actions

`.github/workflows/deploy.yml`:
```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm ci
      - run: npm test

  deploy-backend:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to production
        run: |
          # Deploy backend
          
  deploy-frontend:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Vercel
        run: |
          # Deploy frontend
```

---

## Disaster Recovery

### Backup Restoration

```bash
# Restore database
psql $DATABASE_URL < backup_20231215.sql

# Verify data
psql $DATABASE_URL -c "SELECT COUNT(*) FROM figma_files;"
```

### Rollback Strategy

```bash
# Kubernetes rollback
kubectl rollout undo deployment/backend

# Heroku rollback
heroku releases:rollback v123

# Docker Compose rollback
docker-compose down
git checkout previous-tag
docker-compose up -d
```

---

## Cost Optimization

### Infrastructure Costs

**Estimated monthly costs:**
- Database (managed): $15-50
- Redis (managed): $10-30
- Compute (2 instances): $20-100
- Storage: $5-20
- CDN: $5-50
- **Total: ~$55-250/month**

### Optimization Tips

1. Use spot instances for workers
2. Implement job cleanup (delete old ZIPs)
3. Compress generated files
4. Use CDN for static assets
5. Auto-scale during low traffic

---

## Performance Tuning

### Database Optimization

```sql
-- Add indexes
CREATE INDEX idx_figma_files_user_id ON figma_files(user_id);
CREATE INDEX idx_generation_jobs_status ON generation_jobs(status);

-- Analyze query performance
EXPLAIN ANALYZE SELECT * FROM figma_files WHERE user_id = '...';
```

### Redis Optimization

```bash
# Monitor memory usage
redis-cli INFO memory

# Set max memory policy
redis-cli CONFIG SET maxmemory-policy allkeys-lru
```

### Application Performance

```typescript
// Cache expensive operations
const cachedTokens = await cache.get(`tokens:${fileKey}`);
if (cachedTokens) return cachedTokens;

// Parallelize independent operations
await Promise.all([
  generateTheme(),
  generateBLoC(),
  generateWidgets(),
]);
```

---

## Troubleshooting Production Issues

### Common Issues

**1. Job Queue Stuck**
```bash
# Check Redis
redis-cli LLEN bull:code-generation:waiting

# Clear stuck jobs
redis-cli FLUSHDB
```

**2. Database Connection Pool Exhausted**
```typescript
// Increase pool size
pool: {
  max: 20,
  min: 5,
  idle: 10000,
}
```

**3. Memory Leaks**
```bash
# Monitor memory
node --inspect dist/main.js

# Use Chrome DevTools for heap snapshots
```

---

## Post-Deployment Checklist

- [ ] All services running
- [ ] Health checks passing
- [ ] Database migrations applied
- [ ] Environment variables set
- [ ] SSL certificates valid
- [ ] DNS records configured
- [ ] Monitoring alerts configured
- [ ] Backup jobs scheduled
- [ ] Load testing completed
- [ ] Security scan passed
- [ ] Documentation updated
- [ ] Team notified

---

## Support & Maintenance

### Weekly Tasks
- Review error logs
- Check disk usage
- Monitor job success rate

### Monthly Tasks
- Update dependencies
- Review security advisories
- Optimize database queries
- Analyze usage metrics

### Quarterly Tasks
- Load testing
- Disaster recovery drill
- Security audit
- Performance review

---

**Deployment Status**: Ready for production 🚀
