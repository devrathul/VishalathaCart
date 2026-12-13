const mongoose = require("mongoose");

const addressSchema = new mongoose.Schema(
    {
        street: { type: String, trim: true, maxlength: 160 },
        city: { type: String, trim: true, maxlength: 80 },
        state: { type: String, trim: true, maxlength: 80 },
        postalCode: { type: String, trim: true, maxlength: 20 },
        country: { type: String, trim: true, maxlength: 80 },
    }, { _id: false },
);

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
        password: {
            type: String,
            required: true,
        },
        address: {
            type: addressSchema,
            default: () => ({})
        },
    },{ timestamps: true },
);

module.exports = mongoose.model("users", userSchema);