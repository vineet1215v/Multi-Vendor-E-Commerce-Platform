import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { authService } from './authService'

export const restoreAuthSession = createAsyncThunk(
  'auth/restoreSession',
  async (_, { rejectWithValue }) => {
    try {
      const user = await authService.restoreSession()
      return user
    } catch (err) {
      return rejectWithValue(err?.message || null)
    }
  }
)

export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      const res = await authService.login(credentials)
      return res.data
    } catch (err) {
      return rejectWithValue(err?.message || 'Login failed.')
    }
  }
)

export const registerUser = createAsyncThunk(
  'auth/register',
  async (payload, { rejectWithValue }) => {
    try {
      const res = await authService.register(payload)
      return res
    } catch (err) {
      return rejectWithValue(err?.message || 'Registration failed.')
    }
  }
)

export const verifyOtpLogin = createAsyncThunk(
  'auth/verifyOtpLogin',
  async ({ email, otp, purpose = 'login' }, { rejectWithValue }) => {
    try {
      const res = await authService.verifyOtp({ email, otp, purpose })
      return res.data
    } catch (err) {
      return rejectWithValue(err?.message || 'OTP verification failed.')
    }
  }
)

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  await authService.logout()
})

const initialState = {
  user: null,
  role: null,
  isAuthenticated: false,
  isMockSession: authService.isMockMode(),
  initialized: false,
  loading: false,
  error: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null
    },
    forceSessionExpired(state) {
      state.user = null
      state.role = null
      state.isAuthenticated = false
      state.error = 'Your session expired. Please sign in again.'
    },
    updateProfileLocal(state, action) {
      if (state.user) {
        state.user = { ...state.user, ...action.payload }
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreAuthSession.pending, (state) => {
        state.loading = true
      })
      .addCase(restoreAuthSession.fulfilled, (state, action) => {
        state.loading = false
        state.initialized = true
        if (action.payload) {
          state.user = action.payload
          state.role = action.payload.role
          state.isAuthenticated = true
        }
      })
      .addCase(restoreAuthSession.rejected, (state) => {
        state.loading = false
        state.initialized = true
        state.user = null
        state.role = null
        state.isAuthenticated = false
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false
        if (action.payload?.otpRequired) {
          state.isAuthenticated = false
          state.user = null
          state.role = null
          return
        }
        state.user = action.payload.user
        state.role = action.payload.user.role
        state.isAuthenticated = true
        state.isMockSession = Boolean(action.payload.isMock ?? authService.isMockMode())
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(verifyOtpLogin.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(verifyOtpLogin.fulfilled, (state, action) => {
        state.loading = false
        if (action.payload?.user) {
          state.user = action.payload.user
          state.role = action.payload.user.role
          state.isAuthenticated = true
          state.isMockSession = Boolean(action.payload.isMock ?? authService.isMockMode())
        }
      })
      .addCase(verifyOtpLogin.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(registerUser.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.loading = false
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null
        state.role = null
        state.isAuthenticated = false
        state.error = null
      })
  },
})

export const { clearAuthError, forceSessionExpired, updateProfileLocal } = authSlice.actions
export default authSlice.reducer
