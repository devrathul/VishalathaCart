const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    brand: {
        type: String,
        required: true,
        trim: true
    },
    year: {
        type: String,
        required: true,
        trim: true
    },
    category: {
        type: String,
        required: true,
        trim: true
    },
    subcategory: {
        type: String,
        trim: true,
        default: ""
    },
    sku: {
        type: String,
        required: true,
        trim: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    originalPrice: {
        type: Number,
        min: 0
    },
    discount: {
        type: Number,
        min: 0,
        max: 100,
        default: 0
    },
    rating: {
        type: Number,
        min: 0,
        max: 5,
        default: 4.5
    },
    stock: {
        type: Number,
        required: true,
        min: 0
    },
    image: {
        type: String,
        default: "default-product.png"
    },
    status: {
        type: String,
        enum: ["active", "inactive", "pending"],
        default: "active"
    },
    isFeatured: {
        type: Boolean,
        default: false
    },
    isNewOrUsed: {
        type: Boolean,
        default: false
    },
    isBestSeller: {
        type: Boolean,
        default: false
    },
    colors: {
        type: [String],
        default: []
    },
    description: {
        type: String,
        trim: true,
        default: ""
    },
    specifications: {
        type: Map,
        of: mongoose.Schema.Types.Mixed,
        default: () => new Map()
    }
});

module.exports = mongoose.model("Product", productSchema);
