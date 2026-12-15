settle.ai — AI-Powered Job Board Platform

A full-stack recruitment platform connecting job seekers with employers through smart job discovery, applications, and AI-powered job matching.

🚀 Features

- Secure user registration and login
- Role-based access: Job Seeker, Employer, and Admin
- Browse, search, and filter job opportunities
- Create and manage job listings
- Resume uploads (PDF, DOC, DOCX; maximum 2 MB)
- Apply for jobs and track applications
- Employer application management
- Duplicate application prevention
- AI-powered job matching using TF-IDF and cosine similarity
- Responsive user interface

🛠️ Technology Stack

Frontend: HTML5, CSS3, JavaScript

Backend: Node.js, Express.js, REST API

Database: MongoDB, Mongoose

Authentication: JWT, bcrypt

AI Service: Python, FastAPI, scikit-learn

Deployment: GitHub, Render

📁 Project Structure

settle.ai/
├── ai-service/
│   ├── main.py
│   └── requirements.txt
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── css/
│   ├── js/
│   └── index.html
├── .gitignore
└── README.md

⚙️ Backend Setup

1. Requirements

- Node.js 18+
- MongoDB Atlas or local MongoDB
- Python 3.10+ (for AI service)

2. Install dependencies

cd backend
npm install

3. Configure environment variables

Copy ".env.example" to ".env" and configure:

MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=7d
ADMIN_EMAIL=your_admin_email
CLIENT_ORIGIN=your_frontend_url

Never upload ".env" or expose database credentials.

4. Start backend

npm start

Backend runs on port 5000 by default, or the hosting platform's assigned port.

5. Health Check

GET /api/health

🤖 AI Service Setup

cd ai-service
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

🌐 Frontend Setup

Serve the "frontend" directory using a local static server.

cd frontend
python -m http.server 5500

Configure the API URL in "frontend/js/config.js" to point to your deployed backend.

🔐 Security

- Password hashing using bcrypt
- JWT-based authentication
- Role-based authorization
- Resume upload size restrictions
- Environment-based secret management

📌 Project Status

Development and deployment in progress.

👨‍💻 Developer

Danish Amir

Python Developer | AI/ML Enthusiast

- GitHub: https://github.com/amird8654-art
- Project: https://github.com/amird8654-art/settle.ai

---

settle.ai — Find opportunities. Build your future.
