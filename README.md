# BrightBridge AI — Smart Job & Recruitment Platform

A full-stack recruitment platform with:
- Job seeker, employer and admin roles
- JWT authentication and bcrypt password hashing
- Job creation, browsing and filtering
- Resume upload (PDF/DOC/DOCX, max 2 MB)
- Job applications and employer status updates
- Duplicate application prevention
- Python AI job matching service (TF-IDF + cosine similarity)
- Responsive green-and-white frontend

## Stack
Frontend: HTML, CSS, Vanilla JavaScript  
Backend: Node.js, Express, MongoDB/Mongoose  
AI service: Python, FastAPI, scikit-learn

## Requirements
- Node.js 18+
- Python 3.10+
- MongoDB Atlas account or local MongoDB

## 1. Configure backend
Open `backend/.env.example`, copy it to `backend/.env`, and fill in:
- `MONGO_URI`: MongoDB connection string
- `JWT_SECRET`: a long random secret
- `ADMIN_EMAIL`: email address that should receive the admin role during registration

Never commit `.env` or expose your JWT secret.

## 2. Install and run backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```
On Windows, create `.env` by copying `.env.example` manually if `cp` is unavailable.

Backend runs at http://localhost:5000

## 3. Run AI service (optional but recommended)
Open a second terminal:
```bash
cd ai-service
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
AI service runs at http://localhost:8000

## 4. Run frontend
Serve the `frontend` folder using a local static server, for example:
```bash
cd frontend
python -m http.server 5500
```
Open http://localhost:5500

Set `API_BASE` in `frontend/js/config.js` if your backend URL differs.

## Demo workflow
1. Register an account with role `jobseeker`.
2. Register a second account with role `employer`.
3. Sign in as employer and post a job.
4. Sign in as job seeker, browse jobs and apply with a resume.
5. Employer opens Applicants to change application status.
6. Job seeker opens My Applications to track status.
7. Use AI Match to compare your skills with job descriptions.

## Admin
For safety, public registration cannot choose the admin role. Set `ADMIN_EMAIL` in `.env`; registering with that exact email assigns the admin role. In production, use a controlled admin provisioning process and do not expose this email.

## Notes
- Uploaded resumes are stored locally in `backend/uploads/resumes`. For production, use private object storage and access controls.
- Email delivery is not configured in this starter. Add a verified SMTP provider before enabling email notifications.
- The AI matcher is a transparent baseline (TF-IDF), not a trained hiring model. It should assist discovery, never make hiring decisions.
- This is an educational MVP. Before production, add rate limiting, email verification, password reset, stronger audit logging, malware scanning, privacy/retention controls and automated tests.
