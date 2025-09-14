#!/bin/bash

# Production Deployment Script for Chat App
# Usage: ./deploy.sh [environment] [action]
# Example: ./deploy.sh production deploy

set -e

ENVIRONMENT=${1:-production}
ACTION=${2:-deploy}
PROJECT_NAME="chatapp"
COMPOSE_FILE="docker-compose.prod.yml"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Logging function
log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')] $1${NC}"
}

error() {
    echo -e "${RED}[ERROR] $1${NC}"
    exit 1
}

warning() {
    echo -e "${YELLOW}[WARNING] $1${NC}"
}

# Check if Docker is installed
check_docker() {
    if ! command -v docker &> /dev/null; then
        error "Docker is not installed. Please install Docker first."
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        error "Docker Compose is not installed. Please install Docker Compose first."
    fi
}

# Check if environment file exists
check_env() {
    if [[ ! -f ".env.${ENVIRONMENT}" ]]; then
        error "Environment file .env.${ENVIRONMENT} not found!"
    fi
    
    log "Using environment file: .env.${ENVIRONMENT}"
    cp ".env.${ENVIRONMENT}" .env
}

# Create necessary directories
create_directories() {
    log "Creating necessary directories..."
    mkdir -p ssl mongodb/init nginx/sites-available logs uploads
    chmod 755 ssl mongodb/init nginx/sites-available logs uploads
}

# Generate SSL certificates (self-signed for development)
generate_ssl() {
    if [[ ! -f "ssl/cert.pem" ]] || [[ ! -f "ssl/private.key" ]]; then
        log "Generating self-signed SSL certificates..."
        openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
            -keyout ssl/private.key \
            -out ssl/cert.pem \
            -subj "/C=US/ST=State/L=City/O=Organization/CN=yourdomain.com"
        chmod 600 ssl/private.key
        chmod 644 ssl/cert.pem
    else
        log "SSL certificates already exist"
    fi
}

# Build and start services
deploy() {
    log "Starting deployment for ${ENVIRONMENT} environment..."
    
    # Pull latest images
    docker-compose -f ${COMPOSE_FILE} pull
    
    # Build custom images
    log "Building application images..."
    docker-compose -f ${COMPOSE_FILE} build --no-cache
    
    # Start services
    log "Starting services..."
    docker-compose -f ${COMPOSE_FILE} up -d
    
    # Wait for services to be ready
    log "Waiting for services to be ready..."
    sleep 30
    
    # Check service health
    check_health
}

# Check service health
check_health() {
    log "Checking service health..."
    
    # Check if containers are running
    if ! docker-compose -f ${COMPOSE_FILE} ps | grep -q "Up"; then
        error "Some services are not running properly"
    fi
    
    # Check backend health
    if curl -f http://localhost:5000/api/health > /dev/null 2>&1; then
        log "Backend service is healthy"
    else
        warning "Backend service health check failed"
    fi
    
    # Check nginx
    if curl -f http://localhost > /dev/null 2>&1; then
        log "Nginx service is healthy"
    else
        warning "Nginx service health check failed"
    fi
}

# Stop services
stop() {
    log "Stopping services..."
    docker-compose -f ${COMPOSE_FILE} down
}

# Restart services
restart() {
    log "Restarting services..."
    docker-compose -f ${COMPOSE_FILE} restart
}

# View logs
logs() {
    docker-compose -f ${COMPOSE_FILE} logs -f
}

# Backup database
backup() {
    log "Creating database backup..."
    BACKUP_FILE="backup_$(date +%Y%m%d_%H%M%S).tar.gz"
    docker-compose -f ${COMPOSE_FILE} exec mongodb mongodump --out /tmp/backup
    docker cp $(docker-compose -f ${COMPOSE_FILE} ps -q mongodb):/tmp/backup ./backups/
    tar -czf "backups/${BACKUP_FILE}" -C backups backup
    rm -rf backups/backup
    log "Backup created: backups/${BACKUP_FILE}"
}

# Update application
update() {
    log "Updating application..."
    
    # Pull latest code (if using git)
    if [[ -d ".git" ]]; then
        git pull origin main
    fi
    
    # Rebuild and restart
    docker-compose -f ${COMPOSE_FILE} build --no-cache
    docker-compose -f ${COMPOSE_FILE} up -d
    
    check_health
}

# Cleanup old images and containers
cleanup() {
    log "Cleaning up old Docker images and containers..."
    docker system prune -f
    docker volume prune -f
}

# Show usage
usage() {
    echo "Usage: $0 [environment] [action]"
    echo ""
    echo "Environments:"
    echo "  production  - Production environment"
    echo "  staging     - Staging environment"
    echo ""
    echo "Actions:"
    echo "  deploy      - Deploy the application (default)"
    echo "  stop        - Stop all services"
    echo "  restart     - Restart all services"
    echo "  logs        - View service logs"
    echo "  backup      - Create database backup"
    echo "  update      - Update and redeploy application"
    echo "  cleanup     - Clean up old Docker resources"
    echo "  health      - Check service health"
}

# Main execution
main() {
    log "Starting deployment script for ${PROJECT_NAME}"
    
    # Check prerequisites
    check_docker
    check_env
    create_directories
    
    case ${ACTION} in
        deploy)
            generate_ssl
            deploy
            ;;
        stop)
            stop
            ;;
        restart)
            restart
            ;;
        logs)
            logs
            ;;
        backup)
            backup
            ;;
        update)
            update
            ;;
        cleanup)
            cleanup
            ;;
        health)
            check_health
            ;;
        *)
            usage
            exit 1
            ;;
    esac
    
    log "Deployment script completed successfully!"
}

# Run main function
main "$@"
