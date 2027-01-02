const Cart = require('../models/cart');
const Product = require('../models/Product');

const getCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({
            user: req.user.id
        }).populate("items.product")

        return res.status(200).json(
            cart || { user: req.user.id, items: [] }
        )
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

const addToCart = async (req, res) => {
    try {
        const { product, quantity = 1, selectedColor } = req.body;

        if (!product) {
            return res.status(400).json({ message: "Product is required" });
        }

        const parsedQuantity = Number(quantity);

        if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1) {
            return res.status(400).json({
                message: "Quantity must be a positive integer"
            });
        }

        const productExists = await Product.findById(product);

        if (!productExists) {
            return res.status(404).json({ message: "Product not found" });
        }

        if (selectedColor !== undefined && selectedColor !== null && selectedColor !== "" &&
            (typeof selectedColor !== "string" || !productExists.colors.includes(selectedColor))) {
            return res.status(400).json({
                message: "Selected color is not available for this product"
            });
        }

        const resolvedColor = typeof selectedColor === "string" && selectedColor
            ? selectedColor
            : productExists.colors?.[0] || "";

        if (productExists.stock < parsedQuantity) {
            return res.status(400).json({
                message: "Requested quantity is not available"
            });
        }

        let cart = await Cart.findOne({ user: req.user.id });

        if (!cart) {
            cart = new Cart({ user: req.user.id, items: [] });
        }

        const existingItem = cart.items.find((item) =>
            item.product.toString() === product &&
            item.selectedColor === resolvedColor
        );

        if (existingItem) {
            const newQuantity = existingItem.quantity + parsedQuantity;

            if (productExists.stock < newQuantity) {
                return res.status(400).json({
                    message: "Requested quantity is not available"
                });
            }

            existingItem.quantity = newQuantity;
        } else {
            cart.items.push({
                product,
                quantity: parsedQuantity,
                selectedColor: resolvedColor
            });
        }

        await cart.save();
        await cart.populate("items.product");

        return res.status(existingItem ? 200 : 201).json(cart);

    } catch (error) {
        const status = ["CastError", "ValidationError"].includes(error.name)
            ? 400
            : 500;

        return res.status(status).json({ message: error.message });
    }
}

const updatedCartItem = async (req, res) => {
    try {
        const parsedQuantity = Number(req.body.quantity);

        if (!Number.isInteger(parsedQuantity) || parsedQuantity < 1) {
            return res.status(400).json({
                message: "Quantity must be a positive integer"
            });
        }

        const cart = await Cart.findOne({ user: req.user.id });

        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }

        const cartItem = cart.items.id(req.params.itemId);

        if (!cartItem) {
            return res.status(404).json({ message: "Cart item not found" });
        }

        const product = await Product.findById(cartItem.product);

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        if (product.stock < parsedQuantity) {
            return res.status(400).json({
                message: "Requested quantity is not available"
            });
        }

        cartItem.quantity = parsedQuantity;

        await cart.save();
        await cart.populate("items.product");

        return res.status(200).json(cart);


    } catch (error) {
        const status = ["CastError", "ValidationError"].includes(error.name)
            ? 400
            : 500;

        return res.status(status).json({ message: error.message });
    }
}

const removeCartItem = async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user.id });

        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }

        const cartItem = cart.items.id(req.params.itemId);

        cartItem.deleteOne();
        await cart.save();
        await cart.populate("items.product");

        return res.status(200).json(cart);

        if (!cartItem) {
            return res.status(404).json({ message: "Cart item not found" });
        }

    } catch (error) {
        const status = ["CastError", "ValidationError"].includes(error.name)
            ? 400
            : 500;

        return res.status(status).json({ message: error.message });
    }
}

const clearCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user.id });

        if (!cart) {
            return res.status(200).json({
                user: req.user.id,
                items: []
            });
        }

        cart.items = [];
        await cart.save();

        return res.status(200).json(cart);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

module.exports = { getCart, addToCart, updatedCartItem, removeCartItem, clearCart };