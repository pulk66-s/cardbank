#!/bin/bash

# Script to test media upload functionality
# This script demonstrates how to upload sample media files

echo "Testing CardBank Media Upload System"
echo "====================================="

# Check if backend is running
echo "Checking if backend is running on port 3000..."
if ! curl -s http://localhost:3000/health > /dev/null 2>&1; then
    echo "❌ Backend is not running. Please start the backend first."
    exit 1
fi

echo "✅ Backend is running"

# Check if MinIO is running
echo "Checking if MinIO is running on port 9000..."
if ! curl -s http://localhost:9000/minio/health/live > /dev/null 2>&1; then
    echo "❌ MinIO is not running. Please start MinIO first."
    exit 1
fi

echo "✅ MinIO is running"

# Create a simple test image
echo "Creating test image file..."
cat > test_card_image.txt << EOF
This is a test image file for CardBank media upload.
Created at: $(date)
File type: Test Image
EOF

# Upload test media (you'll need to authenticate first)
echo ""
echo "To test media upload manually:"
echo "1. Get an authentication token by logging in"
echo "2. Use the following curl command to upload media:"
echo ""
echo "curl -X POST http://localhost:3000/media/upload/1 \\"
echo "  -H 'Authorization: Bearer YOUR_TOKEN' \\"
echo "  -F 'file=@test_card_image.txt'"
echo ""
echo "3. Check MinIO console at http://localhost:9001"
echo "   Username: minioadmin"
echo "   Password: minioadmin123"
echo ""
echo "Test file created: test_card_image.txt"
