# 🗂️ TaskFlow – Task Management System

A RESTful Task Management API built with **Node.js, Express.js and MongoDB (Mongoose)**. Create, read, update and delete tasks, then filter, search, sort and view statistics. Opening the API root in a browser shows a status page; Postman gets JSON.

## Features
- Full CRUD for tasks stored in MongoDB Atlas
- Filter by `status` and `priority`, case-insensitive title `search`, sort by `latest`, `oldest` or `dueDate`
- All query options work together in one request
- Task statistics (`/api/tasks/stats`) using MongoDB aggregation
- Input validation and centralized JSON error handling
- Ready for Render or Railway deployment

## Technology Stack
Node.js · Express.js · MongoDB Atlas · Mongoose · dotenv · Nodemon · Postman · ES Modules

## Folder Structure
```
task-management-system/
├── config/db.js                  # MongoDB connection
├── models/taskModel.js           # Task schema
├── controllers/taskController.js # Logic for each endpoint
├── routes/taskRoutes.js          # URL → controller mapping
├── middleware/errorMiddleware.js # 404 + central error handler
├── public/index.html             # Status page shown in browsers at "/"
├── postman/                      # Importable Postman collection
├── server.js                     # App entry point
├── .env / .env.example / .gitignore
└── package.json
```

## MongoDB Atlas Setup
1. Create a free account at https://www.mongodb.com/atlas and create a free **M0** cluster.
2. **Database Access** → add a database user (username + password). Remember the password.
3. **Network Access** → Add IP Address → *Allow access from anywhere* (`0.0.0.0/0`). This is also needed for deployment.
4. **Database** → Connect → Drivers → copy the connection string.
5. Replace `<password>` with your password and add the database name before the `?`:
   `mongodb+srv://myUser:myPassword@cluster0.xxxxx.mongodb.net/taskflow?retryWrites=true&w=majority`

## Environment Variables
Open `.env` and set:
```
PORT=5000
MONGODB_URI=<your Atlas connection string>
NODE_ENV=development
```
Never upload `.env` to GitHub (it is in `.gitignore`). `.env.example` shows the format without secrets.

## Installation
```bash
npm install
npm run dev     # development with auto-restart (nodemon)
npm start       # production
```
Open http://localhost:5000 in a browser to see the status page.

## API Endpoints
| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Health check (JSON for API clients, status page for browsers) |
| POST | `/api/tasks` | Create a task (201) |
| GET | `/api/tasks` | List tasks (filters, search, sort) |
| GET | `/api/tasks/stats` | Task counts by status |
| GET | `/api/tasks/:id` | Get one task |
| PATCH | `/api/tasks/:id` | Update only the fields sent |
| DELETE | `/api/tasks/:id` | Delete a task |

**Query parameters:** `status` (Pending, In Progress, Completed), `priority` (Low, Medium, High), `search` (text), `sort` (latest, oldest, dueDate).
Example: `/api/tasks?status=Pending&priority=High&search=report&sort=dueDate`

### Example: create a task
`POST /api/tasks`
```json
{ "title": "Finish assignment", "description": "React project", "priority": "High", "dueDate": "2026-12-31" }
```
Response `201`:
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "_id": "665f1c2e8a1b2c3d4e5f6a7b",
    "title": "Finish assignment",
    "description": "React project",
    "status": "Pending",
    "priority": "High",
    "dueDate": "2026-12-31T00:00:00.000Z",
    "createdAt": "2026-12-13T10:00:00.000Z",
    "updatedAt": "2026-12-13T10:00:00.000Z"
  }
}
```
### Example: statistics
`GET /api/tasks/stats`
```json
{ "success": true, "data": { "total": 5, "pending": 2, "inProgress": 2, "completed": 1 } }
```
### Example: error
```json
{ "success": false, "message": "Validation failed", "errors": ["Title is required and cannot be empty"] }
```
Status codes: 200 OK · 201 Created · 400 Bad request · 404 Not found · 500 Server error.

## Postman Testing
1. Postman → **Import** → choose `postman/TaskFlow_API_Collection.postman_collection.json`.
2. Keep the collection variable `baseUrl` as `http://localhost:5000` (or set your live URL).
3. Run **2. Create task** first. It saves the new task's id into `taskId` for requests 4–6.
4. Run the rest in order. The error requests (12–14) should return 400/404 by design.

## Deployment (Render)
1. Push the project to GitHub (without `.env`).
2. Render → **New → Web Service** → connect the repo.
3. Build command `npm install`, start command `npm start`.
4. Add environment variables `MONGODB_URI` and `NODE_ENV=production` (Render sets `PORT` itself).
5. Make sure Atlas Network Access allows `0.0.0.0/0`. Deploy, then open the URL: `/` returns the health check.

Railway works the same way: New Project → Deploy from GitHub → add the variables.

## Links
- GitHub repository: _add your link_
- Live API URL: _add your link_

## Git Commit History (suggested order)
1. `chore: initialize Node project with package.json and ES modules`
2. `chore: add .gitignore and .env.example`
3. `feat: create Express server with JSON middleware`
4. `feat: add MongoDB connection with Mongoose`
5. `feat: add health check route`
6. `feat: create Task schema with enums and timestamps`
7. `feat: add create and get all tasks endpoints`
8. `feat: add get, update and delete task by id`
9. `feat: add status, priority, search and sort query options`
10. `feat: add task statistics endpoint with aggregation`
11. `feat: add centralized error handling and validation`
12. `feat: add browser status page for the root route`
13. `docs: add Postman collection`
14. `docs: write README with setup and deployment steps`

## AI Usage Disclosure
AI assistance was used to generate the initial project structure, code, status page and documentation. I reviewed the code, tested it with Postman and can explain how it works.
