# Nexafian Tech - Project Management Platform

A full-stack web application for managing freelance software development projects. Built with React + Vite on the frontend and FastAPI on the backend.

## Features

- 🔐 User authentication (JWT-based)
- 📊 Client dashboard for project tracking
- 🎯 Project submission and management
- 💬 Real-time chat system
- 🔔 Notification system
- 👨‍💼 Admin panel for project oversight
- 💳 Payment tracking
- 📁 File upload support

## Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool & dev server
- **React Router** - Client-side routing
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **Axios** - HTTP client
- **React Hook Form** - Form handling
- **Lucide React** - Icons

### Backend
- **FastAPI** - Python web framework
- **SQLite** - Database
- **JWT** - Authentication
- **Pydantic** - Data validation
- **SlowAPI** - Rate limiting
- **Python-multipart** - File uploads

## Getting Started

### Prerequisites
- Node.js 16+ and npm
- Python 3.9+
- pip

### Installation

1. Clone the repository
```bash
git clone <your-repo-url>
cd startup
```

2. Setup Backend
```bash
cd server
pip install -r requirements.txt

# Create .env file
echo "SECRET_KEY=your-secret-key-here" > .env
echo "UPLOAD_DIR=uploads" >> .env
echo "FRONTEND_URL=http://localhost:5173" >> .env

# Run the server
python main.py
```

The API will be available at `http://localhost:8000`
API docs at `http://localhost:8000/api/docs`

3. Setup Frontend
```bash
cd ../client
npm install

# Create .env file
echo "VITE_API_URL=http://localhost:8000" > .env

# Run dev server
npm run dev
```

The app will be available at `http://localhost:5173`

## Project Structure

```
startup/
├── client/                 # Frontend React app
│   ├── public/            # Static assets
│   ├── src/
│   │   ├── api/           # API client setup
│   │   ├── assets/        # Images, logos
│   │   ├── components/    # Reusable components
│   │   ├── context/       # React context (auth)
│   │   ├── pages/         # Page components
│   │   ├── App.jsx        # Main app component
│   │   └── main.jsx       # Entry point
│   └── package.json
│
└── server/                # Backend FastAPI app
    ├── routers/           # API route handlers
    │   ├── auth.py        # Authentication
    │   ├── projects.py    # Project management
    │   ├── admin.py       # Admin operations
    │   ├── users.py       # User management
    │   ├── chat.py        # Chat system
    │   └── notifications.py
    ├── main.py            # FastAPI app setup
    ├── database.py        # Database connection
    ├── models.py          # SQLAlchemy models
    ├── auth.py            # Auth utilities
    └── requirements.txt
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Projects
- `GET /api/projects` - List user's projects
- `POST /api/projects` - Create new project
- `GET /api/projects/{id}` - Get project details
- `PUT /api/projects/{id}` - Update project
- `DELETE /api/projects/{id}` - Delete project

### Admin
- `GET /api/admin/projects` - List all projects
- `PUT /api/admin/projects/{id}` - Update project status
- `GET /api/admin/users` - List all users
- `POST /api/admin/create-admin` - Create admin account

### Chat
- `GET /api/chat/{project_id}` - Get chat messages
- `POST /api/chat/{project_id}` - Send message

## Environment Variables

### Backend (.env)
```
SECRET_KEY=your-secret-key-here
UPLOAD_DIR=uploads
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:8000
```

## Development

### Running Tests
```bash
# Backend
cd server
pytest

# Frontend
cd client
npm test
```

### Building for Production
```bash
# Frontend
cd client
npm run build

# Backend - use gunicorn or uvicorn
cd server
uvicorn main:app --host 0.0.0.0 --port 8000
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is private and proprietary.

## Contact

Nexafian Tech - admin@nexafian.tech

Project Link: [https://github.com/yourusername/startup](https://github.com/yourusername/startup)

---

Built with ❤️ by Nexafian Tech
