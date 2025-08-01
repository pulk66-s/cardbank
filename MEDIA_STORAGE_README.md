# Media Storage System

This document describes the media storage system for the CardBank application, which uses a self-hosted bucket storage solution with MinIO.

## Overview

The media storage system provides:
- **Self-hosted object storage** using MinIO (S3-compatible)
- **Automatic thumbnail generation** for images and videos
- **Multiple media per card** support
- **Primary media selection** for card display
- **Scalable bucket-based architecture**

## Architecture

### Components

1. **MinIO Server**: Self-hosted S3-compatible object storage
2. **BucketStorageService**: Handles file upload/download/deletion
3. **ThumbnailService**: Generates thumbnails for media
4. **MediaService**: Business logic for media management
5. **Media Entity**: Database model for media metadata

### Storage Structure

```
MinIO Instance
├── cardbank-media/          # Main media bucket
│   ├── images/              # Image files
│   └── videos/              # Video files
└── cardbank-thumbnails/     # Thumbnail bucket
    └── thumbnails/          # Generated thumbnails
```

## Setup

### Development Environment

1. **Start with Docker Compose**:
   ```bash
   docker-compose -f docker-compose.dev.yml up
   ```

2. **Access MinIO Console**:
   - URL: http://localhost:9001
   - Username: `minioadmin`
   - Password: `minioadmin123`

3. **Buckets are automatically created**:
   - `cardbank-media` - Main media files
   - `cardbank-thumbnails` - Generated thumbnails

### Environment Variables

```env
# MinIO Configuration
S3_ENDPOINT=http://minio:9000
S3_PUBLIC_URL=http://localhost:9000
S3_BUCKET_NAME=cardbank-media
S3_THUMBNAIL_BUCKET=cardbank-thumbnails
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin123
S3_REGION=us-east-1
```

## API Endpoints

### Upload Media
```
POST /media/upload/:cardId
Content-Type: multipart/form-data

Body: file (image or video)
Max Size: 50MB
Supported Formats:
- Images: JPEG, PNG, GIF, WebP
- Videos: MP4, WebM, OGG
```

### Get Card Media
```
GET /media/card/:cardId
Returns: Array of MediaResponseDto
```

### Update Media
```
PUT /media/:id
Body: UpdateMediaDto (e.g., set as primary)
```

### Delete Media
```
DELETE /media/:id
```

## Features

### Automatic Thumbnail Generation

- **Images**: Resized to 300x300px with quality optimization
- **Videos**: Placeholder thumbnail with play icon
- **Formats**: All thumbnails saved as JPEG for consistency

### Primary Media Selection

- First uploaded media is automatically set as primary
- Only one media can be primary per card
- When primary media is deleted, next oldest becomes primary

### File Validation

- **Size limits**: 50MB maximum
- **Type validation**: Only allowed image/video formats
- **Content validation**: MIME type checking

## Database Schema

```sql
CREATE TABLE media (
  id INT PRIMARY KEY AUTO_INCREMENT,
  filename VARCHAR(255) NOT NULL,
  originalName VARCHAR(255) NOT NULL,
  mimetype VARCHAR(100) NOT NULL,
  type ENUM('image', 'video') DEFAULT 'image',
  size INT NOT NULL,
  url VARCHAR(500) NOT NULL,
  bucketName VARCHAR(255) NOT NULL,
  objectKey VARCHAR(500) NOT NULL,
  thumbnail VARCHAR(500),
  thumbnailObjectKey VARCHAR(500),
  isPrimary BOOLEAN DEFAULT FALSE,
  cardId INT NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (cardId) REFERENCES cards(id) ON DELETE CASCADE
);
```

## Production Deployment

### MinIO Production Setup

1. **Use persistent volumes**:
   ```yaml
   volumes:
     - /path/to/persistent/storage:/data
   ```

2. **Configure access credentials**:
   ```env
   MINIO_ROOT_USER=your-secure-username
   MINIO_ROOT_PASSWORD=your-secure-password-min-8-chars
   ```

3. **Set up SSL/TLS**:
   ```yaml
   environment:
     MINIO_SERVER_URL: https://your-domain.com
   ```

4. **Configure bucket policies** for public read access:
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Effect": "Allow",
         "Principal": {"AWS": "*"},
         "Action": "s3:GetObject",
         "Resource": "arn:aws:s3:::cardbank-media/*"
       }
     ]
   }
   ```

### Security Considerations

- Use strong MinIO credentials in production
- Configure proper bucket policies
- Consider CDN for better performance
- Implement rate limiting for uploads
- Validate file content, not just extensions

## Troubleshooting

### Common Issues

1. **Connection refused to MinIO**:
   - Check if MinIO container is running
   - Verify network configuration
   - Check firewall settings

2. **Bucket not found**:
   - Ensure minio-setup container ran successfully
   - Manually create buckets via MinIO console

3. **Upload fails**:
   - Check file size limits
   - Verify MIME type is supported
   - Check MinIO storage space

4. **Thumbnails not generating**:
   - Check Sharp dependencies
   - Verify image format support
   - Check error logs

### Monitoring

- MinIO provides built-in metrics at `/minio/metrics/cluster`
- Check container logs: `docker logs cardbank-minio-dev`
- Monitor disk usage: MinIO console shows storage metrics

## Migration from Local Storage

If migrating from local file storage:

1. **Export existing files** to MinIO buckets
2. **Update database records** with bucket information
3. **Update URLs** to point to MinIO endpoints
4. **Generate missing thumbnails** for existing media

## Performance Optimization

- **Use CDN** for public media access
- **Implement caching** for frequently accessed thumbnails
- **Compress images** before upload (client-side)
- **Use WebP format** for better compression
- **Implement lazy loading** in frontend
