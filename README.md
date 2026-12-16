# Crop Price Tracker

## 1. Project Description
Crop Price Tracker is a web application that helps users record, manage and monitor crop prices in different markets.

## 2. Technologies Used
- Frontend: Next.js and TypeScript
- Backend: Django and Django REST Framework
- Database: Supabase PostgreSQL
- Charts: Recharts
- Authentication: Supabase Auth

## 3. Project Structure
- `backend/` - Django backend
- `frontend/` - Next.js frontend
- `README.md` - Project documentation

## 4. Database Design

### Markets Table
- id
- name
- district

### Prices Table
- id
- crop
- market_id
- price
- price_date

### User Roles Table
- user_id
- role (agent or viewer)

## 5. API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/markets/ | List markets |
| POST | /api/markets/ | Create market |
| GET | /api/prices/ | List prices |
| POST | /api/prices/ | Create price |
| GET | /api/prices/1/ | View price |
| PATCH | /api/prices/1/ | Update price |
| DELETE | /api/prices/1/ | Delete price |
| GET | /api/prices/history/ | Price history |
| GET | /api/analytics/weekly/ | Weekly analytics |

## 6. Validation Rules
- Price must be greater than zero.
- Price date cannot be in the future.
- A crop can have only one price per market per day.

## 7. Running the Project

### Backend
```powershell
.\venv\Scripts\python.exe .\backend\manage.py runserver
```

### Frontend
```powershell
cd frontend
npm.cmd run dev
```

Frontend URL: http://localhost:3000

Backend URL: http://127.0.0.1:8000

## 8. Security
- Store credentials in environment files.
- Never expose secret keys in frontend code.
- Do not commit `.env` or `.env.local`.

## 9. Testing
The API will be tested using GET, POST, PATCH and DELETE requests, including invalid price and future-date submissions.

## 10. User Roles
- Agent: Can submit crop prices.
- Viewer: Can view crop prices.

Authentication and role-based permissions are still being integrated.
## API Testing (CURL)

The Django REST API was tested using PowerShell and curl.exe.

| Test | Input | Expected Result | Actual Result |
|---|---|---|---|
| Create price (POST) | Price: 850, date: 2026-11-29 | 201 Created | PASS |
| Negative price (POST) | Price: -500 | 400 Bad Request | PASS |
| Future date (POST) | Date: 2026-11-30 | 400 Bad Request | PASS |
| Update price (PATCH) | Update price ID 11 to 900 | 200 OK | PASS |
| Delete price (DELETE) | Delete price ID 11 | 204 No Content | PASS |
| Missing record (GET) | Request ID 99999 | 404 Not Found | PASS |

All six API tests passed. The API creates valid records, updates and deletes existing records, and correctly rejects invalid input and missing records.