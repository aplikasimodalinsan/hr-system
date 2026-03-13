# HR Management System

A production-ready, modular HR system with **Overtime (OT) & Offday Claim Management** as the first module. Built with clean MVC architecture to support future HR modules.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js, Express.js, Sequelize ORM |
| Database | PostgreSQL 15 |
| Frontend | React 18, TailwindCSS v3, React Router |
| Infrastructure | Docker, Docker Compose |

## Quick Start

### Prerequisites
- Docker & Docker Compose installed

### Run with Docker

```bash
cd hr-system
docker-compose up --build
```

### After startup:

1. **Frontend**: http://localhost:5173
2. **Backend API**: http://localhost:5500/api
3. **Run seed data**:
```bash
docker exec hr-backend node seed.js
```

### Demo Credentials

| Role | Username | Password |
|------|----------|----------|
| Admin | admin | admin123 |
| Supervisor | supervisor | super123 |
| Staff | staff | staff123 |
| Staff (No OT) | staff2 | staff123 |

## Architecture

```
hr-system/
├── backend/
│   ├── config/          # Database configuration
│   ├── controllers/     # REST API controllers (14)
│   ├── middleware/       # Auth, RBAC, Upload, Error handling
│   ├── models/          # Sequelize models (12)
│   ├── repositories/    # Data access layer (11)
│   ├── routes/          # Express routes (13)
│   ├── services/        # Business logic (4)
│   ├── server.js        # Entry point
│   └── seed.js          # Database seeder
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # All app pages
│   │   ├── services/    # API service
│   │   └── store/       # Context providers
│   └── index.html
├── storage/attachments/ # File uploads
├── docker/              # Dockerfiles
└── docker-compose.yml
```

## API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | /api/auth/login | Login | No |
| POST | /api/auth/register | Register | No |
| GET | /api/auth/me | Current user | Yes |
| GET | /api/users | List users | Admin |
| POST | /api/users | Create user | Admin |
| PUT | /api/users/:id | Update user | Admin |
| PUT | /api/users/:id/supervisors | Assign supervisors | Admin |
| POST | /api/claims | Create draft claim | Yes |
| GET | /api/claims/drafts | Get my drafts | Yes |
| GET | /api/claims/my | Get my claims | Yes |
| PUT | /api/claims/:id | Update draft | Yes |
| DELETE | /api/claims/:id | Delete draft | Yes |
| POST | /api/claims/:id/copy | Copy claim | Yes |
| POST | /api/claims/:id/cancel | Cancel claim | Yes |
| POST | /api/batches/submit | Submit batch | Yes |
| GET | /api/batches/pending | Pending for supervisor | Supervisor |
| PUT | /api/batches/:id/approve | Approve batch | Supervisor |
| PUT | /api/batches/:id/reject | Reject batch | Supervisor |
| POST | /api/attachments | Upload file | Yes |
| GET | /api/attachments/:id/download | Download file | Yes |
| GET | /api/ot-balance/my | My OT balance | Yes |
| GET | /api/notifications | My notifications | Yes |
| PUT | /api/notifications/read-all | Mark all read | Yes |
| GET | /api/dashboard | Dashboard data | Yes |
| GET/PUT | /api/settings | System settings | Admin |
| GET/PUT | /api/ui-labels | UI labels | Admin |
| GET/PUT | /api/ui-messages | UI messages | Admin |
| GET/PUT | /api/theme | Theme settings | Admin* |
| GET | /api/audit-logs | Audit logs | Admin |
| GET | /api/health | Health check | No |

*Theme GET is public (frontend needs it before login)

## Database Schema

12 tables: `users`, `user_supervisors`, `claims`, `claim_batches`, `claim_attachments`, `ot_balance`, `notifications`, `audit_logs`, `system_settings`, `ui_labels`, `ui_messages`, `theme_settings`

## Key Features

- **JWT Authentication** with role-based access (Admin/Supervisor/Staff)
- **OT & Offday Claims** with draft → submit → approve/reject workflow
- **Batch Submission** — submit multiple claims at once
- **OT Accumulation** — auto-converts OT hours to offdays
- **File Attachments** — PDF, PNG, JPG (5MB limit)
- **Dynamic UI Labels** — admin-configurable form labels
- **Configurable Messages** — admin-configurable modal messages
- **Theme System** — admin-configurable colors and branding
- **Audit Trail** — all actions logged
- **Notifications** — real-time claim lifecycle notifications
- **Dashboard** — role-based stats and recent activity

## Adding New Modules

The system is designed for extensibility. To add a new module (e.g., Leave Management):

1. Create new models in `backend/models/`
2. Add repository in `backend/repositories/`
3. Add service in `backend/services/`
4. Create controller in `backend/controllers/`
5. Add routes in `backend/routes/`
6. Register routes in `server.js`
7. Add frontend pages in `frontend/src/pages/`
8. Add navigation links in `Layout.jsx`
9. Add UI labels/messages for the new module
