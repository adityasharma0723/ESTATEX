import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import API from '../../api/axios';

export const fetchProperties = createAsyncThunk(
    'properties/fetchAll',
    async (params, { rejectWithValue, signal }) => {
        try {
            const { data } = await API.get('/properties', { params, signal });
            if(!Array.isArray(data?.properties)||!data?.pagination)throw Error('Invalid property response');
            return data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || 'Failed to fetch');
        }
    }
);

export const fetchPropertyById = createAsyncThunk(
    'properties/fetchById',
    async (id, { rejectWithValue, signal }) => {
        try {
            const { data } = await API.get(`/properties/${encodeURIComponent(id)}`,{signal});
            if(!data?.property?._id)throw Error('Invalid property response');
            return data;
        } catch (err) {
            return rejectWithValue(err.response?.status===404?'Property not found':err.response?.data?.message || 'Unable to load property');
        }
    }
);

export const fetchFeaturedProperties = createAsyncThunk(
    'properties/fetchFeatured',
    async (_, { rejectWithValue }) => {
        try {
            const { data } = await API.get('/properties', { params: { featured: true, limit: 6 } });
            if(!Array.isArray(data?.properties))throw Error('Invalid featured response');
            return data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || 'Failed to fetch featured');
        }
    }
);

const propertySlice = createSlice({
    name: 'properties',
    initialState: {
        properties: [],
        featured: [],
        current: null,
        pagination: null,
        loading: false,
        error: null,
        listRequestId: null,
        detailRequestId: null,
        filters: {
            city: '',
            propertyType: '',
            status: '',
            minPrice: '',
            maxPrice: '',
            bedrooms: '',
            sort: 'newest',
            search: '',
            page: 1,
        },
    },
    reducers: {
        setFilters: (state, action) => {
            state.filters = { ...state.filters, ...action.payload };
        },
        resetFilters: (state) => {
            state.filters = {
                city: '',
                propertyType: '',
                status: '',
                minPrice: '',
                maxPrice: '',
                bedrooms: '',
                sort: 'newest',
                search: '',
                page: 1,
            };
        },
        clearCurrent: (state) => {
            state.current = null;
            state.detailRequestId = null;
        },
        addPropertyRealTime: (state, action) => {
            if (action.payload.isApproved) {
                state.properties.unshift(action.payload);
            }
        },
        updatePropertyRealTime: (state, action) => {
            const index = state.properties.findIndex(p => p._id === action.payload._id);
            if (index !== -1) {
                if (action.payload.isApproved === false) {
                    state.properties.splice(index, 1);
                } else {
                    state.properties[index] = action.payload;
                }
            } else if (action.payload.isApproved) {
                state.properties.unshift(action.payload);
            }
            if (state.current && state.current._id === action.payload._id) {
                state.current = action.payload;
            }
        },
        removePropertyRealTime: (state, action) => {
            state.properties = state.properties.filter(p => p._id !== action.payload);
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchProperties.pending, (state, action) => {
                state.listRequestId = action.meta.requestId;
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchProperties.fulfilled, (state, action) => {
                if(state.listRequestId!==action.meta.requestId)return;
                state.loading = false;
                state.properties = action.payload.properties;
                state.pagination = action.payload.pagination;
            })
            .addCase(fetchProperties.rejected, (state, action) => {
                if(state.listRequestId!==action.meta.requestId)return;
                state.loading = false;
                if(action.meta.aborted)return;
                state.properties = [];
                state.pagination = null;
                state.error = action.payload || 'Unable to load properties';
            })
            .addCase(fetchPropertyById.pending, (state, action) => {
                state.detailRequestId = action.meta.requestId;
                state.loading = true;
                state.error = null;
                state.current = null;
            })
            .addCase(fetchPropertyById.fulfilled, (state, action) => {
                if(state.detailRequestId!==action.meta.requestId)return;
                state.loading = false;
                state.current = action.payload.property;
            })
            .addCase(fetchPropertyById.rejected, (state, action) => {
                if(state.detailRequestId!==action.meta.requestId)return;
                state.loading = false;
                if(action.meta.aborted)return;
                state.current = null;
                state.error = action.payload || 'Unable to load property';
            })
            .addCase(fetchFeaturedProperties.fulfilled, (state, action) => {
                state.featured = action.payload.properties;
            });
    },
});

export const { setFilters, resetFilters, clearCurrent, addPropertyRealTime, updatePropertyRealTime, removePropertyRealTime } = propertySlice.actions;
export default propertySlice.reducer;
