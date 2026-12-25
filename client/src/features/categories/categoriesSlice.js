import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { getCategories } from '../../services/commonServices'
import { updateCategory, deleteCategory } from '../../services/adminServices'


export const fetchCategories = createAsyncThunk('categories/fetchCategories', async () => {
    try {
        const response = await getCategories()
        return response
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
})

export const updateCategoryById = createAsyncThunk('categories/updateCategoryById', async ({ categoryId, formData }) => {
    try {
        const response = await updateCategory(categoryId, formData)
        return response
    } catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
})

export const deleteCategoryById = createAsyncThunk('categories/deleteCategoryById', async (categoryId) => {
    try {
        const response = await deleteCategory(categoryId)
        return response
    }
    catch (error) {
        throw error.response?.data ?? { message: error.message };
    }
})

export const categoriesSlice = createSlice({
    name: 'categories',
    initialState: {
        value: [],
        loading: false,
        error: null
    },
    reducers: {
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchCategories.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(fetchCategories.fulfilled, (state, action) => {
                state.loading = false
                state.value = action.payload
            })
            .addCase(fetchCategories.rejected, (state, action) => {
                state.loading = false
                state.error = action.error.message
            })
            .addCase(deleteCategoryById.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(deleteCategoryById.fulfilled, (state, action) => {
                state.loading = false
                state.value = state.value.filter(category => category._id !== action.payload)
            })
            .addCase(deleteCategoryById.rejected, (state, action) => {
                state.loading = false
                state.error = action.error.message
            })
            .addCase(updateCategoryById.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(updateCategoryById.fulfilled, (state, action) => {
                state.loading = false
                const updatedCategory = action.payload
                const index = state.value.findIndex(category => category._id === updatedCategory._id)
                if (index !== -1) {
                    state.value[index] = updatedCategory;
                }
            })
            .addCase(updateCategoryById.rejected, (state, action) => {
                state.loading = false
                state.error = action.error.message
            })
    }
})

export default categoriesSlice.reducer