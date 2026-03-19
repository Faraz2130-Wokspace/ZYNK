## ZYNK API Documentation

Base URL: `http://localhost:5001/api`

### Auth

- **POST** `/auth/register` (Auth: No)
- **POST** `/auth/login` (Auth: No)
- **POST** `/auth/logout` (Auth: Yes)

### Health

- **GET** `/health` (Auth: No)

### Users

- **GET** `/users/search?q=...` (Auth: No)
- **GET** `/users/:id` (Auth: No)
- **PUT** `/users/:id` (Auth: Yes)
- **PUT** `/users/:id/follow` (Auth: Yes)

### Posts

- **GET** `/posts` (Auth: No)
  - Query params: `page`, `limit`, `userId`
- **GET** `/posts/search?q=...` (Auth: No)
- **POST** `/posts` (Auth: Yes, multipart/form-data)
  - Body: `type`, `caption`, `media` (file)
- **PUT** `/posts/like/:id` (Auth: Yes)
- **POST** `/posts/comment/:id` (Auth: Yes)
  - Body: `{ "text": "..." }`
- **DELETE** `/posts/:id` (Auth: Yes)

### Messages (Chat)

- **GET** `/messages/:userId` (Auth: Yes)
- **POST** `/messages` (Auth: Yes)
  - Body: `{ "receiverId": "...", "text": "..." }`

