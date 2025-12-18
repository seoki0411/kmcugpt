# 🚀 백엔드 서버 셋업 가이드

## 📋 목차
1. [기술 스택](#기술-스택)
2. [프로젝트 초기화](#프로젝트-초기화)
3. [프로젝트 구조](#프로젝트-구조)
4. [환경 설정](#환경-설정)
5. [데이터베이스 설정](#데이터베이스-설정)
6. [개발 서버 실행](#개발-서버-실행)
7. [배포](#배포)

---

## 🛠️ 기술 스택

### Core
- **Runtime**: Node.js 20+
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL 14+
- **Cache**: Redis 7+

### Libraries
- **Authentication**: jsonwebtoken, bcrypt
- **Validation**: express-validator
- **ORM**: pg (node-postgres)
- **Security**: helmet, cors
- **Logging**: winston
- **Rate Limiting**: express-rate-limit

---

## 🎬 프로젝트 초기화

### 1. 백엔드 디렉토리 생성

```bash
cd KMCUGPT
mkdir backend
cd backend
```

### 2. Node.js 프로젝트 초기화

```bash
npm init -y
```

### 3. TypeScript 및 필수 패키지 설치

```bash
# TypeScript
npm install -D typescript @types/node @types/express ts-node nodemon

# Express 및 미들웨어
npm install express cors helmet morgan dotenv
npm install -D @types/express @types/cors

# 인증
npm install jsonwebtoken bcrypt
npm install -D @types/jsonwebtoken @types/bcrypt

# 데이터베이스
npm install pg redis
npm install -D @types/pg

# 검증 및 보안
npm install express-validator express-rate-limit

# 로깅
npm install winston

# AI API 클라이언트 (프론트에서 재사용)
# 이미 프론트에 구현되어 있으므로 필요시 공유
```

### 4. TypeScript 설정

```bash
npx tsc --init
```

`tsconfig.json` 수정:
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "moduleResolution": "node"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

### 5. package.json 스크립트 추가

```json
{
  "scripts": {
    "dev": "nodemon src/app.ts",
    "build": "tsc",
    "start": "node dist/app.js",
    "test": "jest",
    "lint": "eslint src/**/*.ts",
    "format": "prettier --write src/**/*.ts"
  }
}
```

---

## 📁 프로젝트 구조

```bash
backend/
├── src/
│   ├── config/
│   │   ├── database.ts         # PostgreSQL 연결
│   │   ├── redis.ts            # Redis 연결
│   │   └── env.ts              # 환경 변수
│   │
│   ├── middleware/
│   │   ├── auth.middleware.ts  # JWT 검증
│   │   ├── rateLimit.ts        # Rate limiting
│   │   ├── errorHandler.ts    # 에러 처리
│   │   └── validator.ts        # 입력 검증
│   │
│   ├── routes/
│   │   ├── auth.routes.ts      # 인증 라우트
│   │   ├── chat.routes.ts      # 채팅 라우트
│   │   ├── user.routes.ts      # 사용자 라우트
│   │   └── ai.routes.ts        # AI API 프록시
│   │
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── chat.controller.ts
│   │   ├── user.controller.ts
│   │   └── ai.controller.ts
│   │
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── chat.service.ts
│   │   ├── ai.service.ts       # 프론트 코드 재사용
│   │   └── usage.service.ts
│   │
│   ├── models/
│   │   ├── User.ts
│   │   ├── ChatSession.ts
│   │   ├── Message.ts
│   │   └── UsageStats.ts
│   │
│   ├── utils/
│   │   ├── jwt.ts              # JWT 유틸
│   │   ├── bcrypt.ts           # 비밀번호 해싱
│   │   ├── logger.ts           # Winston 로거
│   │   └── cache.ts            # Redis 캐시
│   │
│   ├── types/
│   │   └── index.ts            # TypeScript 타입 정의
│   │
│   └── app.ts                  # Express 앱 진입점
│
├── tests/
│   ├── unit/
│   └── integration/
│
├── .env.example
├── .gitignore
├── package.json
└── tsconfig.json
```

디렉토리 생성:
```bash
mkdir -p src/{config,middleware,routes,controllers,services,models,utils,types}
mkdir -p tests/{unit,integration}
```

---

## ⚙️ 환경 설정

### `.env.example` 파일 생성

```bash
# Server
NODE_ENV=development
PORT=3000
API_VERSION=v1

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/kmcu_ai_db
DB_HOST=localhost
DB_PORT=5432
DB_NAME=kmcu_ai_db
DB_USER=your_db_user
DB_PASSWORD=your_db_password

# Redis
REDIS_URL=redis://localhost:6379
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=30m
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production
JWT_REFRESH_EXPIRES_IN=30d

# AI API Keys (서버 측에서 관리)
OPENAI_API_KEY=sk-your-openai-key
ANTHROPIC_API_KEY=sk-ant-your-anthropic-key
GOOGLE_API_KEY=your-google-api-key
PERPLEXITY_API_KEY=pplx-your-perplexity-key

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100

# Logging
LOG_LEVEL=info
LOG_FILE=logs/app.log

# CORS
CORS_ORIGIN=http://localhost:5173,https://your-domain.com

# Encryption (for API keys in DB)
ENCRYPTION_KEY=your-32-character-encryption-key

# File Upload
MAX_FILE_SIZE=10485760
UPLOAD_DIR=uploads
```

### `.env` 파일 생성

```bash
cp .env.example .env
# .env 파일을 편집하여 실제 값 입력
```

---

## 💾 데이터베이스 설정

### 1. PostgreSQL 설치 및 실행

**로컬 개발 (Docker 사용 추천):**
```bash
docker run --name kmcu-postgres \
  -e POSTGRES_USER=kmcu_user \
  -e POSTGRES_PASSWORD=your_password \
  -e POSTGRES_DB=kmcu_ai_db \
  -p 5432:5432 \
  -d postgres:14
```

**또는 로컬 PostgreSQL 설치:**
- macOS: `brew install postgresql@14`
- Ubuntu: `sudo apt install postgresql-14`
- Windows: PostgreSQL 공식 인스톨러

### 2. 데이터베이스 생성

```bash
# PostgreSQL 접속
psql -U postgres

# 데이터베이스 생성
CREATE DATABASE kmcu_ai_db;

# 사용자 생성 및 권한 부여
CREATE USER kmcu_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE kmcu_ai_db TO kmcu_user;

# 종료
\q
```

### 3. 스키마 적용

```bash
# 프로젝트 루트의 DATABASE_SCHEMA.sql 실행
psql -U kmcu_user -d kmcu_ai_db -f ../DATABASE_SCHEMA.sql
```

### 4. Redis 설치 및 실행

**Docker 사용:**
```bash
docker run --name kmcu-redis \
  -p 6379:6379 \
  -d redis:7-alpine
```

**또는 로컬 Redis:**
- macOS: `brew install redis && brew services start redis`
- Ubuntu: `sudo apt install redis-server && sudo systemctl start redis`

---

## 🏗️ 핵심 코드 작성

### 1. `src/config/env.ts`

```typescript
import dotenv from 'dotenv';

dotenv.config();

export const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000', 10),
  
  database: {
    url: process.env.DATABASE_URL,
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    name: process.env.DB_NAME || 'kmcu_ai_db',
    user: process.env.DB_USER || 'kmcu_user',
    password: process.env.DB_PASSWORD,
  },
  
  redis: {
    url: process.env.REDIS_URL,
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD,
  },
  
  jwt: {
    secret: process.env.JWT_SECRET || 'change-me',
    expiresIn: process.env.JWT_EXPIRES_IN || '30m',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'change-me-too',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  },
  
  ai: {
    openai: process.env.OPENAI_API_KEY,
    anthropic: process.env.ANTHROPIC_API_KEY,
    google: process.env.GOOGLE_API_KEY,
    perplexity: process.env.PERPLEXITY_API_KEY,
  },
  
  cors: {
    origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:5173'],
  },
  
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10),
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
  },
};
```

### 2. `src/config/database.ts`

```typescript
import { Pool } from 'pg';
import { config } from './env';

export const pool = new Pool({
  host: config.database.host,
  port: config.database.port,
  database: config.database.name,
  user: config.database.user,
  password: config.database.password,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('connect', () => {
  console.log('✅ Connected to PostgreSQL');
});

pool.on('error', (err) => {
  console.error('❌ PostgreSQL connection error:', err);
  process.exit(-1);
});

export const query = (text: string, params?: any[]) => {
  return pool.query(text, params);
};
```

### 3. `src/app.ts`

```typescript
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { config } from './config/env';
import { pool } from './config/database';

// Import routes (will be created)
// import authRoutes from './routes/auth.routes';
// import chatRoutes from './routes/chat.routes';
// import userRoutes from './routes/user.routes';

const app = express();

// Middleware
app.use(helmet());
app.use(cors({ origin: config.cors.origin, credentials: true }));
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
// app.use('/api/auth', authRoutes);
// app.use('/api/chat', chatRoutes);
// app.use('/api/user', userRoutes);

// Error handling
app.use((err: any, req: any, res: any, next: any) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    error: {
      code: err.code || 'INTERNAL_ERROR',
      message: err.message || 'Internal server error',
    },
  });
});

// Start server
const PORT = config.port;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📝 Environment: ${config.env}`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('⏳ Shutting down gracefully...');
  await pool.end();
  process.exit(0);
});
```

---

## 🚀 개발 서버 실행

### 1. nodemon 설정

`nodemon.json` 생성:
```json
{
  "watch": ["src"],
  "ext": "ts",
  "exec": "ts-node src/app.ts",
  "env": {
    "NODE_ENV": "development"
  }
}
```

### 2. 서버 시작

```bash
npm run dev
```

### 3. 테스트

```bash
curl http://localhost:3000/health
```

---

## 📦 배포

### Option 1: Railway (추천)

```bash
# Railway CLI 설치
npm install -g @railway/cli

# 로그인
railway login

# 프로젝트 초기화
railway init

# 배포
railway up

# 환경 변수 설정 (Railway Dashboard에서)
# DATABASE_URL, REDIS_URL 등은 자동 제공됨
```

### Option 2: Render

1. GitHub에 코드 푸시
2. Render 대시보드에서 New Web Service
3. Repository 연결
4. 빌드 명령: `npm install && npm run build`
5. 시작 명령: `npm start`
6. 환경 변수 설정

### Option 3: Docker

`Dockerfile` 생성:
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

빌드 및 실행:
```bash
docker build -t kmcu-backend .
docker run -p 3000:3000 --env-file .env kmcu-backend
```

---

## 🔐 보안 체크리스트

- [ ] 환경 변수로 모든 비밀 정보 관리
- [ ] HTTPS 전용 (프로덕션)
- [ ] Rate limiting 적용
- [ ] SQL Injection 방지 (Parameterized queries)
- [ ] XSS 방지 (Input validation)
- [ ] CSRF 토큰 (필요시)
- [ ] Helmet.js로 HTTP 헤더 보안
- [ ] 비밀번호 해싱 (bcrypt cost >= 12)
- [ ] JWT 짧은 유효기간 (30분)

---

## 📚 다음 단계

1. ✅ 백엔드 프로젝트 초기화
2. ⏳ 인증 시스템 구현 (auth.routes.ts, auth.controller.ts)
3. ⏳ 채팅 API 구현 (chat.routes.ts, chat.controller.ts)
4. ⏳ AI API 프록시 구현 (ai.routes.ts)
5. ⏳ 프론트엔드 API 연동
6. ⏳ 테스트 및 배포

---

**문의**: seoki0411@gmail.com  
**문서 버전**: 1.0  
**최종 수정**: 2025-12-18
