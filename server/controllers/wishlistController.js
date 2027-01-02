const mongoose = require("mongoose");
const Users = require("../models/Users");
const Product = require("../models/Product");

const wishlistProductFields = "name brand price originalPrice discount rating image stock colors";

const populatedWishlist = (userId) =>
    Users.findById(userId)
        .select("wishlist wishlistSelections")
        .populate("wishlist", wishlistProductFields)
        .populate("wishlistSelections.product", "_id");

const getWishlistProducts = (user) => {
    const selectedColors = new Map(
        user.wishlistSelections
            .filter((selection) => selection.product)
            .map((selection) => [
                selection.product._id.toString(),
                selection.selectedColor
            ])
    );

    return user.wishlist.filter(Boolean).map((product) => ({
        ...product.toObject(),
        selectedColor: selectedColors.get(product._id.toString()) || product.colors?.[0] || ""
    }));
};

const getWishlist = async (req, res) => {
    try {
        const user = await populatedWishlist(req.user.id);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.status(200).json({ wishlist: getWishlistProducts(user) });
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

        const requestedColor = req.body?.selectedColor;
        const hasRequestedColor = req.body &&
            Object.prototype.hasOwnProperty.call(req.body, "selectedColor");

        if (hasRequestedColor && requestedColor !== "" && requestedColor !== null &&
            (typeof requestedColor !== "string" || !product.colors.includes(requestedColor))) {
            return res.status(400).json({ message: "Selected color is not available for this product" });
        }

        const selectedColor = typeof requestedColor === "string" && requestedColor
            ? requestedColor
            : product.colors?.[0] || "";

        const user = await Users.findById(req.user.id).select("wishlist wishlistSelections");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (!user.wishlist.some((id) => id.toString() === product._id.toString())) {
            user.wishlist.push(product._id);
        }

        const existingSelection = user.wishlistSelections.find(
            (selection) => selection.product.toString() === product._id.toString()
        );

        if (existingSelection) {
            existingSelection.selectedColor = selectedColor;
        } else {
            user.wishlistSelections.push({
                product: product._id,
                selectedColor
            });
        }

        await user.save();

        const updatedUser = await populatedWishlist(req.user.id);
        if (!updatedUser) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.status(200).json({ wishlist: getWishlistProducts(updatedUser) });
    } catch (error) {
        console.error("Unable to add wishlist item:", error);
        const status = ["CastError", "ValidationError"].includes(error.name) ? 400 : 500;
        return res.status(status).json({ message: "Unable to add product to wishlist" });
    }
};

const removeFromWishlist = async (req, res) => {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
        return res.status(400).json({ message: "Invalid product ID" });
    }

    try {
        const user = await Users.findById(req.user.id).select("wishlist wishlistSelections");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        user.wishlist.pull(productId);
        user.wishlistSelections = user.wishlistSelections.filter(
            (selection) => selection.product.toString() !== productId
        );

        await user.save();

        const updatedUser = await populatedWishlist(req.user.id);
        if (!updatedUser) {
            return res.status(404).json({ message: "User not found" });
        }

        return res.status(200).json({ wishlist: getWishlistProducts(updatedUser) });
    } catch (error) {
        console.error("Unable to remove wishlist item:", error);
        const status = ["CastError", "ValidationError"].includes(error.name) ? 400 : 500;
        return res.status(status).json({ message: "Unable to remove product from wishlist" });
    }
};

module.exports = { getWishlist, addToWishlist, removeFromWishlist };
