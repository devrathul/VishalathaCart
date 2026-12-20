import { createSlice } from '@reduxjs/toolkit'

const products = []

export const productsSlice = createSlice({
    name: 'productList',
    initialState: {
        value: products,
        selectedCategories: [],
        selectedPriceRange: null,
        selectedBrand: [],
        selectedRating: [],
        selectedColors: []
    },
    reducers: {
        addProduct: (state, action) => {
            state.value = [...state.value, action.payload]
        },
        setProducts: (state, action) => {
            state.value = action.payload
        },
        deleteProduct: (state, action) => {
            const productId = action.payload;
            state.value = state.value.filter(product => product.id !== productId);
        },
        updateProduct: (state, action) => {
            const updatedProduct = action.payload;
            const index = state.value.findIndex(product => product.id === updatedProduct.id);
            if (index !== -1) {
                state.value[index] = updatedProduct;
            }
        },
        toggleCategory: (state, action) => {
            const category = action.payload
            state.selectedCategories = state.selectedCategories.includes(category)
                ? state.selectedCategories.filter(selectedCategory => selectedCategory !== category)
                : [...state.selectedCategories, category]
        },
        togglePrice: (state, action) => {
            const { min, max } = action.payload
            const isSelected = state.selectedPriceRange?.min === min
                && state.selectedPriceRange?.max === max
            state.selectedPriceRange = isSelected ? null : { min, max }
        },
        toggleBrand: (state, action) => {
            const brand = action.payload
            state.selectedBrand = state.selectedBrand.includes(brand) ? state.selectedBrand.filter(brand => brand !== brand) : [...state.selectedBrand, brand]
        },
        toggleRating: (state, action) => {
            const rating = Number(action.payload)
            state.selectedRating = state.selectedRating.includes(rating)
                ? state.selectedRating.filter(selectedRating => selectedRating !== rating)
                : [...state.selectedRating, rating]
        },
        toggleColor: (state, action) => {
            const color = action.payload
            state.selectedColors = state.selectedColors.includes(color)
                ? state.selectedColors.filter(selectedColor => selectedColor !== color)
                : [...state.selectedColors, color]
        },
        clearFilters: (state) => {
            state.selectedCategories = []
            state.selectedPriceRange = null
            state.selectedBrand = []
            state.selectedRating = []
            state.selectedColors = []
        }
    }
})

export const { toggleCategory, togglePrice, toggleBrand, toggleRating, toggleColor,
    clearFilters, addProduct, setProducts, deleteProduct, updateProduct } = productsSlice.actions

export default productsSlice.reducer