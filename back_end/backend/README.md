# Neighbor Hero Backend

프론트엔드와 분리된 Node.js API 서버입니다. Node.js 18 이상이며 추가 패키지 설치 없이 실행합니다.

## 폴더 구성

- `server.js`: 서버 시작점
- `src/app.js`: HTTP 서버와 라우트 연결
- `src/routes/`: 인증, 요청, 채팅 API
- `src/auth/`: 체험 로그인과 서명 토큰
- `src/middleware/`: 로그인 확인
- `src/services/`: 요청·메시지 처리 규칙
- `src/storage/`: JSON 데이터 읽기와 저장
- `src/data/`: 시작 화면 예시 요청
- `src/http/`: JSON 요청/응답과 오류 처리
- `supabase/schema.sql`: 선택 사항인 Supabase DB 구조 SQL. Node.js 서버 코드가 아닙니다.

## 실행

이 분리 프로젝트의 최상위 폴더에서 터미널을 열고 실행합니다:

```bash
cd backend
npm start
```

서버는 `http://localhost:3001`에서 실행됩니다. 프론트엔드나 Android 앱을 쓸 동안 터미널을 켜 둡니다. 브라우저는 `localhost:3001`, Android 에뮬레이터는 `10.0.2.2:3001`로 접속합니다.

프론트엔드는 다른 터미널에서 `cd frontend` 후 `npm ci`와 `npm run dev`로 실행합니다. Android Studio는 `frontend`에서 `npm run android:sync`와 `npm run android:open`을 실행해 엽니다.

## API

- `GET /api/health`
- `POST /api/auth/login`, `POST /api/auth/logout`
- `GET /api/tasks`, `POST /api/tasks`
- `POST /api/tasks/:id/accept`, `POST /api/tasks/:id/complete`
- `GET /api/tasks/:id/messages`, `POST /api/tasks/:id/messages`

체험 로그인은 `admin` / `1`입니다. 요청/메시지는 `backend/data.json`에 저장됩니다. 공개 운영용 인증과 DB가 아니므로 체험용으로만 사용하세요.
