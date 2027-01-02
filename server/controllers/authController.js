const Users = require('../models/Users')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

const register = async (req, res) => {

    try {
        const { firstname, lastname, email, phone, password, confirmpassword } = req.body

        if (!firstname || !lastname || !email || !phone || !password || !confirmpassword) {
            return res.status(400).json({ message: "All fields are required" })
        }

        if (password !== confirmpassword) {
            return res.status(400).json({ message: "Password doesn't match" })
        }

        const bcryptPassword = await bcrypt.hash(password, 10)

        const data = { firstname, lastname, email, phone, password: bcryptPassword }

        const response = await Users.create(data)

        return res.status(201).json({
            message: "User registered successfully",
            data: publicUser(response)
        })

    } catch (error) {
        console.log(error)
        return res.status(400).json({ error: error.message })
    }
}

const onIsUsers = async (req, res) => {
    try {
        const { identifier } = req.body
        const loginIdentifier = identifier.trim()
        const user = await Users.findOne({
            $or: [
                { email: loginIdentifier.toLowerCase() },
                { phone: loginIdentifier },
            ],
        })

        if (!user) {
            return res.status(404).json({ message: "User not found" })
        }

        return res.status(200).json({
            data: {
                id: user._id.toString(),
                email: user.email,
                phone: user.phone,
                photo: user.photo,
                role: user.role,
            },
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Unable to check user" })
    }
}

const login = async (req, res) => {
    const isProduction = process.env.NODE_ENV === "production";
    
    try {
        const { identifier, password } = req.body

        if (typeof identifier !== 'string' || !identifier.trim() || typeof password !== 'string' || !password) {
            return res.status(400).json({ message: "Email or phone and password are required" })
        }

        const loginIdentifier = identifier.trim()
        const user = await Users.findOne({
            $or: [
                { email: loginIdentifier.toLowerCase() },
                { phone: loginIdentifier },
            ],
        })

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ message: "Email/phone or password is incorrect" })
        }

        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' })

        res.cookie("token", token, {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        return res.status(200).json({
            data: {
                id: user._id.toString(),
                firstname: user.firstname,
                lastname: user.lastname,
                photo: user.photo,
                role: user.role,
            },
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({ message: "Unable to log in" })
    }
}

const logout = (req, res) => {
    const isProduction = process.env.NODE_ENV === "production";
    res.clearCookie("token", {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
    });

    return res.status(200).json({ message: "Logged out successfully" });
}

const getCurrentUser = (req, res) => {
    return res.status(200).json({
        data: req.user,
    });
};

const publicUser = (user) => ({
    email: user.email,
    phone: user.phone,
});

module.exports = {
    register,
    onIsUsers,
    login,
    logout,
    getCurrentUser
}
