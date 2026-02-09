# Specification

## Summary
**Goal:** Deploy the existing Version 41 build to the live Internet Computer (IC mainnet) using the current deployment workflow, with no feature or behavior changes.

**Planned changes:**
- Run the repository’s existing live deployment process to deploy Version 41 to `--network ic` (deployment-only release).
- Capture and report the deployed live URL (`https://<CANISTER_ID>.ic0.app`) and the `frontend` canister ID from the deployment output.
- Perform a post-deployment smoke test on the live URL: app loads, Internet Identity sign-in works, and Teacher/Admin dashboards render without runtime errors.

**User-visible outcome:** Version 41 is accessible on IC mainnet at the provided live URL, and core login + dashboard routes are verified working on production.
