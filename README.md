# SplitEasy – MERN Expense Sharing App

SplitEasy is a full-stack expense-sharing application built using the MERN stack. It allows users to register, log in, create private groups, manage shared expenses, and track how much each group member owes or is owed.

## Features

### Authentication
- User registration and login.
- Secure password hashing using bcryptjs.
- JWT-based authentication with token expiration.
- Protected API routes.
- Automatic logout when authentication expires.
- Session persistence after refreshing the page.

### Group Management
- Create and manage private expense groups.
- Add 2–6 members to each group.
- View and delete groups.
- Each user can access only their own groups.

### Expense Management
- Add, edit, and delete expenses.
- Assign expenses to group members.
- Calculate total spending and equal shares.
- Display individual member balances.

## Tech Stack

**Frontend**
- React
- Vite
- Axios
- Lucide React
- CSS

**Backend**
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JSON Web Tokens
- bcryptjs

## Project Structure

```text
spliteasy/
├── server/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env.example
│   └── server.js
├── src/
│   ├── components/
│   ├── App.jsx
│   ├── App.css
│   └── api.js
├── package.json
└── README.md
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Shatakshi14-dotcom/spliteasy-ShatakshiSrivastava.git
cd spliteasy-ShatakshiSrivastava
```

### 2. Install frontend dependencies

```bash
npm install
```

### 3. Install backend dependencies

```bash
cd server
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the `server` directory using `.env.example` as a reference.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
```

Never commit your actual `.env` file or credentials.

### 5. Start the backend

From the `server` directory:

```bash
npm run dev
```

### 6. Start the frontend

Open another terminal in the project root:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/groups` | Get user's groups |
| POST | `/api/groups` | Create a group |
| DELETE | `/api/groups/:id` | Delete a group |
| GET | `/api/groups/:id/expenses` | Get group expenses |
| POST | `/api/groups/:id/expenses` | Add an expense |
| PUT | `/api/groups/:id/expenses/:expenseId` | Update an expense |
| DELETE | `/api/groups/:id/expenses/:expenseId` | Delete an expense |

All group and expense endpoints require a valid JWT bearer token.

## Security

- Passwords are hashed before being stored.
- Password hashes are excluded from normal user queries and API responses.
- Protected routes verify JWT authentication.
- Group ownership is checked before accessing or modifying group data.
- Users cannot access another user's private groups.

## Testing

The project has been checked for:
- User registration and login.
- Private group access across different accounts.
- Expense creation, editing, and deletion.
- Authentication persistence after refresh.
- Unauthorized access handling.
- ESLint checks and production build.

## Author

**Shatakshi Srivastava**

GitHub: [Shatakshi14-dotcom](https://github.com/Shatakshi14-dotcom)