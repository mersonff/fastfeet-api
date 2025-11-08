#!/bin/bash

echo "🔐 Generating JWT keys..."

# Generate private key
openssl genrsa -out private_key.pem 2048

# Generate public key
openssl rsa -in private_key.pem -pubout -out public_key.pem

# Convert to base64
PRIVATE_KEY_BASE64=$(cat private_key.pem | base64 -w 0 2>/dev/null || cat private_key.pem | base64)
PUBLIC_KEY_BASE64=$(cat public_key.pem | base64 -w 0 2>/dev/null || cat public_key.pem | base64)

# Create .env if it doesn't exist
if [ ! -f .env ]; then
  cp .env.example .env
fi

# Update .env file
sed -i.bak "s|JWT_PRIVATE_KEY=\".*\"|JWT_PRIVATE_KEY=\"$PRIVATE_KEY_BASE64\"|" .env
sed -i.bak "s|JWT_PUBLIC_KEY=\".*\"|JWT_PUBLIC_KEY=\"$PUBLIC_KEY_BASE64\"|" .env

# Clean up backup file
rm .env.bak

echo "✅ JWT keys generated and added to .env file!"
echo "📝 Private key saved to: private_key.pem"
echo "📝 Public key saved to: public_key.pem"
echo ""
echo "⚠️  Remember to add these files to .gitignore!"
