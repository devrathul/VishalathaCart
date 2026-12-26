const Users = require("../models/Users");
const Product = require("../models/Product");
const Order = require("../models/order");
const Category = require("../models/Category");

const getDashboardCounts = async (req, res) => {
    try {
        const [customers, products, orders, categories] = await Promise.all([
            Users.countDocuments({ role: "user" }),
            Product.countDocuments(),
            Order.countDocuments(),
            Category.countDocuments(),
        ]);

        return res.status(200).json({
            data: { customers, products, orders, categories },
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

module.exports = { getDashboardCounts };