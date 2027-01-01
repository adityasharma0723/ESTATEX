import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import API from '../../api/axios';

export const loginUser = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
    try {
        const { data } = await API.post('/auth/login', credentials);
        if(!data?.token||!data?.user?._id)throw Error('Unexpected authentication response');
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        return data;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Unable to sign in right now. Please try again.');
    }
});

export const registerUser = createAsyncThunk('auth/register', async (userData, { rejectWithValue }) => {
    try {
        const { data } = await API.post('/auth/register', userData);
        if(!data?.token||!data?.user?._id)throw Error('Unexpected authentication response');
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        return data;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Unable to create your account right now. Please try again.');
    }
});

export const loadUser = createAsyncThunk('auth/loadUser', async (_, { rejectWithValue }) => {
    try {
        const { data } = await API.get('/auth/me');
        if(!data?.user?._id)throw Error('Unexpected authentication response');
        return data;
    } catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Not authenticated');
    }
});

let storedUser=null;
try { storedUser=JSON.parse(localStorage.getItem('user')||'null'); } catch {localStorage.removeItem('user');localStorage.removeItem('token');}

const authSlice = createSlice({
    name: 'auth',
    initialState: {
        user: storedUser,
        token: localStorage.getItem('token') || null,
        loading: !!localStorage.getItem('token'),
        error: null,
        isAuthenticated: !!localStorage.getItem('token'),
    },
    reducers: {
        logout: (state) => {
            state.user = null;
            state.token = null;
            state.isAuthenticated = false;
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            API.post('/auth/logout').catch(() => { });
        },
        clearError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Login
            .addCase(loginUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(loginUser.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload.user;
                state.token = action.payload.token;
                state.isAuthenticated = true;
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Register
            .addCase(registerUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(registerUser.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload.user;
                state.token = action.payload.token;
                state.isAuthenticated = true;
            })
            .addCase(registerUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Load user
            .addCase(loadUser.pending, state=>{state.loading=true;})
            .addCase(loadUser.fulfilled, (state, action) => {
                state.loading=false;
                state.user = action.payload.user;
                state.isAuthenticated = true;
            })
            .addCase(loadUser.rejected, (state) => {
                state.loading=false;
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                state.user = null;
                state.isAuthenticated = false;
                state.token = null;
            });
    },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
