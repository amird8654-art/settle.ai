settle.ai — AI-Powered Job Board Platform

A modern job-board platform connecting job seekers with employers.

settle.ai is a full-stack job portal designed to simplify job discovery, applications, and recruitment. It provides separate experiences for job seekers, employers, and administrators.

🚀 Features

- User registration and secure login
- Role-based access for job seekers, employers, and admins
- Browse and explore job opportunities
- Search and filter jobs
- Post and manage job listings
- Upload resumes (PDF, DOC, DOCX)
- Apply for available jobs
- Track and manage applications
- Employer application management
- AI-powered job matching service
- Responsive user interface

🛠️ Technology Stack

Frontend

- HTML5
- CSS3
- JavaScript

Backend

- Node.js
- Express.js
- REST API
- JWT Authentication
- bcrypt.js

Database

- MongoDB
- Mongoose

AI Service

- Python
- FastAPI
- TF-IDF
- Cosine Similarity

Deployment

- GitHub
- Render

📁 Project Structure

settle.ai/
├── routes/
│   ├── authRoutes.js
│   ├── jobRoutes.js
│   ├── applicationRoutes.js
│   └── adminRoutes.js
├── controllers/
├── models/
├── middleware/
├── config.js
├── server.js
├── package.json
├── index.html
├── style.css
├── app.js
├── main.py
└── requirements.txt

⚙️ Installation and Setup

1. Clone the repository

git clone https://github.com/amird8654-art/settle.ai.git
cd settle.ai

2. Install dependencies

npm install

3. Configure environment variables

Create a ".env" file in the backend root directory.

MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=7d
ADMIN_EMAIL=your_admin_email
CLIENT_ORIGIN=your_frontend_url

Never upload your ".env" file or expose database credentials.

4. Start the backend

npm start

The server uses the port provided by the hosting platform or defaults to port 5000.

5. Health Check

GET /api/health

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
- Project Repository: https://github.com/amird8654-art/settle.ai

---

settle.ai — Find opportunities. Build your future.