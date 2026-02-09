# Deployment Documentation

## Overview
This document describes the deployment-only workflow for publishing the latest frontend build to the live Internet Computer mainnet environment without making any feature or behavior changes.

## Purpose
This deployment process is used to:
- Build the current frontend artifacts
- Deploy/publish them to the live Internet Computer mainnet (`--network ic`)
- Obtain and share the resulting live URL and canister ID
- Verify the deployment with smoke tests

## Prerequisites
Before deploying, ensure you have:
- DFX CLI installed and configured
- Internet Computer network access and proper authentication credentials
- All dependencies installed (`pnpm install`)
- Access to the project's Internet Identity configuration

## Deployment Steps

### 1. Run the Live Deployment Script

The easiest way to deploy is using the automated deployment script:

