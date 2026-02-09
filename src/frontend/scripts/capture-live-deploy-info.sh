#!/bin/bash

# Capture Live Deployment Info Script
# This helper script retrieves the deployed frontend canister ID on IC mainnet
# and displays the canister ID plus the live URL for easy sharing.

set -e  # Exit on any error

echo "=========================================="
echo "  Live Deployment Info"
echo "=========================================="
echo ""

# Check if dfx is available
if ! command -v dfx &> /dev/null; then
    echo "Error: DFX CLI not found. Please install it first."
    exit 1
fi

# Navigate to project root (assuming script is in frontend/scripts/)
cd "$(dirname "$0")/../.."

# Get the frontend canister ID on IC mainnet
echo "Retrieving frontend canister ID from IC mainnet..."
CANISTER_ID=$(dfx canister id frontend --network ic 2>/dev/null)

if [ -z "$CANISTER_ID" ]; then
    echo "Error: Could not retrieve frontend canister ID."
    echo "Make sure the frontend canister has been deployed to IC mainnet."
    echo ""
    echo "To deploy, run:"
    echo "  cd frontend && ./scripts/deploy-live.sh"
    exit 1
fi

# Construct the live URL
LIVE_URL="https://${CANISTER_ID}.ic0.app"

echo "✓ Deployment info retrieved successfully"
echo ""
echo "=========================================="
echo "  Deployment Information"
echo "=========================================="
echo ""
echo "Frontend Canister ID: ${CANISTER_ID}"
echo "Live URL: ${LIVE_URL}"
echo ""
echo "Copy and share the live URL above."
echo "=========================================="
