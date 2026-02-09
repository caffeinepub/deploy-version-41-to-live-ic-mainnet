#!/bin/bash

# Deploy Live Script
# This script builds the current frontend artifacts and deploys them to the live Internet Computer environment.
# No feature or behavior changes are included - this is deployment-only.

set -e  # Exit on any error

echo "=========================================="
echo "  Live Deployment Script"
echo "=========================================="
echo ""

# Check prerequisites
echo "Checking prerequisites..."

if ! command -v dfx &> /dev/null; then
    echo "Error: DFX CLI not found. Please install it first."
    exit 1
fi

if ! command -v pnpm &> /dev/null; then
    echo "Error: pnpm not found. Please install it first."
    exit 1
fi

echo "✓ Prerequisites check passed"
echo ""

# Navigate to frontend directory
cd "$(dirname "$0")/.."
echo "Working directory: $(pwd)"
echo ""

# Install dependencies (if needed)
echo "Installing dependencies..."
pnpm install --frozen-lockfile
echo "✓ Dependencies installed"
echo ""

# Build frontend
echo "Building frontend..."
pnpm run build:skip-bindings
echo "✓ Frontend build completed"
echo ""

# Deploy to Internet Computer
echo "Deploying to Internet Computer..."
dfx deploy --network ic

# Get canister ID and construct live URL
CANISTER_ID=$(dfx canister id frontend --network ic)
LIVE_URL="https://${CANISTER_ID}.ic0.app"

echo ""
echo "=========================================="
echo "  Deployment Successful!"
echo "=========================================="
echo ""
echo "Live URL: ${LIVE_URL}"
echo "Canister ID: ${CANISTER_ID}"
echo ""
echo "Please verify the deployment by:"
echo "1. Opening the live URL in your browser"
echo "2. Testing critical user flows"
echo "3. Checking for any console errors"
echo ""
echo "Note: This deployment contains no feature changes."
echo "Only the build artifacts have been updated."
echo "=========================================="
