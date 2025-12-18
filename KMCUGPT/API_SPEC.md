# 🔌 KMCU AI Agent API Specification

## Base URL
```
Development: http://localhost:3000/api
Production: https://api.kmcu-ai.com/api
```

## Authentication
모든 보호된 엔드포인트는 JWT 토큰이 필요합니다.

```http
Authorization: Bearer <access_token>
```

---

## 📝 API Endpoints

### 1. Authentication

#### 1.1 회원가입
```http
POST /auth/signup
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "username": "john_doe",
  "password": "SecurePass123!",
  "passwordConfirm": "SecurePass123!"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid-here",
      "email": "user@example.com",
      "username": "john_doe",
      "createdAt": "2025-12-18T10:00:00Z"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIs...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
      "expiresIn": 1800
    }
  }
}
```

**Error Responses:**
- `400 Bad Request` - 유효성 검증 실패
- `409 Conflict` - 이메일 중복

---

#### 1.2 로그인
```http
POST /auth/login
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid-here",
      "email": "user@example.com",
      "username": "john_doe",
      "role": "user",
      "profileImage": "https://..."
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIs...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
      "expiresIn": 1800
    }
  }
}
```

**Error Responses:**
- `401 Unauthorized` - 이메일 또는 비밀번호 오류
- `403 Forbidden` - 계정 비활성화

---

#### 1.3 토큰 갱신
```http
POST /auth/refresh
```

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
    "expiresIn": 1800
  }
}
```

---

#### 1.4 로그아웃
```http
POST /auth/logout
```

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

### 2. User Management

#### 2.1 프로필 조회
```http
GET /user/profile
```

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-here",
    "email": "user@example.com",
    "username": "john_doe",
    "role": "user",
    "profileImage": "https://...",
    "createdAt": "2025-12-18T10:00:00Z",
    "preferences": {
      "defaultModel": "Gemini 3 Pro",
      "theme": "light"
    },
    "usage": {
      "monthlyLimit": 1000,
      "monthlyUsed": 245,
      "remaining": 755
    }
  }
}
```

---

#### 2.2 프로필 업데이트
```http
PUT /user/profile
```

**Request Body:**
```json
{
  "username": "new_username",
  "profileImage": "https://...",
  "preferences": {
    "defaultModel": "GPT-5.2",
    "theme": "dark"
  }
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-here",
    "username": "new_username",
    "profileImage": "https://...",
    "preferences": {...}
  }
}
```

---

#### 2.3 사용량 조회
```http
GET /user/usage?startDate=2025-12-01&endDate=2025-12-31
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "period": {
      "start": "2025-12-01",
      "end": "2025-12-31"
    },
    "summary": {
      "totalMessages": 245,
      "totalTokens": 122500,
      "estimatedCost": 0.61
    },
    "byModel": [
      {
        "provider": "google",
        "model": "Gemini 3 Pro",
        "messageCount": 200,
        "tokenCount": 100000,
        "cost": 0.05
      },
      {
        "provider": "openai",
        "model": "GPT-5.2",
        "messageCount": 45,
        "tokenCount": 22500,
        "cost": 0.56
      }
    ],
    "daily": [
      {
        "date": "2025-12-18",
        "messageCount": 15,
        "tokenCount": 7500,
        "cost": 0.04
      }
    ]
  }
}
```

---

### 3. Chat Sessions

#### 3.1 채팅 세션 목록 조회
```http
GET /chat/sessions?page=1&limit=20
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "sessions": [
      {
        "id": "uuid-session-1",
        "title": "React 프로젝트 구조 설계",
        "messageCount": 15,
        "createdAt": "2025-12-18T10:00:00Z",
        "updatedAt": "2025-12-18T11:30:00Z",
        "lastMessageAt": "2025-12-18T11:30:00Z",
        "preview": "안녕하세요! 오늘은 어떤 작업을..."
      },
      {
        "id": "uuid-session-2",
        "title": "AI Agent UI 디자인",
        "messageCount": 8,
        "createdAt": "2025-12-17T14:00:00Z",
        "updatedAt": "2025-12-17T15:00:00Z",
        "lastMessageAt": "2025-12-17T15:00:00Z",
        "preview": "UI 디자인에 대해 조언을..."
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 45,
      "totalPages": 3
    }
  }
}
```

---

#### 3.2 채팅 세션 생성
```http
POST /chat/sessions
```

**Request Body:**
```json
{
  "title": "새로운 대화"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-new-session",
    "title": "새로운 대화",
    "messageCount": 0,
    "createdAt": "2025-12-18T12:00:00Z",
    "updatedAt": "2025-12-18T12:00:00Z"
  }
}
```

---

#### 3.3 채팅 세션 상세 조회
```http
GET /chat/sessions/:sessionId
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "session": {
      "id": "uuid-session-1",
      "title": "React 프로젝트 구조 설계",
      "createdAt": "2025-12-18T10:00:00Z",
      "updatedAt": "2025-12-18T11:30:00Z"
    },
    "messages": [
      {
        "id": "uuid-msg-1",
        "role": "user",
        "content": "React 프로젝트 구조를 어떻게 설계해야 할까요?",
        "attachments": [],
        "createdAt": "2025-12-18T10:00:00Z"
      },
      {
        "id": "uuid-msg-2",
        "role": "assistant",
        "content": "React 프로젝트 구조는...",
        "model": "Gemini 3 Pro",
        "provider": "google",
        "tokenCount": 500,
        "createdAt": "2025-12-18T10:00:15Z"
      }
    ]
  }
}
```

---

#### 3.4 채팅 세션 업데이트
```http
PUT /chat/sessions/:sessionId
```

**Request Body:**
```json
{
  "title": "수정된 제목"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-session-1",
    "title": "수정된 제목",
    "updatedAt": "2025-12-18T12:30:00Z"
  }
}
```

---

#### 3.5 채팅 세션 삭제
```http
DELETE /chat/sessions/:sessionId
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Session deleted successfully"
}
```

---

### 4. Messages

#### 4.1 메시지 전송 (일반)
```http
POST /chat/messages
```

**Request Body:**
```json
{
  "sessionId": "uuid-session-1",
  "content": "TypeScript를 사용하는 이유는?",
  "model": "Gemini 3 Pro",
  "attachments": [
    {
      "type": "image",
      "name": "diagram.png",
      "url": "data:image/png;base64,iVBORw0KG..."
    }
  ]
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "userMessage": {
      "id": "uuid-msg-user",
      "role": "user",
      "content": "TypeScript를 사용하는 이유는?",
      "attachments": [...],
      "createdAt": "2025-12-18T12:00:00Z"
    },
    "assistantMessage": {
      "id": "uuid-msg-ai",
      "role": "assistant",
      "content": "TypeScript는 다음과 같은 이유로...",
      "model": "Gemini 3 Pro",
      "provider": "google",
      "tokenCount": 450,
      "responseTimeMs": 1250,
      "createdAt": "2025-12-18T12:00:01Z"
    },
    "usage": {
      "remaining": 754
    }
  }
}
```

---

#### 4.2 메시지 전송 (스트리밍)
```http
POST /chat/messages/stream
```

**Request Body:**
```json
{
  "sessionId": "uuid-session-1",
  "content": "AI의 미래는?",
  "model": "GPT-5.2"
}
```

**Response (Server-Sent Events):**
```
Content-Type: text/event-stream

event: start
data: {"messageId": "uuid-msg-ai"}

event: chunk
data: {"content": "AI의 "}

event: chunk
data: {"content": "미래는 "}

event: chunk
data: {"content": "매우 밝습니다..."}

event: done
data: {"messageId": "uuid-msg-ai", "tokenCount": 350}

event: close
```

---

### 5. File Upload

#### 5.1 파일 업로드
```http
POST /files/upload
```

**Request (multipart/form-data):**
```
file: [binary data]
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-file",
    "name": "document.pdf",
    "type": "application/pdf",
    "size": 1024000,
    "url": "https://cdn.kmcu-ai.com/files/uuid-file.pdf",
    "uploadedAt": "2025-12-18T12:00:00Z"
  }
}
```

---

### 6. Admin (관리자 전용)

#### 6.1 전체 사용자 목록
```http
GET /admin/users?page=1&limit=50
```

**Headers:**
```
Authorization: Bearer <admin_access_token>
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "id": "uuid-user-1",
        "email": "user1@example.com",
        "username": "user1",
        "role": "user",
        "isActive": true,
        "messageCount": 245,
        "lastLoginAt": "2025-12-18T10:00:00Z",
        "createdAt": "2025-11-01T00:00:00Z"
      }
    ],
    "pagination": {...}
  }
}
```

---

#### 6.2 사용 통계
```http
GET /admin/stats?period=7d
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "period": "7d",
    "summary": {
      "totalUsers": 4000,
      "activeUsers": 1200,
      "totalMessages": 45000,
      "totalCost": 125.50
    },
    "byModel": [...],
    "daily": [...]
  }
}
```

---

## 🔒 Rate Limiting

| 엔드포인트 카테고리 | 제한 |
|-------------------|------|
| 인증 API | 10 req/min |
| 일반 API | 100 req/min |
| 메시지 전송 | 20 req/min |
| 파일 업로드 | 10 req/min |

**Rate Limit 초과 시:**
```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests. Please try again later.",
    "retryAfter": 60
  }
}
```

---

## ❌ Error Responses

### 표준 에러 형식
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": {}
  }
}
```

### 에러 코드

| 코드 | HTTP Status | 설명 |
|------|------------|------|
| `VALIDATION_ERROR` | 400 | 입력 검증 실패 |
| `UNAUTHORIZED` | 401 | 인증 실패 |
| `FORBIDDEN` | 403 | 권한 없음 |
| `NOT_FOUND` | 404 | 리소스 없음 |
| `CONFLICT` | 409 | 중복 데이터 |
| `RATE_LIMIT_EXCEEDED` | 429 | Rate limit 초과 |
| `USAGE_LIMIT_EXCEEDED` | 429 | 월 사용량 초과 |
| `INTERNAL_ERROR` | 500 | 서버 오류 |
| `AI_SERVICE_ERROR` | 502 | AI API 오류 |

---

## 🧪 Testing

### API Test Base URL
```
https://api-test.kmcu-ai.com/api
```

### Test Credentials
```
Email: test@example.com
Password: TestPass123!
```

### cURL Examples

**로그인:**
```bash
curl -X POST https://api.kmcu-ai.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"SecurePass123!"}'
```

**채팅 세션 조회:**
```bash
curl -X GET https://api.kmcu-ai.com/api/chat/sessions \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

**메시지 전송:**
```bash
curl -X POST https://api.kmcu-ai.com/api/chat/messages \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "uuid-session-1",
    "content": "Hello AI!",
    "model": "Gemini 3 Pro"
  }'
```

---

**버전**: 1.0  
**최종 수정**: 2025-12-18
