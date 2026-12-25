const mongoose = require('mongoose')

const cartItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 1,
        default: 1
    },
    selectedColor: {
        type: String,
        default: ''
    },
    selectedVariant: {
        type: String,
        default: ''
    },
}, {
    timestamps: {
        createdAt: "addedAt",
        updatedAt: false
    }
})

const cartSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true        // one cart per user
    },
    items: [cartItemSchema]
}, { timestamps: true })

module.exports = mongoose.model('Cart', cartSchema)