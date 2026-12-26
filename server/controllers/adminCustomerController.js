const Users = require("../models/Users");
const mongoose = require("mongoose");

const getCustomers = async (req, res) => {
    try {
        const customers = await Users.find({ role: "user" })
            .select("firstname lastname email phone status createdAt")
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            data: customers.map((customer) => ({
                id: customer._id.toString(),
                firstname: customer.firstname,
                lastname: customer.lastname,
                email: customer.email,
                phone: customer.phone,
                status: customer.status,
                createdAt: customer.createdAt
            }))
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

const updateCustomerStatus = async (req, res) => {
    const { status } = req.body;
    const { customerId } = req.params;

    if (!["active", "inactive"].includes(status)) {
        return res.status(400).json({ message: "Status must be active or inactive" });
    }

    if (!mongoose.isValidObjectId(customerId)) {
        return res.status(400).json({ message: "Invalid customer ID" });
    }

    try {
        const customer = await Users.findOneAndUpdate(
            { _id: customerId, role: "user" },
            { $set: { status } },
            { new: true, runValidators: true }
        ).select("firstname lastname email phone status createdAt");

        if (!customer) {
            return res.status(404).json({ message: "Customer not found" });
        }

        return res.status(200).json({
            data: {
                id: customer._id.toString(),
                firstname: customer.firstname,
                lastname: customer.lastname,
                email: customer.email,
                phone: customer.phone,
                status: customer.status,
                createdAt: customer.createdAt
            }
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

module.exports = { getCustomers, updateCustomerStatus };