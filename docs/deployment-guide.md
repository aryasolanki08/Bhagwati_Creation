# Deployment Guide

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+
- Git
- Domain name (for production)
- SSL certificate (for production)

## Local Development Setup

### 1. Clone Repository
```bash
git clone <repository-url>
cd bhagwati-creation-spool-management
```

### 2. Install Dependencies
```bash
# Install server dependencies
npm install

# Install client dependencies
cd client
npm install
cd ..
```

### 3. Database Setup
```bash
# Create database
createdb bhagwati_creation

# Or using psql
psql -U postgres
CREATE DATABASE bhagwati_creation;
\q
```

### 4. Environment Configuration
```bash
cp .env.example .env
# Edit .env with your configuration
```

### 5. Run Migrations
```bash
node server/scripts/migrate.js
```

### 6. Seed Database (Optional)
```bash
node server/scripts/seed.js
```

### 7. Start Development Server
```bash
npm run dev
```

Access the application:
- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- API Docs: http://localhost:5000/api-docs

## Production Deployment

### Option 1: Traditional Server (Ubuntu/Debian)

#### 1. Server Setup
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Install Nginx
sudo apt install -y nginx

# Install PM2
sudo npm install -g pm2
```

#### 2. Database Setup
```bash
sudo -u postgres psql
CREATE DATABASE bhagwati_creation;
CREATE USER bhagwati_user WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE bhagwati_creation TO bhagwati_user;
\q
```

#### 3. Application Setup
```bash
# Clone repository
cd /var/www
sudo git clone <repository-url> bhagwati-creation
cd bhagwati-creation

# Install dependencies
npm install
cd client && npm install && cd ..

# Configure environment
sudo cp .env.example .env
sudo nano .env
# Set production values

# Run migrations
node server/scripts/migrate.js

# Build frontend
npm run build
```

#### 4. PM2 Configuration
```bash
# Start application
pm2 start server/index.js --name bhagwati-creation

# Save PM2 configuration
pm2 save

# Setup PM2 to start on boot
pm2 startup
```

#### 5. Nginx Configuration
```bash
sudo nano /etc/nginx/sites-available/bhagwati-creation
```

Add configuration:
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    location /uploads {
        alias /var/www/bhagwati-creation/uploads;
    }
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/bhagwati-creation /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### 6. SSL Setup (Let's Encrypt)
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

### Option 2: Docker Deployment

#### 1. Create Dockerfile
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY . .

WORKDIR /app/client
RUN npm install && npm run build

WORKDIR /app

EXPOSE 5000

CMD ["node", "server/index.js"]
```

#### 2. Create docker-compose.yml
```yaml
version: '3.8'

services:
  db:
    image: postgres:14
    environment:
      POSTGRES_DB: bhagwati_creation
      POSTGRES_USER: bhagwati_user
      POSTGRES_PASSWORD: secure_password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  app:
    build: .
    ports:
      - "5000:5000"
    environment:
      NODE_ENV: production
      DB_HOST: db
      DB_PORT: 5432
      DB_NAME: bhagwati_creation
      DB_USER: bhagwati_user
      DB_PASSWORD: secure_password
    depends_on:
      - db
    volumes:
      - ./uploads:/app/uploads

volumes:
  postgres_data:
```

#### 3. Deploy
```bash
docker-compose up -d
```

### Option 3: Cloud Platforms

#### Heroku
```bash
# Install Heroku CLI
# Login
heroku login

# Create app
heroku create bhagwati-creation

# Add PostgreSQL
heroku addons:create heroku-postgresql:hobby-dev

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your_secret

# Deploy
git push heroku main

# Run migrations
heroku run node server/scripts/migrate.js
```

#### DigitalOcean App Platform
1. Connect GitHub repository
2. Configure build settings
3. Add PostgreSQL database
4. Set environment variables
5. Deploy

#### AWS (EC2 + RDS)
1. Launch EC2 instance
2. Create RDS PostgreSQL instance
3. Follow traditional server setup
4. Configure security groups
5. Setup load balancer (optional)

## Post-Deployment

### 1. Verify Installation
```bash
# Check application status
pm2 status

# Check logs
pm2 logs bhagwati-creation

# Check database connection
psql -U bhagwati_user -d bhagwati_creation -c "SELECT NOW();"
```

### 2. Create Admin User
```bash
# Run seed script or create manually
node server/scripts/seed.js
```

### 3. Setup Monitoring
```bash
# Install monitoring tools
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

### 4. Backup Strategy
```bash
# Create backup script
sudo nano /usr/local/bin/backup-bhagwati.sh
```

Add:
```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
pg_dump -U bhagwati_user bhagwati_creation > /backups/db_$DATE.sql
tar -czf /backups/uploads_$DATE.tar.gz /var/www/bhagwati-creation/uploads
find /backups -mtime +7 -delete
```

Make executable and schedule:
```bash
sudo chmod +x /usr/local/bin/backup-bhagwati.sh
sudo crontab -e
# Add: 0 2 * * * /usr/local/bin/backup-bhagwati.sh
```

## Maintenance

### Update Application
```bash
cd /var/www/bhagwati-creation
git pull
npm install
cd client && npm install && npm run build && cd ..
pm2 restart bhagwati-creation
```

### Database Backup
```bash
pg_dump -U bhagwati_user bhagwati_creation > backup.sql
```

### Database Restore
```bash
psql -U bhagwati_user bhagwati_creation < backup.sql
```

### View Logs
```bash
pm2 logs bhagwati-creation
pm2 logs bhagwati-creation --lines 100
```

### Monitor Performance
```bash
pm2 monit
```

## Troubleshooting

### Application won't start
- Check logs: `pm2 logs`
- Verify environment variables
- Check database connection
- Ensure port 5000 is available

### Database connection errors
- Verify PostgreSQL is running
- Check credentials in .env
- Verify firewall rules
- Check PostgreSQL logs

### File upload issues
- Check uploads directory permissions
- Verify MAX_FILE_SIZE in .env
- Check disk space

### Performance issues
- Enable PM2 cluster mode
- Add database indexes
- Implement caching
- Use CDN for static assets

## Security Checklist

- [ ] Change default passwords
- [ ] Set strong JWT secrets
- [ ] Enable HTTPS
- [ ] Configure firewall
- [ ] Regular security updates
- [ ] Implement rate limiting
- [ ] Setup backup strategy
- [ ] Enable audit logging
- [ ] Restrict database access
- [ ] Use environment variables for secrets
