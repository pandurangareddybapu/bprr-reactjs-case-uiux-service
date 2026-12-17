import type { AuthStatus } from '@cm/auth-core';
import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

/**
 * Client-side session *status* only. The user profile is server state (TanStack
 * Query `/me`); tokens live in the BFF cookie (web) or OS secure storage (mobile).
 */
export interface SessionState {
  status: AuthStatus;
  online: boolean;
  /** Mobile: app is locked behind the local biometric gate. */
  locked: boolean;
}

export const initialSession: SessionState = { status: 'unknown', online: true, locked: false };

export const sessionSlice = createSlice({
  name: 'session',
  initialState: initialSession,
  reducers: {
    authStatusChanged: (s, a: PayloadAction<AuthStatus>) => void (s.status = a.payload),
    sessionExpired: (s) => void (s.status = 'expired'),
    connectivityChanged: (s, a: PayloadAction<boolean>) => void (s.online = a.payload),
    lockChanged: (s, a: PayloadAction<boolean>) => void (s.locked = a.payload),
  },
});
