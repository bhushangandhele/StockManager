# Authentication Persistence Fix

## Issue
The application was redirecting to the Login page whenever the browser was refreshed, even if the user was already logged in.

## Cause
The authentication state (`user`) was initialized to `null` by default, and then updated via `useEffect` (which runs *after* the initial render). The routing logic checked the state *during* the initial render, saw `null`, and immediately redirected to Login.

## Fix
Updated `AuthContext.tsx` to use **Lazy Initialization** for the `user` state.
*   Instead of starting as `null`, the state now checks `localStorage` **synchronously** during the first render.
*   If a user session exists, `isAuthenticated` is `true` immediately.
*   This prevents the unwanted redirect.

## Verification
1.  Log in to the application.
2.  Refresh the page (F5).
3.  You should remain on the Dashboard (or whichever page you were on) instead of being sent back to Login.
