# Project Structure

## Complete Directory Tree

```
bhagwati-creation-spool-management/
│
├── 📁 server/                          # Backend application
│   ├── 📁 config/                      # Configuration files
│   │   ├── database.js                 # Database connection config
│   │   └── swagger.js                  # API documentation config
│   │
│   ├── 📁 controllers/                 # Route controllers (business logic)
│   │   ├── auth.controller.js          # Authentication logic
│   │   ├── company.controller.js       # Company management
│   │   ├── delivery.controller.js      # Delivery operations
│   │   ├── spoolSize.controller.js     # Spool size management
│   │   └── dashboard.controller.js     # Dashboard data
│   │
│   ├── 📁 middleware/                  # Custom middleware
│   │   ├── auth.js                     # Authentication middleware
│   │   ├── errorHandler.js             # Error handling
│   │   └── upload.js                   # File upload handling
│   │
│   ├── 📁 routes/                      # API route definitions
│   │   ├── auth.routes.js              # Auth endpoints
│   │   ├── company.routes.js           # Company endpoints
│   │   ├── delivery.routes.js          # Delivery endpoints
│   │   ├── spoolSize.routes.js         # Spool size endpoints
│   │   ├── dashboard.routes.js         # Dashboard endpoints
│   │   ├── report.routes.js            # Report endpoints
│   │   ├── audit.routes.js             # Audit log endpoints
│   │   └── user.routes.js              # User management
│   │
│   ├── 📁 services/                    # Business logic services
│   │   └── audit.service.js            # Audit logging service
│   │
│   ├── 📁 database/                    # Database files
│   │   └── schema.sql                  # Database schema
│   │
│   ├── 📁 scripts/                     # Utility scripts
│   │   ├── migrate.js                  # Database migration
│   │   └── seed.js                     # Sample data seeding
│   │
│   └── index.js                        # Server entry point
│
├── 📁 client/                          # Frontend application
│   ├── 📁 public/                      # Static assets
│   │   └── vite.svg                    # Favicon
│   │
│   ├── 📁 src/                         # Source code
│   │   ├── 📁 components/              # Reusable components
│   │   │   ├── Layout.jsx              # Main layout wrapper
│   │   │   ├── Sidebar.jsx             # Navigation sidebar
│   │   │   ├── Header.jsx              # Top header bar
│   │   │   ├── ProtectedRoute.jsx      # Route protection
│   │   │   └── CompanyModal.jsx        # Company form modal
│   │   │
│   │   ├── 📁 pages/                   # Page components
│   │   │   ├── Landing.jsx             # Landing page
│   │   │   ├── Login.jsx               # Login page
│   │   │   ├── Register.jsx            # Registration page
│   │   │   ├── Dashboard.jsx           # Main dashboard
│   │   │   ├── Companies.jsx           # Companies list
│   │   │   ├── CompanyDetail.jsx       # Company details
│   │   │   ├── Deliveries.jsx          # Deliveries list
│   │   │   ├── Reports.jsx             # Reports page
│   │   │   ├── Settings.jsx            # Settings page
│   │   │   ├── Profile.jsx             # User profile
│   │   │   └── NotFound.jsx            # 404 page
│   │   │
│   │   ├── 📁 contexts/                # React contexts
│   │   │   ├── AuthContext.jsx         # Authentication state
│   │   │   └── ThemeContext.jsx        # Theme management
│   │   │
│   │   ├── 📁 services/                # API services
│   │   │   └── api.js                  # Axios instance & interceptors
│   │   │
│   │   ├── App.jsx                     # Root component
│   │   ├── main.jsx                    # Application entry
│   │   └── index.css                   # Global styles
│   │
│   ├── index.html                      # HTML template
│   ├── package.json                    # Client dependencies
│   ├── vite.config.js                  # Vite configuration
│   ├── tailwind.config.js              # Tailwind configuration
│   └── postcss.config.js               # PostCSS configuration
│
├── 📁 docs/                            # Documentation
│   ├── api-documentation.md            # API reference
│   ├── database-schema.md              # Database documentation
│   ├── deployment-guide.md             # Deployment instructions
│   ├── features.md                     # Feature documentation
│   ├── troubleshooting.md              # Common issues & solutions
│   └── project-structure.md            # This file
│
├── 📁 uploads/                         # File uploads directory
│   └── (uploaded files)                # Challan attachments
│
├── 📄 Configuration Files
│   ├── .env                            # Environment variables (create from .env.example)
│   ├── .env.example                    # Environment template
│   ├── .env.production                 # Production environment template
│   ├── .gitignore                      # Git ignore rules
│   ├── .dockerignore                   # Docker ignore rules
│   ├── package.json                    # Server dependencies & scripts
│   ├── Dockerfile                      # Docker image definition
│   └── docker-compose.yml              # Docker Compose configuration
│
├── 📄 Setup Scripts
│   ├── setup.sh                        # Linux/Mac setup script
│   ├── setup.bat                       # Windows setup script
│   └── verify-setup.js                 # Setup verification script
│
├── 📄 Documentation Files
│   ├── README.md                       # Main documentation
│   ├── QUICKSTART.md                   # Quick start guide
│   ├── PROJECT_SUMMARY.md              # Project overview
│   ├── CONTRIBUTING.md                 # Contribution guidelines
│   └── LICENSE                         # MIT License
│
└── 📄 Other Files
    └── (generated files)               # node_modules, dist, etc.
```

## Key Directories Explained

### `/server`
Backend Node.js/Express application containing all server-side logic, API endpoints, database operations, and business logic.

### `/client`
Frontend React application with all UI components, pages, state management, and styling.

### `/docs`
Comprehensive documentation covering API, database, deployment, features, and troubleshooting.

### `/uploads`
Storage directory for uploaded files (challan attachments). Created automatically on first upload.

## File Naming Conventions

### Backend
- **Controllers:** `*.controller.js` - Handle HTTP requests/responses
- **Routes:** `*.routes.js` - Define API endpoints
- **Services:** `*.service.js` - Business logic
- **Middleware:** `*.js` - Request processing

### Frontend
- **Components:** `PascalCase.jsx` - Reusable UI components
- **Pages:** `PascalCase.jsx` - Full page components
- **Contexts:** `*Context.jsx` - React context providers
- **Services:** `*.js` - API and utility services

## Module Organization

### Backend Modules
```
server/
├── Authentication Module
│   ├── auth.controller.js
│   ├── auth.routes.js
│   └── auth.js (middleware)
│
├── Company Module
│   ├── company.controller.js
│   └── company.routes.js
│
├── Delivery Module
│   ├── delivery.controller.js
│   └── delivery.routes.js
│
└── Dashboard Module
    ├── dashboard.controller.js
    └── dashboard.routes.js
```

### Frontend Modules
```
client/src/
├── Authentication
│   ├── Login.jsx
│   ├── Register.jsx
│   └── AuthContext.jsx
│
├── Company Management
│   ├── Companies.jsx
│   ├── CompanyDetail.jsx
│   └── CompanyModal.jsx
│
├── Delivery Management
│   └── Deliveries.jsx
│
└── Analytics
    ├── Dashboard.jsx
    └── Reports.jsx
```

## Data Flow

```
User Request
    ↓
React Component
    ↓
API Service (axios)
    ↓
Express Route
    ↓
Middleware (auth, validation)
    ↓
Controller
    ↓
Service (business logic)
    ↓
Database (PostgreSQL)
    ↓
Response
    ↓
React Query Cache
    ↓
Component Update
    ↓
UI Render
```

## Build Output

### Development
```
- Server runs on port 5000
- Client dev server on port 5173
- Hot reload enabled
- Source maps available
```

### Production
```
client/dist/              # Built frontend
├── index.html           # Entry HTML
├── assets/              # Bundled JS/CSS
│   ├── index-[hash].js
│   └── index-[hash].css
└── vite.svg            # Favicon
```

## Environment Files

```
.env                     # Local development (not in git)
.env.example            # Template for .env
.env.production         # Production template
```

## Generated Directories (not in git)

```
node_modules/           # Server dependencies
client/node_modules/    # Client dependencies
client/dist/           # Production build
uploads/               # User uploads
coverage/              # Test coverage
.vite/                 # Vite cache
```

## Important Files

### Configuration
- `server/index.js` - Server entry point
- `client/src/main.jsx` - Client entry point
- `server/config/database.js` - DB connection
- `client/src/services/api.js` - API client

### Database
- `server/database/schema.sql` - Complete schema
- `server/scripts/migrate.js` - Migration runner
- `server/scripts/seed.js` - Sample data

### Documentation
- `README.md` - Main docs
- `QUICKSTART.md` - Quick setup
- `docs/api-documentation.md` - API reference

## Adding New Features

### Backend
1. Create controller in `/server/controllers/`
2. Create routes in `/server/routes/`
3. Add route to `server/index.js`
4. Update database schema if needed
5. Add tests

### Frontend
1. Create component in `/client/src/components/` or page in `/client/src/pages/`
2. Add route in `App.jsx`
3. Create API service calls
4. Update navigation if needed
5. Add tests

## Code Organization Best Practices

1. **Separation of Concerns**
   - Controllers handle HTTP
   - Services handle business logic
   - Models handle data

2. **Modularity**
   - Each feature in its own module
   - Reusable components
   - Shared utilities

3. **Consistency**
   - Follow naming conventions
   - Use consistent patterns
   - Document complex logic

4. **Scalability**
   - Modular architecture
   - Easy to add features
   - Clear dependencies
