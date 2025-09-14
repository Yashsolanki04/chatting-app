# Production Deployment Guide

This guide covers the complete production deployment of the WhatsApp-like Chat Application using Docker, Nginx, and PM2.

## 🚀 Quick Start

1. **Clone and navigate to deployment directory**
   ```bash
   cd deployment
   ```

2. **Configure environment variables**
   ```bash
   cp .env.production .env
   # Edit .env with your actual values
   ```

3. **Deploy the application**
   ```bash
   chmod +x deploy.sh
   ./deploy.sh production deploy
   ```

## 📋 Prerequisites

### System Requirements
- **OS**: Ubuntu 20.04+ / CentOS 8+ / Amazon Linux 2
- **RAM**: Minimum 2GB, Recommended 4GB+
- **Storage**: Minimum 20GB free space
- **CPU**: 2+ cores recommended

### Required Software
- Docker 20.10+
- Docker Compose 2.0+
- Git
- OpenSSL (for SSL certificates)
- curl (for health checks)

### Installation Commands

**Ubuntu/Debian:**
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Install other dependencies
sudo apt install -y git openssl curl
```

**CentOS/RHEL:**
```bash
# Update system
sudo yum update -y

# Install Docker
sudo yum install -y yum-utils
sudo yum-config-manager --add-repo https://download.docker.com/linux/centos/docker-ce.repo
sudo yum install -y docker-ce docker-ce-cli containerd.io
sudo systemctl start docker
sudo systemctl enable docker
sudo usermod -aG docker $USER

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Install other dependencies
sudo yum install -y git openssl curl
```

## 🔧 Configuration

### 1. Environment Variables

Edit `.env.production` with your actual values:

```bash
# Database Configuration
MONGO_ROOT_USERNAME=your_secure_username
MONGO_ROOT_PASSWORD=your_secure_password_here
MONGO_DB_NAME=chatapp_production

# JWT Configuration
JWT_SECRET=your_super_secure_jwt_secret_minimum_32_characters
JWT_EXPIRE=30d

# Domain Configuration
CLIENT_URL=https://yourdomain.com
DOMAIN_NAME=yourdomain.com
API_DOMAIN=api.yourdomain.com

# Redis Configuration
REDIS_PASSWORD=your_secure_redis_password

# Email Configuration (Optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Firebase Configuration (Optional)
FIREBASE_SERVER_KEY=your_firebase_server_key
FIREBASE_PROJECT_ID=your_firebase_project_id
```

### 2. SSL Certificates

**Option A: Self-Signed (Development/Testing)**
```bash
# Certificates will be auto-generated during deployment
./deploy.sh production deploy
```

**Option B: Let's Encrypt (Production)**
```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Generate certificates
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com -d api.yourdomain.com

# Copy certificates to deployment directory
sudo cp /etc/letsencrypt/live/yourdomain.com/fullchain.pem ssl/cert.pem
sudo cp /etc/letsencrypt/live/yourdomain.com/privkey.pem ssl/private.key
sudo chown $USER:$USER ssl/*
```

**Option C: Custom Certificates**
```bash
# Place your certificates in the ssl directory
cp your-cert.pem ssl/cert.pem
cp your-private-key.key ssl/private.key
chmod 644 ssl/cert.pem
chmod 600 ssl/private.key
```

### 3. Domain Configuration

Update your DNS records to point to your server:

```
A     yourdomain.com        -> YOUR_SERVER_IP
A     www.yourdomain.com    -> YOUR_SERVER_IP
A     api.yourdomain.com    -> YOUR_SERVER_IP
```

## 🚀 Deployment Commands

### Deploy Application
```bash
./deploy.sh production deploy
```

### Stop Application
```bash
./deploy.sh production stop
```

### Restart Application
```bash
./deploy.sh production restart
```

### View Logs
```bash
./deploy.sh production logs
```

### Update Application
```bash
./deploy.sh production update
```

### Backup Database
```bash
./deploy.sh production backup
```

### Check Health
```bash
./deploy.sh production health
```

### Cleanup Resources
```bash
./deploy.sh production cleanup
```

## 📊 Monitoring and Logs

### View Service Status
```bash
docker-compose -f docker-compose.prod.yml ps
```

### View Individual Service Logs
```bash
# Backend logs
docker-compose -f docker-compose.prod.yml logs -f backend

# Nginx logs
docker-compose -f docker-compose.prod.yml logs -f nginx

# MongoDB logs
docker-compose -f docker-compose.prod.yml logs -f mongodb

# Redis logs
docker-compose -f docker-compose.prod.yml logs -f redis
```

### Access Container Shell
```bash
# Backend container
docker-compose -f docker-compose.prod.yml exec backend sh

# MongoDB container
docker-compose -f docker-compose.prod.yml exec mongodb mongo

# Nginx container
docker-compose -f docker-compose.prod.yml exec nginx sh
```

## 🔒 Security Considerations

### Firewall Configuration
```bash
# Allow HTTP and HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Allow SSH (if needed)
sudo ufw allow 22/tcp

# Enable firewall
sudo ufw enable
```

### Regular Security Updates
```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Update Docker images
docker-compose -f docker-compose.prod.yml pull
./deploy.sh production update
```

### Backup Strategy
```bash
# Create automated backup script
cat > /etc/cron.daily/chatapp-backup << 'EOF'
#!/bin/bash
cd /path/to/your/deployment
./deploy.sh production backup
# Keep only last 7 backups
find backups/ -name "backup_*.tar.gz" -mtime +7 -delete
EOF

chmod +x /etc/cron.daily/chatapp-backup
```

## 🔧 Troubleshooting

### Common Issues

**1. Port Already in Use**
```bash
# Check what's using the port
sudo netstat -tulpn | grep :80
sudo netstat -tulpn | grep :443

# Stop conflicting services
sudo systemctl stop apache2  # or nginx
```

**2. Permission Denied**
```bash
# Fix Docker permissions
sudo usermod -aG docker $USER
newgrp docker

# Fix file permissions
sudo chown -R $USER:$USER .
```

**3. Database Connection Issues**
```bash
# Check MongoDB logs
docker-compose -f docker-compose.prod.yml logs mongodb

# Restart MongoDB
docker-compose -f docker-compose.prod.yml restart mongodb
```

**4. SSL Certificate Issues**
```bash
# Verify certificate
openssl x509 -in ssl/cert.pem -text -noout

# Test SSL connection
openssl s_client -connect yourdomain.com:443
```

### Health Check Endpoints

- **Backend Health**: `https://yourdomain.com/api/health`
- **API Status**: `https://api.yourdomain.com/api/health`

### Performance Monitoring

```bash
# Monitor resource usage
docker stats

# Monitor disk usage
df -h

# Monitor memory usage
free -h

# Monitor CPU usage
top
```

## 📈 Scaling

### Horizontal Scaling
```bash
# Scale backend instances
docker-compose -f docker-compose.prod.yml up -d --scale backend=3
```

### Load Balancer Configuration
Update `nginx.conf` upstream section:
```nginx
upstream backend {
    server backend_1:5000;
    server backend_2:5000;
    server backend_3:5000;
}
```

## 🔄 CI/CD Integration

### GitHub Actions Example
```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Deploy to server
        uses: appleboy/ssh-action@v0.1.5
        with:
          host: ${{ secrets.HOST }}
          username: ${{ secrets.USERNAME }}
          key: ${{ secrets.SSH_KEY }}
          script: |
            cd /path/to/deployment
            git pull origin main
            ./deploy.sh production update
```

## 📞 Support

For issues and questions:
1. Check the troubleshooting section above
2. Review application logs
3. Check Docker container status
4. Verify network connectivity and DNS resolution

## 📝 Maintenance

### Regular Tasks
- **Daily**: Monitor logs and system resources
- **Weekly**: Update system packages and Docker images
- **Monthly**: Review and rotate backup files
- **Quarterly**: Update SSL certificates (if not automated)
