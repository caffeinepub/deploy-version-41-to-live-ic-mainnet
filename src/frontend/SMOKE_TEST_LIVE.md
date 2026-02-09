# Live Deployment Smoke Test Checklist

## Overview
This checklist should be completed immediately after deploying to IC mainnet to verify that the deployment was successful and the application is functioning correctly.

## Prerequisites
- Deployment to IC mainnet completed successfully
- Live URL obtained from deployment script output
- Browser with developer tools available
- Internet Identity account for testing

---

## Smoke Test Checklist

### 1. Application Load Test

**Objective**: Verify the application loads without blank screens or critical errors.

- [ ] Open the live URL in a browser: `https://<CANISTER_ID>.ic0.app`
- [ ] Confirm the landing page/role selection page loads
- [ ] Verify the SMK BADIN TUARAN logo is visible
- [ ] Confirm the application title displays correctly:
  - "APLIKASI PENDAFTARAN ONLINE MERENTAS DESA MSSD TUARAN (PENDIDIKAN KHAS) KALI KE-5 TAHUN 2026"
- [ ] Check that no blank white screen appears
- [ ] Open browser developer console (F12)
- [ ] Verify no critical JavaScript errors in console

**Expected Result**: Landing page loads completely with all visual elements visible and no console errors.

---

### 2. Internet Identity Authentication Test

**Objective**: Verify Internet Identity login flow works correctly.

- [ ] Click the "Login" button on the landing page
- [ ] Confirm Internet Identity modal/window opens
- [ ] Complete the Internet Identity authentication flow
- [ ] Verify successful redirect back to the application
- [ ] Confirm authenticated state is reflected in the UI (user info displayed)
- [ ] Check browser console for authentication errors

**Expected Result**: Login completes successfully, user is authenticated, and the application reflects the authenticated state.

---

### 3. Profile Setup Test (First-Time Users)

**Objective**: Verify profile setup modal appears for new users.

- [ ] If this is a new principal/identity, confirm profile setup modal appears
- [ ] Enter a name in the profile setup form
- [ ] Select "Teacher" role
- [ ] Enter a school name (e.g., "SMK Test School")
- [ ] Submit the profile
- [ ] Verify success toast notification appears
- [ ] Confirm modal closes and dashboard loads

**Expected Result**: Profile setup completes successfully and user is directed to the appropriate dashboard.

**Note**: If the user already has a profile, this step will be skipped automatically.

---

### 4. Teacher Dashboard Test

**Objective**: Verify Teacher Dashboard renders without errors.

**Prerequisites**: Logged in as a user with Teacher role.

- [ ] Confirm Teacher Dashboard loads after authentication
- [ ] Verify the header displays "Panel Guru"
- [ ] Check that all three tabs are visible:
  - "Daftar Peserta" (Participant Registration)
  - "Dokumen" (Documents)
  - "Pengurusan Atlet" (Athlete Management)
- [ ] Click through each tab and verify content loads
- [ ] Check browser console for any uncaught errors
- [ ] Verify no blank sections or missing components

**Expected Result**: Teacher Dashboard renders completely with all tabs functional and no console errors.

---

### 5. Admin Dashboard Test

**Objective**: Verify Admin Dashboard renders without errors.

**Prerequisites**: Logged in as a user with Admin role.

- [ ] Confirm Admin Dashboard loads after authentication
- [ ] Verify the header displays "Panel Admin"
- [ ] Check that all five tabs are visible:
  - "Daftar Peserta" (Participant Registration)
  - "Semakan" (Registration Review)
  - "Dokumen" (Documents)
  - "Pengurusan Atlet" (Athlete Management)
  - "Keputusan Perlumbaan" (Race Results)
- [ ] Click through each tab and verify content loads
- [ ] Verify the "Share Link" button is visible in the header
- [ ] Check browser console for any uncaught errors
- [ ] Verify no blank sections or missing components

**Expected Result**: Admin Dashboard renders completely with all tabs functional and no console errors.

---

### 6. Participant Registration Test

**Objective**: Verify participant registration form loads and basic interaction works.

- [ ] Navigate to the "Daftar Peserta" tab
- [ ] Verify the registration form is visible
- [ ] Check that category dropdown populates with all 12 categories
- [ ] Verify input fields are interactive (name, ID number, BIB number)
- [ ] Check that the "Daftar" (Register) button is enabled
- [ ] Verify the participant list section is visible
- [ ] Check browser console for errors

**Expected Result**: Registration form loads completely and is interactive without errors.

**Note**: Full registration flow testing (submitting data) is optional for smoke tests.

---

### 7. Logout Test

**Objective**: Verify logout functionality works correctly.

- [ ] Click the "Logout" button in the header
- [ ] Confirm the application redirects to the landing page
- [ ] Verify authenticated state is cleared (no user info displayed)
- [ ] Check that attempting to access dashboard redirects to login
- [ ] Verify no console errors during logout

**Expected Result**: Logout completes successfully and user is returned to unauthenticated state.

---

## Post-Test Actions

### If All Tests Pass ✅
- [ ] Mark deployment as successful
- [ ] Share the live URL with stakeholders
- [ ] Document the deployment in project records
- [ ] Close the deployment ticket/task

### If Any Test Fails ❌
- [ ] Document the specific failure(s)
- [ ] Capture screenshots and console logs
- [ ] Notify the development team immediately
- [ ] Consider rollback if critical functionality is broken
- [ ] Do NOT share the live URL until issues are resolved

---

## Additional Notes

### Browser Compatibility
Test on at least one modern browser:
- Chrome/Edge (recommended)
- Firefox
- Safari

### Network Conditions
- Ensure stable internet connection during testing
- If loading is slow, verify IC network status: https://status.internetcomputer.org/

### Known Limitations
- First load may be slower due to IC asset caching
- Internet Identity authentication requires a stable connection

---

## Test Completion

**Tester Name**: _________________

**Date**: _________________

**Live URL Tested**: _________________

**Overall Result**: [ ] PASS  [ ] FAIL

**Notes**:
_________________________________________________________________
_________________________________________________________________
_________________________________________________________________
