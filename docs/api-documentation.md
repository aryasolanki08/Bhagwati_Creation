# API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <access_token>
```

## Endpoints

### Authentication

#### POST /auth/register
Register a new user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "fullName": "John Doe",
  "role": "staff",
  "phone": "9876543210"
}
```

**Response:** 201 Created
```json
{
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "fullName": "John Doe",
    "role": "staff"
  }
}
```

#### POST /auth/login
Login user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:** 200 OK
```json
{
  "message": "Login successful",
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "fullName": "John Doe",
    "role": "staff"
  }
}
```

#### POST /auth/refresh
Refresh access token.

**Request Body:**
```json
{
  "refreshToken": "eyJhbGc..."
}
```

#### POST /auth/logout
Logout user (requires authentication).

#### GET /auth/me
Get current user (requires authentication).

### Companies

#### GET /companies
Get all companies with pagination and filters.

**Query Parameters:**
- `search` - Search by name or contact person
- `isActive` - Filter by active status (true/false)
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)

**Response:** 200 OK
```json
{
  "companies": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "totalPages": 5
  }
}
```

#### GET /companies/:id
Get company by ID.

#### POST /companies
Create new company (requires authentication).

**Request Body:**
```json
{
  "name": "ABC Industries",
  "contactPerson": "John Doe",
  "phone": "9876543210",
  "email": "contact@abc.com",
  "address": "123 Street, City",
  "gstNumber": "27AABCU9603R1ZM",
  "notes": "Regular customer"
}
```

#### PUT /companies/:id
Update company (requires authentication).

#### DELETE /companies/:id
Delete company (requires admin role).

#### GET /companies/:id/stats
Get company statistics.

### Spool Sizes

#### GET /spool-sizes/company/:companyId
Get all spool sizes for a company.

#### POST /spool-sizes
Create new spool size (requires authentication).

**Request Body:**
```json
{
  "companyId": 1,
  "sizeLabel": "29 x 45",
  "unitPrice": 125.00,
  "description": "Standard receipt size"
}
```

#### PUT /spool-sizes/:id
Update spool size (requires authentication).

#### DELETE /spool-sizes/:id
Delete spool size (requires admin role).

#### GET /spool-sizes/:id/price-history
Get price change history.

### Deliveries

#### GET /deliveries
Get all deliveries with filters.

**Query Parameters:**
- `companyId` - Filter by company
- `spoolSizeId` - Filter by spool size
- `isDelivered` - Filter by status
- `startDate` - Filter by date range
- `endDate` - Filter by date range
- `search` - Search by challan or company
- `page` - Page number
- `limit` - Items per page

#### GET /deliveries/:id
Get delivery by ID.

#### POST /deliveries
Create new delivery (requires authentication).

**Request Body (multipart/form-data):**
```json
{
  "companyId": 1,
  "spoolSizeId": 1,
  "quantity": 100,
  "deliveryDate": "2024-01-15",
  "isDelivered": false,
  "notes": "Urgent delivery",
  "attachment": <file>
}
```

#### PUT /deliveries/:id
Update delivery (requires authentication).

#### DELETE /deliveries/:id
Delete delivery (requires admin role).

#### PATCH /deliveries/:id/toggle-status
Toggle delivery status (requires authentication).

### Dashboard

#### GET /dashboard
Get main dashboard data (requires authentication).

**Response:**
```json
{
  "companies": {
    "total": 50,
    "active": 45
  },
  "deliveries": {
    "total": 1000,
    "total_spools": 50000,
    "total_revenue": 5000000,
    "delivered_count": 800,
    "pending_count": 200
  },
  "today": {
    "count": 10,
    "amount": 50000
  },
  "monthlyRevenue": [...],
  "recentDeliveries": [...],
  "topCompanies": [...]
}
```

#### GET /dashboard/company/:companyId
Get company-specific dashboard (requires authentication).

### Reports

#### GET /reports/company-wise
Get company-wise report (requires authentication).

**Query Parameters:**
- `startDate` - Start date
- `endDate` - End date

#### GET /reports/size-wise
Get size-wise report (requires authentication).

**Query Parameters:**
- `companyId` - Filter by company
- `startDate` - Start date
- `endDate` - End date

### Audit Logs

#### GET /audit
Get audit logs (requires admin role).

**Query Parameters:**
- `entityType` - Filter by entity type
- `entityId` - Filter by entity ID
- `userId` - Filter by user
- `page` - Page number
- `limit` - Items per page

## Error Responses

All endpoints may return the following error responses:

**400 Bad Request**
```json
{
  "error": "Validation failed",
  "details": "..."
}
```

**401 Unauthorized**
```json
{
  "error": "Invalid token"
}
```

**403 Forbidden**
```json
{
  "error": "Insufficient permissions"
}
```

**404 Not Found**
```json
{
  "error": "Resource not found"
}
```

**500 Internal Server Error**
```json
{
  "error": "Internal server error"
}
```

## Rate Limiting
- 100 requests per 15 minutes per IP address
- Applies to all /api/* endpoints

## File Uploads
- Maximum file size: 5MB
- Allowed types: JPEG, PNG, PDF
- Files stored in /uploads directory
