# 🚀 KMCU AI Agent 스케일링 계획

## 📊 현황 분석

### 현재 상태
- **아키텍처**: 클라이언트 사이드 전용 (React SPA)
- **데이터 저장**: 브라우저 LocalStorage
- **AI API 호출**: 클라이언트에서 직접 호출
- **인증**: 없음
- **배포**: 정적 사이트 호스팅

### 문제점
- ❌ API 키가 클라이언트에 노출
- ❌ 사용자별 데이터 관리 불가능
- ❌ 비용 제어 어려움 (API 호출 무제한)
- ❌ 사용자 인증/권한 관리 없음
- ❌ 채팅 기록 서버 백업 없음
- ❌ 확장성 부족

## 🎯 목표

### 비기능 요구사항
- **사용자 수**: 4,000명
- **동시 접속자**: ~400명 (10% 가정)
- **응답 시간**: < 3초
- **가용성**: 99.9% (월 43분 다운타임)
- **보안**: API 키 보호, 사용자 인증
- **비용**: AI API 비용 제어

### 기능 요구사항
- ✅ 사용자 회원가입/로그인
- ✅ 사용자별 채팅 기록 저장
- ✅ 채팅 기록 동기화 (멀티 디바이스)
- ✅ 사용자별 API 사용량 제한
- ✅ 관리자 대시보드
- ✅ 사용 통계 및 분석

---

## 🏗️ 추천 아키텍처

### 전체 시스템 구조

```
┌─────────────────────────────────────────────────────────────┐
│                         Client Layer                         │
│  ┌──────────────────────────────────────────────────────┐   │
│  │         React App (기존 프론트엔드 + 수정)              │   │
│  │  - 로그인/회원가입 UI                                   │   │
│  │  - API 호출 로직 변경 (LocalStorage → Backend API)     │   │
│  └──────────────────────────────────────────────────────┘   │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTPS
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                      API Gateway Layer                       │
│  ┌──────────────────────────────────────────────────────┐   │
│  │   Nginx / Cloudflare / AWS API Gateway               │   │
│  │  - Rate Limiting                                      │   │
│  │  - CORS                                               │   │
│  │  - SSL/TLS                                            │   │
│  └──────────────────────────────────────────────────────┘   │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                     Backend API Layer                        │
│  ┌──────────────────────────────────────────────────────┐   │
│  │         Node.js + Express (추천)                      │   │
│  │         또는 Python + FastAPI                         │   │
│  │                                                        │   │
│  │  Routes:                                              │   │
│  │  - POST /auth/signup                                  │   │
│  │  - POST /auth/login                                   │   │
│  │  - POST /auth/refresh                                 │   │
│  │  - GET  /chat/sessions                                │   │
│  │  - POST /chat/sessions                                │   │
│  │  - GET  /chat/sessions/:id                            │   │
│  │  - POST /chat/messages                                │   │
│  │  - POST /ai/stream (AI API 프록시)                    │   │
│  │  - GET  /user/profile                                 │   │
│  │  - GET  /user/usage                                   │   │
│  └──────────────────────────────────────────────────────┘   │
└────┬──────────────────┬─────────────────┬──────────────────┘
     │                  │                 │
     ▼                  ▼                 ▼
┌─────────┐      ┌─────────────┐   ┌──────────────┐
│  Cache  │      │  Database   │   │  AI APIs     │
│  Redis  │      │ PostgreSQL  │   │  (Proxied)   │
│         │      │     +       │   │              │
│ Session │      │  MongoDB    │   │ - OpenAI     │
│  토큰   │      │             │   │ - Claude     │
│  제한   │      │ Users       │   │ - Gemini     │
└─────────┘      │ Sessions    │   │ - Perplexity │
                 │ Messages    │   └──────────────┘
                 │ Usage Stats │
                 └─────────────┘
```

---

## 💾 데이터베이스 설계

### 선택: PostgreSQL (메인) + Redis (캐시)

**PostgreSQL을 선택한 이유:**
- ✅ 관계형 데이터 (사용자, 세션, 메시지)
- ✅ ACID 트랜잭션 보장
- ✅ 복잡한 쿼리 지원
- ✅ 확장성 (4000명은 단일 인스턴스로 충분)
- ✅ 무료 호스팅 옵션 많음 (Supabase, Neon, Railway)

### 데이터베이스 스키마

```sql
-- Users 테이블
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    role VARCHAR(20) DEFAULT 'user', -- 'user', 'admin'
    
    -- 사용량 제한
    monthly_message_limit INTEGER DEFAULT 1000,
    monthly_messages_used INTEGER DEFAULT 0,
    last_reset_date DATE DEFAULT CURRENT_DATE,
    
    -- 프로필
    profile_image_url TEXT,
    preferences JSONB DEFAULT '{}'::jsonb
);

-- Chat Sessions 테이블
CREATE TABLE chat_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(500) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE,
    
    -- 메타데이터
    message_count INTEGER DEFAULT 0,
    last_message_at TIMESTAMP,
    
    INDEX idx_user_sessions (user_id, created_at DESC),
    INDEX idx_user_active (user_id, is_deleted)
);

-- Messages 테이블
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL, -- 'user', 'assistant', 'system'
    content TEXT NOT NULL,
    
    -- AI 모델 정보
    model_name VARCHAR(100),
    model_provider VARCHAR(50),
    
    -- 첨부파일
    attachments JSONB DEFAULT '[]'::jsonb,
    
    -- 메타데이터
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    token_count INTEGER,
    response_time_ms INTEGER,
    
    INDEX idx_session_messages (session_id, created_at),
    INDEX idx_created_at (created_at)
);

-- Usage Stats 테이블 (비용 추적)
CREATE TABLE usage_stats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- 사용 정보
    date DATE NOT NULL,
    model_provider VARCHAR(50) NOT NULL,
    model_name VARCHAR(100) NOT NULL,
    
    -- 통계
    message_count INTEGER DEFAULT 0,
    token_count INTEGER DEFAULT 0,
    estimated_cost DECIMAL(10, 4) DEFAULT 0,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE (user_id, date, model_provider, model_name),
    INDEX idx_user_date (user_id, date DESC)
);

-- API Keys 테이블 (관리자 전용)
CREATE TABLE api_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider VARCHAR(50) NOT NULL UNIQUE,
    api_key_encrypted TEXT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    daily_limit INTEGER,
    monthly_limit INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Refresh Tokens 테이블
CREATE TABLE refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_user_tokens (user_id),
    INDEX idx_token_hash (token_hash)
);
```

---

## 🔐 인증/인가 시스템

### 선택: JWT + Refresh Token

```typescript
// JWT 구조
{
  "access_token": {
    "userId": "uuid",
    "email": "user@example.com",
    "role": "user",
    "exp": 1800 // 30분
  },
  "refresh_token": {
    "userId": "uuid",
    "tokenId": "uuid",
    "exp": 2592000 // 30일
  }
}
```

### 인증 플로우

```
1. 회원가입/로그인
   POST /auth/signup or /auth/login
   ↓
   Response: { access_token, refresh_token }

2. API 요청
   Headers: { Authorization: "Bearer <access_token>" }
   ↓
   Backend: JWT 검증
   ↓
   Response: 데이터 반환

3. 토큰 만료 시
   POST /auth/refresh
   Body: { refresh_token }
   ↓
   Response: { access_token, refresh_token }
```

---

## 🔧 백엔드 기술 스택 추천

### Option 1: Node.js + Express (추천)

**장점:**
- ✅ JavaScript/TypeScript - 프론트엔드와 동일 언어
- ✅ 빠른 개발 속도
- ✅ 풍부한 라이브러리 생태계
- ✅ 비동기 I/O - AI API 스트리밍에 최적

**필수 패키지:**
```json
{
  "dependencies": {
    "express": "^4.18.0",
    "pg": "^8.11.0",                    // PostgreSQL
    "redis": "^4.6.0",                  // 캐시
    "jsonwebtoken": "^9.0.0",           // JWT
    "bcrypt": "^5.1.0",                 // 비밀번호 해싱
    "express-validator": "^7.0.0",      // 입력 검증
    "helmet": "^7.1.0",                 // 보안
    "cors": "^2.8.5",                   // CORS
    "dotenv": "^16.4.0",                // 환경변수
    "winston": "^3.11.0",               // 로깅
    "express-rate-limit": "^7.1.0",     // Rate limiting
    "ioredis": "^5.3.0"                 // Redis client
  }
}
```

### Option 2: Python + FastAPI

**장점:**
- ✅ AI/ML 생태계와 자연스러운 통합
- ✅ 타입 힌팅 (Pydantic)
- ✅ 자동 API 문서 (Swagger)
- ✅ 비동기 지원

---

## 📦 추천 호스팅 솔루션

### 프론트엔드
- **Vercel** (추천) - 무료, 자동 배포, CDN
- Netlify
- Cloudflare Pages

### 백엔드
- **Railway** (추천) - 간편, PostgreSQL 포함, $5/월
- Render - 무료 티어 있음
- Fly.io - 글로벌 배포
- AWS EC2 (t3.small) - $15/월

### 데이터베이스
- **Supabase** (추천) - PostgreSQL + Auth, 무료 500MB
- Neon - Serverless PostgreSQL
- PlanetScale - Serverless MySQL
- Railway PostgreSQL

### 캐시 (Redis)
- **Upstash** (추천) - Serverless Redis, 무료 티어
- Redis Cloud - 무료 30MB

---

## 💰 비용 분석

### 월별 예상 비용 (4000명 사용자)

#### 1. 인프라 비용
| 항목 | 서비스 | 용량 | 비용 |
|------|--------|------|------|
| Frontend | Vercel | 무제한 | $0 |
| Backend | Railway | 1 instance | $5 |
| Database | Supabase | 500MB + 증설 | $0-25 |
| Redis | Upstash | 기본 | $0-10 |
| **소계** | | | **$5-40/월** |

#### 2. AI API 비용 (가장 큰 비용)

**가정:**
- 평균 사용자당 100 메시지/월
- 총 400,000 메시지/월
- 평균 500 토큰/메시지

| 모델 | 비용/1M 토큰 | 월 사용량 | 월 비용 |
|------|-------------|-----------|---------|
| GPT-4 Turbo | $10 (input) | 200M | $2,000 |
| Claude 3 | $15 | 200M | $3,000 |
| Gemini Pro | $0.5 | 200M | $100 |

**비용 절감 전략:**
- ✅ 무료 모델 기본 설정 (Gemini Pro)
- ✅ 사용자별 월 메시지 제한 (100개)
- ✅ 프리미엄 모델은 유료 플랜
- ✅ 응답 캐싱 (동일 질문)

**예상 실제 비용:**
- 기본 플랜: Gemini Pro 주로 사용 → **$100-300/월**
- 프리미엄: GPT-4/Claude 추가 → **사용자가 부담**

#### 3. 총 비용
- **최소**: $105/월 (인프라 $5 + AI $100)
- **평균**: $300-500/월
- **최대**: $1000/월 (모든 사용자가 활발히 사용)

---

## 🗺️ 단계별 구현 로드맵

### Phase 1: 백엔드 기반 구축 (2-3주)

#### Week 1: 백엔드 프로젝트 셋업
- [ ] Node.js + Express 프로젝트 초기화
- [ ] PostgreSQL 데이터베이스 스키마 생성
- [ ] Redis 연결 설정
- [ ] 환경 변수 설정
- [ ] 기본 미들웨어 (CORS, Helmet, Logger)

#### Week 2: 인증 시스템
- [ ] 사용자 회원가입 API
- [ ] 로그인 API (JWT 발급)
- [ ] Refresh Token API
- [ ] 비밀번호 재설정
- [ ] JWT 미들웨어

#### Week 3: 채팅 API
- [ ] 채팅 세션 CRUD
- [ ] 메시지 저장/조회
- [ ] AI API 프록시 (OpenAI, Claude, Gemini)
- [ ] 스트리밍 응답 처리
- [ ] 사용량 제한 미들웨어

### Phase 2: 프론트엔드 리팩토링 (2주)

#### Week 4: API 연동
- [ ] 로그인/회원가입 UI
- [ ] API 클라이언트 설정 (Axios)
- [ ] JWT 토큰 관리 (Interceptor)
- [ ] LocalStorage → Backend API 마이그레이션
- [ ] 에러 핸들링

#### Week 5: 고급 기능
- [ ] 실시간 동기화
- [ ] 멀티 디바이스 지원
- [ ] 사용량 표시
- [ ] 프로필 설정

### Phase 3: 최적화 및 배포 (1-2주)

#### Week 6: 성능 최적화
- [ ] API 응답 캐싱
- [ ] 데이터베이스 인덱싱
- [ ] 이미지 최적화
- [ ] 코드 스플리팅

#### Week 7: 배포 및 모니터링
- [ ] Vercel 배포 (Frontend)
- [ ] Railway 배포 (Backend)
- [ ] 도메인 연결
- [ ] 로깅 설정
- [ ] 모니터링 (Sentry, LogRocket)

### Phase 4: 고급 기능 (선택, 2-4주)

- [ ] 관리자 대시보드
- [ ] 사용 통계 분석
- [ ] 유료 플랜 (Stripe 연동)
- [ ] 이메일 알림
- [ ] OAuth 로그인 (Google, GitHub)

---

## 📂 백엔드 프로젝트 구조

```
backend/
├── src/
│   ├── config/
│   │   ├── database.ts         # DB 연결
│   │   ├── redis.ts            # Redis 연결
│   │   └── env.ts              # 환경변수
│   ├── middleware/
│   │   ├── auth.ts             # JWT 검증
│   │   ├── rateLimit.ts        # Rate limiting
│   │   ├── errorHandler.ts    # 에러 처리
│   │   └── validator.ts        # 입력 검증
│   ├── routes/
│   │   ├── auth.routes.ts      # 인증 라우트
│   │   ├── chat.routes.ts      # 채팅 라우트
│   │   ├── user.routes.ts      # 사용자 라우트
│   │   └── ai.routes.ts        # AI API 프록시
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── chat.controller.ts
│   │   ├── user.controller.ts
│   │   └── ai.controller.ts
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── chat.service.ts
│   │   ├── ai.service.ts       # 기존 코드 재사용
│   │   └── usage.service.ts
│   ├── models/
│   │   ├── User.ts
│   │   ├── ChatSession.ts
│   │   ├── Message.ts
│   │   └── UsageStats.ts
│   ├── utils/
│   │   ├── jwt.ts
│   │   ├── bcrypt.ts
│   │   ├── logger.ts
│   │   └── cache.ts
│   └── app.ts                  # Express 앱
├── tests/
├── .env.example
├── package.json
└── tsconfig.json
```

---

## 🔄 마이그레이션 전략

### LocalStorage에서 Backend로 데이터 마이그레이션

```typescript
// 기존 사용자를 위한 마이그레이션 기능
async function migrateLocalData() {
  // 1. LocalStorage에서 기존 데이터 읽기
  const localSessions = storageService.loadChatSessions();
  
  if (localSessions.length === 0) return;
  
  // 2. 백엔드로 업로드
  for (const session of localSessions) {
    try {
      await api.post('/chat/sessions/import', session);
    } catch (error) {
      console.error('Migration failed for session:', session.id);
    }
  }
  
  // 3. 성공 시 LocalStorage 정리
  storageService.clearAll();
  
  alert('기존 채팅 기록이 서버로 이전되었습니다!');
}
```

---

## 📊 모니터링 및 분석

### 필수 메트릭

1. **시스템 메트릭**
   - CPU/메모리 사용률
   - API 응답 시간
   - 에러율

2. **비즈니스 메트릭**
   - 일별 활성 사용자 (DAU)
   - 메시지 전송 수
   - AI 모델별 사용량
   - 평균 세션 시간

3. **비용 메트릭**
   - AI API 호출 비용
   - 사용자별 비용
   - 모델별 비용

### 추천 도구
- **Sentry** - 에러 트래킹
- **LogRocket** - 세션 리플레이
- **Grafana + Prometheus** - 시스템 모니터링
- **Google Analytics** - 사용자 행동 분석

---

## ⚠️ 보안 고려사항

### 필수 보안 조치

1. **API 보안**
   - ✅ HTTPS 전용
   - ✅ Rate Limiting (사용자당 100 req/min)
   - ✅ CORS 설정
   - ✅ SQL Injection 방지 (Parameterized Query)
   - ✅ XSS 방지 (입력 검증)

2. **인증 보안**
   - ✅ 비밀번호 해싱 (bcrypt, cost=12)
   - ✅ JWT 짧은 유효기간 (30분)
   - ✅ Refresh Token 암호화
   - ✅ CSRF 토큰

3. **데이터 보안**
   - ✅ API 키 환경변수 저장
   - ✅ 데이터베이스 암호화 (at rest)
   - ✅ SSL/TLS (in transit)
   - ✅ 개인정보 마스킹

4. **컴플라이언스**
   - ✅ GDPR - 사용자 데이터 삭제 권리
   - ✅ 개인정보처리방침
   - ✅ 이용약관

---

## 🚦 다음 단계 액션 아이템

### Immediate (이번 주)
1. [ ] 백엔드 기술 스택 최종 결정 (Node.js vs Python)
2. [ ] 호스팅 서비스 계정 생성 (Railway, Supabase)
3. [ ] 데이터베이스 스키마 검토 및 확정
4. [ ] 백엔드 프로젝트 초기화

### Short-term (2주)
1. [ ] 인증 시스템 구현
2. [ ] 기본 CRUD API 구현
3. [ ] 프론트엔드 로그인 UI 추가

### Mid-term (1개월)
1. [ ] 전체 백엔드 API 완성
2. [ ] 프론트엔드 API 연동 완료
3. [ ] 베타 테스트

### Long-term (2-3개월)
1. [ ] 정식 런칭
2. [ ] 모니터링 및 최적화
3. [ ] 유료 플랜 도입 검토

---

## 📞 기술 지원

이 문서와 함께 다음 파일들을 참고하세요:
- `ARCHITECTURE.md` - 상세 아키텍처 다이어그램
- `API_SPEC.md` - API 엔드포인트 명세
- `DATABASE_SCHEMA.sql` - 데이터베이스 스키마
- `DEPLOYMENT.md` - 배포 가이드

---

**작성일**: 2025-12-18  
**작성자**: GenSpark AI Developer  
**버전**: 1.0
