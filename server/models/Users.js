const mongoose = require("mongoose");


const savedAddressSchema = new mongoose.Schema({
    label: {
        type: String,
        enum: ["Home", "Work", "Other"],
        default: "Home"
    },
    fullName: {
        type: String,
        required: true,
        trim: true
    },
    phone: {
        type: String,
        required: true,
        trim: true
    },
    street: {
        type: String,
        required: true,
        trim: true,
        maxlength: 160
    },
    city: {
        type: String,
        required: true,
        trim: true,
        maxlength: 80
    },
    state: {
        type: String,
        required: true,
        trim: true,
        maxlength: 80
    },
    postalCode: {
        type: String,
        required: true,
        trim: true,
        maxlength: 20
    },
    country: {
        type: String,
        required: true,
        trim: true,
        maxlength: 80
    },
    isDefault: {
        type: Boolean,
        default: false
    }
});

const wishlistSelectionSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true
    },
    selectedColor: {
        type: String,
        default: ""
    }
}, { _id: false });

const userSchema = new mongoose.Schema(
    {
        firstname: {
            type: String,
            required: true,
        },
        lastname: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
        },
        phone: {
            type: String,
            required: true,
            unique: true,
            default: ""
        },
        role: {
            type: String,
            enum: ["user", "admin"],
            default: "user"
        },
        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active"
        },
        password: {
            type: String,
            required: true,
        },
        gender: {
            type: String,
            enum: ["male", "female", "other"],
            default: "male"
        },
        dateOfBirth: {
            type: Date
        },
        photo: {
            type: String,
            default: ""
        },
        addresses: {
            type: [savedAddressSchema],
            default: []
        },
        wishlist: {
            type: [{
                type: mongoose.Schema.Types.ObjectId,
                ref: "Product"
            }],
            default: []
        },
        wishlistSelections: {
            type: [wishlistSelectionSchema],
            default: []
        },
    }, { timestamps: true },
);

module.exports = mongoose.model("users", userSchema);