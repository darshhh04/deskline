
# DESKLINE – IT Incident tracking and management platform

### IT Incident Management Platform | MERN Stack

DESKLINE (IncidentIQ) is a web-based IT Incident Management Platform built using the MERN stack. It helps organizations manage IT support requests, track incidents, assign tickets to support agents, and monitor issue resolution through a centralized dashboard.

LIVE LINK - https://deskline-darshan.netlify.app/

## Features

- User registration and login.
- JWT-based authentication.
- Role-based access (Admin, Agent, Requester).
- Create and manage IT incident tickets.
- Automatic ticket ID generation (DSK-1001).
- Incident categories: Hardware, Software, Network, Access, Other.
- Priority levels: Low, Medium, High, Critical.
- Ticket statuses: Open, In Progress, Resolved, Closed.
- Assign incidents to support agents.
- Update ticket status and priority.
- Add comments to incidents.
- Track incident activity history.
- 24-hour sample SLA monitoring.
- Identify overdue incidents.

## Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend |
| Vite | Build tool |
| Node.js | Backend runtime |
| Express.js | REST API |
| MongoDB Atlas | Database |
| Mongoose | Database modeling |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Axios | API integration |
| React Router | Navigation |
| CSS | Styling |
| Git & GitHub | Version control |

## Application Architecture

DESKLINE follows a client-server architecture.

```text
             USER
               |
               v
       React Frontend
            (Vite)
               |
               v
          Axios API
               |
               v
       Express Backend
          (Node.js)
               |
          JWT Middleware
               |
               v
       Routes & Controllers
               |
               v
        Mongoose Models
               |
               v
         MongoDB Atlas
```

## Project Structure

```text
DESKLINE/
│
├── client/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── services/
│       ├── App.jsx
│       └── main.jsx
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env
│   └── server.js
│
├── README.md
├── CODE0_DOCUMENTATION.md
└── .gitignore
```

## Prerequisites

- Node.js and npm
- MongoDB Atlas account
- Git
- VS Code

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd DESKLINE
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Configure backend environment variables

Create a `.env` file inside the server folder.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_private_jwt_secret
```

### 4. Run the backend

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

### 5. Install frontend dependencies

Open another terminal.

```bash
cd client
npm install
```

### 6. Configure frontend environment variables

Create a `.env` file inside the client folder.

```env
VITE_API_URL=http://localhost:5000/api
```

### 7. Run the frontend

```bash
npm run dev
```

Open the local URL displayed by Vite, usually:

```text
http://localhost:5173
```

## Deployment

| Component | Platform |
|---|---|
| Frontend | Netlify |
| Backend | Render |
| Database | MongoDB Atlas |

LIVE LINK : [CLICK HERE](https://deskline-darshan.netlify.app/)


## Screenshots and Demo

Add screenshots of the working application inside a `screenshots` folder.

Suggested screenshots:

- Login and Registration
- Requester Dashboard
- Incident Creation
- Ticket Management
- Comments and Activity History
- Admin Dashboard (when implemented)

Example:

```markdown
![Login](screenshots/login.png)
![Dashboard](screenshots/dashboard.png)
```

## Future Improvements

- Complete administrator dashboard.
- Agent assignment interface.
- Advanced priority management.
- Improved SLA monitoring and analytics.
- Enhanced activity tracking.

## Author

**Darshan Bhatarkar**

B.Tech – Computer Science and Engineering

GitHub: https://github.com/darshhh04

LinkedIn: https://linkedin.com/in/darshan-bhatarkar-320ab3314

## License

Developed for learning and technical assessment purposes.
