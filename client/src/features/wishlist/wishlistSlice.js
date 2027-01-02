import { createSlice } from '@reduxjs/toolkit'

export const wishlistSlice = createSlice({
    name: 'wishlists',
    initialState: {
        value: [],
        products: [],
        loading: false,
        error: '',
    },
    reducers: {
        setWishlist: (state, action) => {
            const products = Array.isArray(action.payload) ? action.payload : []
            state.products = products
            state.value = products.map(product => String(product._id ?? product.id))
            state.error = ''
        },
        setWishlistLoading: (state, action) => {
            state.loading = action.payload
        },
        setWishlistError: (state, action) => {
            state.error = action.payload
        },
        clearWishlist: (state) => {
            state.value = []
            state.products = []
            state.loading = false
            state.error = ''
        },
    }
})

export const {
    setWishlist,
    setWishlistLoading,
    setWishlistError,
    clearWishlist,
} = wishlistSlice.actions

export default wishlistSlice.reducer
