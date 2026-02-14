# Production Deployment Checklist

## Pre-Deployment Checklist

### Security
- [ ] Change all default passwords
- [ ] Generate strong JWT secrets (32+ characters)
- [ ] Set secure database password
- [ ] Configure CORS for production domain only
- [ ] Enable HTTPS/SSL
- [ ] Set secure cookie flags
- [ ] Configure rate limiting
- [ ] Review and restrict file upload types
- [ ] Set proper file size limits
- [ ] Enable Helmet security headers
- [ ] Configure CSP (Content Security Policy)
- [ ] Disable debug mode
- [ ] Remove console.logs from production code
- [ ] Set NODE_ENV=production

### Environment Configuration
- [ ] Create production .env file
- [ ] Set production database credentials
- [ ] Configure production API URL
- [ ] Set production CLIENT_URL
- [ ] Configure email SMTP settings
- [ ] Set session timeout
- [ ] Configure file upload path
- [ ] Set proper timezone
- [ ] Configure logging level

### Database
- [ ] Create production database
- [ ] Run migrations
- [ ] Create database backups
- [ ] Set up automated backup schedule
- [ ] Configure connection pooling
- [ ] Add database indexes
- [ ] Set up database monitoring
- [ ] Configure database firewall rules
- [ ] Create read-only user for reports (optional)
- [ ] Test database connection

### Application
- [ ] Build frontend (`npm run build`)
- [ ] Test production build locally
- [ ] Verify all API endpoints work
- [ ] Test file uploads
- [ ] Test authentication flow
- [ ] Verify role-based access
- [ ] Test all CRUD operations
- [ ] Check error handling
- [ ] Verify email functionality
- [ ] Test report generation

### Server Setup
- [ ] Install Node.js 18+
- [ ] Install PostgreSQL 14+
- [ ] Install PM2 or process manager
- [ ] Install Nginx (if using)
- [ ] Configure firewall
- [ ] Set up SSL certificate
- [ ] Configure domain DNS
- [ ] Set up log rotation
- [ ] Configure system monitoring
- [ ] Set up alerts

### Performance
- [ ] Enable gzip compression
- [ ] Configure caching headers
- [ ] Optimize database queries
- [ ] Add database indexes
- [ ] Enable connection pooling
- [ ] Configure CDN (optional)
- [ ] Optimize images
- [ ] Minify assets
- [ ] Enable lazy loading
- [ ] Test load times

### Monitoring & Logging
- [ ] Set up application monitoring
- [ ] Configure error tracking (Sentry, etc.)
- [ ] Set up uptime monitoring
- [ ] Configure log aggregation
- [ ] Set up performance monitoring
- [ ] Configure alerts for errors
- [ ] Set up database monitoring
- [ ] Configure disk space alerts
- [ ] Set up SSL expiry alerts

### Backup & Recovery
- [ ] Set up automated database backups
- [ ] Test database restore process
- [ ] Back up uploaded files
- [ ] Document backup locations
- [ ] Set backup retention policy
- [ ] Test disaster recovery plan
- [ ] Document recovery procedures

### Documentation
- [ ] Update README with production info
- [ ] Document deployment process
- [ ] Create runbook for common tasks
- [ ] Document troubleshooting steps
- [ ] Create API documentation
- [ ] Document environment variables
- [ ] Create user guide
- [ ] Document backup procedures

### Testing
- [ ] Run all unit tests
- [ ] Run integration tests
- [ ] Perform security audit
- [ ] Test on different browsers
- [ ] Test on mobile devices
- [ ] Load testing
- [ ] Penetration testing (optional)
- [ ] User acceptance testing

## Deployment Steps

### 1. Server Preparation
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install dependencies
sudo apt install -y nodejs npm postgresql nginx

# Install PM2
sudo npm install -g pm2
```

### 2. Application Deployment
```bash
# Clone repository
cd /var/www
sudo git clone <repo-url> bhagwati-creation
cd bhagwati-creation

# Install dependencies
npm install
cd client && npm install && cd ..

# Configure environment
sudo cp .env.example .env
sudo nano .env

# Build frontend
npm run build

# Run migrations
node server/scripts/migrate.js
```

### 3. Process Manager Setup
```bash
# Start with PM2
pm2 start server/index.js --name bhagwati-creation

# Save configuration
pm2 save

# Setup startup script
pm2 startup
```

### 4. Nginx Configuration
```bash
# Create config
sudo nano /etc/nginx/sites-available/bhagwati-creation

# Enable site
sudo ln -s /etc/nginx/sites-available/bhagwati-creation /etc/nginx/sites-enabled/

# Test config
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

### 5. SSL Setup
```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d yourdomain.com

# Test auto-renewal
sudo certbot renew --dry-run
```

## Post-Deployment Checklist

### Immediate Verification
- [ ] Application is accessible via domain
- [ ] HTTPS is working
- [ ] Login functionality works
- [ ] Can create/read/update/delete records
- [ ] File uploads work
- [ ] Reports generate correctly
- [ ] Email notifications work (if configured)
- [ ] All pages load correctly
- [ ] No console errors
- [ ] API responses are correct

### Performance Verification
- [ ] Page load time < 3 seconds
- [ ] API response time < 500ms
- [ ] Database queries optimized
- [ ] No memory leaks
- [ ] CPU usage normal
- [ ] Disk space adequate

### Security Verification
- [ ] HTTPS enforced
- [ ] Security headers present
- [ ] Rate limiting working
- [ ] Authentication working
- [ ] Authorization working
- [ ] File upload restrictions working
- [ ] SQL injection protected
- [ ] XSS protected
- [ ] CSRF protected

### Monitoring Setup
- [ ] Application monitoring active
- [ ] Error tracking configured
- [ ] Uptime monitoring active
- [ ] Log aggregation working
- [ ] Alerts configured
- [ ] Backup jobs running

## Maintenance Checklist

### Daily
- [ ] Check application status
- [ ] Review error logs
- [ ] Monitor disk space
- [ ] Check backup status

### Weekly
- [ ] Review performance metrics
- [ ] Check security logs
- [ ] Review user feedback
- [ ] Update documentation

### Monthly
- [ ] Security updates
- [ ] Dependency updates
- [ ] Database optimization
- [ ] Backup verification
- [ ] Performance review
- [ ] Cost review

### Quarterly
- [ ] Security audit
- [ ] Disaster recovery test
- [ ] Capacity planning
- [ ] Feature review
- [ ] Documentation update

## Rollback Plan

### If Deployment Fails
1. Stop new application
```bash
pm2 stop bhagwati-creation
```

2. Restore previous version
```bash
git checkout <previous-commit>
npm install
cd client && npm install && npm run build && cd ..
```

3. Restart application
```bash
pm2 restart bhagwati-creation
```

4. Restore database if needed
```bash
psql bhagwati_creation < backup.sql
```

### If Database Migration Fails
1. Restore database backup
2. Fix migration script
3. Test locally
4. Re-run migration

## Emergency Contacts

- **System Administrator:** [Contact Info]
- **Database Administrator:** [Contact Info]
- **Development Team:** [Contact Info]
- **Hosting Provider:** [Contact Info]
- **Domain Registrar:** [Contact Info]

## Important URLs

- **Production:** https://yourdomain.com
- **API:** https://yourdomain.com/api
- **API Docs:** https://yourdomain.com/api-docs
- **Monitoring:** [Monitoring URL]
- **Error Tracking:** [Error Tracking URL]

## Credentials Storage

Store securely in password manager:
- [ ] Database credentials
- [ ] Server SSH keys
- [ ] SSL certificates
- [ ] API keys
- [ ] Email credentials
- [ ] Admin account credentials
- [ ] Monitoring service credentials

## Compliance

- [ ] GDPR compliance (if applicable)
- [ ] Data retention policy
- [ ] Privacy policy
- [ ] Terms of service
- [ ] Cookie policy
- [ ] Accessibility compliance

## Final Sign-off

- [ ] Technical lead approval
- [ ] Security review completed
- [ ] Performance benchmarks met
- [ ] Documentation complete
- [ ] Team trained
- [ ] Stakeholders notified
- [ ] Go-live date confirmed

---

**Deployment Date:** _______________

**Deployed By:** _______________

**Verified By:** _______________

**Notes:**
_______________________________________________
_______________________________________________
_______________________________________________
