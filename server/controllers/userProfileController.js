const Users = require("../models/Users")
const uploadImageToCloudinary = require("../utilities/imageUpload");

const getProfile = async (req, res) => {
    try {
        const user = await Users.findById(req.user.id).select(
            "firstname lastname email phone role gender dateOfBirth photo addresses"
        );

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const profile = {
            id: user._id.toString(),
            firstname: user.firstname,
            lastname: user.lastname,
            email: user.email,
            phone: user.phone,
            role: user.role,
            gender: user.gender,
            dateOfBirth: user.dateOfBirth
                ? user.dateOfBirth.toISOString().slice(0, 10)
                : "",
            photo: user.photo || "",
            addresses: user.addresses.map((address) => {
                const data = address.toObject();

                return {
                    ...data,
                    id: address._id.toString()
                };
            })
        };

        return res.status(200).json({ data: profile });

    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
}

const updateProfile = async (req, res) => {
    try {
        const {
            firstname,
            lastname,
            email,
            phone,
            gender,
            dateOfBirth,
            addresses: addressesInput
        } = req.body;

        let addresses;

        try {
            addresses = typeof addressesInput === "string"
                ? JSON.parse(addressesInput)
                : addressesInput;
        } catch {
            return res.status(400).json({
                message: "Invalid addresses data"
            });
        }

        if (typeof firstname !== "string" || !firstname.trim() ||
            typeof lastname !== "string" || !lastname.trim() ||
            typeof email !== "string" || !email.trim() ||
            typeof phone !== "string" || !phone.trim() ||
            !Array.isArray(addresses) || addresses.some((address) =>
                !address || typeof address !== "object" || Array.isArray(address)
            )
        ) {
            return res.status(400).json({
                message: "Invalid profile data"
            });
        }

        const user = await Users.findById(req.user.id);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        user.firstname = firstname.trim();
        user.lastname = lastname.trim();
        user.email = email.trim().toLowerCase();
        user.phone = phone.trim();
        user.gender = gender;
        user.dateOfBirth = dateOfBirth || undefined;

        const defaultIndex = addresses.findIndex((address) => address.isDefault);

        const selectedDefaultIndex = defaultIndex === -1 && addresses.length > 0 ? 0 : defaultIndex;

        user.addresses = addresses.map((address, index) => ({
            label: address.label,
            fullName: address.fullName,
            phone: address.phone,
            street: address.street,
            city: address.city,
            state: address.state,
            postalCode: address.postalCode,
            country: address.country,
            isDefault: index === selectedDefaultIndex
        }));

        if (req.file && (!["image/jpeg", "image/png", "image/webp"].includes(req.file.mimetype) || req.file.size > 5 * 1024 * 1024)
        ) {
            return res.status(400).json({
                message: "Profile photo must be JPEG, PNG, or WebP and no larger than 5 MB"
            });
        }

        if (req.file) {
            user.photo = await uploadImageToCloudinary(
                req.file.path,
                `userprofile/${user._id}`
            );
        }

        await user.save();

        return res.status(200).json({
            data: {
                id: user._id.toString(),
                firstname: user.firstname,
                lastname: user.lastname,
                email: user.email,
                phone: user.phone,
                role: user.role,
                gender: user.gender,
                dateOfBirth: user.dateOfBirth
                    ? user.dateOfBirth.toISOString().slice(0, 10)
                    : "",
                photo: user.photo || "",
                addresses: user.addresses.map((address) => ({
                    ...address.toObject(),
                    id: address._id.toString()
                }))
            }
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "That email or phone number is already in use"
            });
        }

        const status = ["ValidationError", "CastError"].includes(error.name)
            ? 400
            : 500;

        return res.status(status).json({ message: error.message });
    }
};

module.exports = { getProfile, updateProfile };