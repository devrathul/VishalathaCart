const mongoose = require("mongoose");
const Users = require("../models/Users");
const Product = require("../models/Product");

const populatedWishlist = (userId) =>
    Users.findById(userId)
        .select("wishlist")
        .populate("wishlist", "name brand price originalPrice discount rating image stock");

const getWishlist = async (req, res) => {
    try {
        const user = await populatedWishlist(req.user.id);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.status(200).json({
            wishlist: user.wishlist.filter(Boolean),
        });
    } catch (error) {
        console.error("Unable to load wishlist:", error);
        return res.status(500).json({ message: "Unable to load wishlist" });
    }
};

const addToWishlist = async (req, res) => {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
        return res.status(400).json({ message: "Invalid product ID" });
    }

    try {
        const product = await Product.findOne({ _id: productId, status: "active" });

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        const user = await Users.findByIdAndUpdate(
            req.user.id,
            { $addToSet: { wishlist: product._id } },
            { new: true }
        )
            .select("wishlist")
            .populate("wishlist", "name brand price originalPrice discount rating image stock");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.status(200).json({ wishlist: user.wishlist.filter(Boolean) });
    } catch (error) {
        console.error("Unable to add wishlist item:", error);
        return res.status(500).json({ message: "Unable to add product to wishlist" });
    }
};

const removeFromWishlist = async (req, res) => {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
        return res.status(400).json({ message: "Invalid product ID" });
    }

    try {
        const user = await Users.findByIdAndUpdate(
            req.user.id,
            { $pull: { wishlist: productId } },
            { new: true }
        )
            .select("wishlist")
            .populate("wishlist", "name brand price originalPrice discount rating image stock");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.status(200).json({ wishlist: user.wishlist.filter(Boolean) });
    } catch (error) {
        console.error("Unable to remove wishlist item:", error);
        return res.status(500).json({ message: "Unable to remove product from wishlist" });
    }
};

module.exports = { getWishlist, addToWishlist, removeFromWishlist };