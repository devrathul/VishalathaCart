const uploadImageToCloudinary = require("../utilities/imageUpload");
const Product = require("../models/Product");
const Category = require("../models/Category");

const parseSpecifications = (value) => {
    if (value === undefined || value === null || value === "") {
        return {};
    }

    let specifications = value;
    if (typeof value === "string") {
        try {
            specifications = JSON.parse(value);
        } catch {
            throw new Error("specifications must be a valid JSON object");
        }
    }

    if (typeof specifications !== "object" || Array.isArray(specifications)) {
        throw new Error("specifications must be a JSON object");
    }

    return specifications;
};

//Private Admin Only
const addProduct = async (req, res) => {
    try {

        if (!req.file) {
            return res.status(400).json({ message: "Image is required" });
        }

        const { name, year, brand, category, subcategory, sku, price, originalPrice, discount, rating, stock, status, isFeatured, isNewOrUsed, isBestSeller, colors, specifications, description
        } = req.body


        if (!name || !year || !brand || !category || !sku || !price || !stock) {
            return res.status(400).json({ message: "name, year, brand, category, sku, price, and stock are required" })
        }

        const parsedSpecifications = parseSpecifications(specifications);
        const parsedColors = req.body.colors ? JSON.parse(req.body.colors) : []
        const uploadedimageUrl = await uploadImageToCloudinary(req.file.path, `products/${brand.replace(/\s+/g, '_').toLowerCase()}`);

        const product = new Product({
            name,
            year,
            brand,
            category,
            subcategory,
            sku,
            price,
            originalPrice,
            discount,
            rating,
            stock,
            status,
            isFeatured,
            isNewOrUsed,
            isBestSeller,
            colors: parsedColors,
            specifications: parsedSpecifications,
            description,
            image: uploadedimageUrl
        });

        const savedProduct = await product.save();
        return res.status(201).json(savedProduct);
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
};

const updateProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        const { name, year, brand, category, subcategory, sku, price, originalPrice, discount, rating, stock, status, isFeatured, isNewOrUsed, isBestSeller, colors, specifications, description
        } = req.body

        const parsedSpecifications = parseSpecifications(specifications);
        const parsedColors = req.body.colors ? JSON.parse(req.body.colors) : []


        product.name = name;
        product.year = year;
        product.brand = brand;
        product.category = category;
        product.subcategory = subcategory;
        product.sku = sku;
        product.price = price;
        product.originalPrice = originalPrice;
        product.rating = rating;
        product.stock = stock;
        product.status = status;
        product.isFeatured = isFeatured;
        product.isNewOrUsed = isNewOrUsed;
        product.isBestSeller = isBestSeller;
        product.colors = parsedColors;
        product.specifications = parsedSpecifications;
        product.description = description

        if (req.file) {
            const uploadedimageUrl = await uploadImageToCloudinary(req.file.path, `products/${brand.replace(/\s+/g, '_').toLowerCase()}`);
            product.image = uploadedimageUrl;
        }

        const updatedProduct = await product.save();
        return res.status(200).json(updatedProduct);

    } catch (error) {
        const statusCode = ['CastError', 'ValidationError'].includes(error.name)
            ? 400
            : 500
        return res.status(statusCode).json({ message: error.message });
    }
};

const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }
        return res.status(200).json({ message: "Product deleted successfully" });
    } catch (error) {
        const statusCode = ['CastError', 'ValidationError'].includes(error.name)
            ? 400
            : 500

        return res.status(statusCode).json({ message: error.message })
    }
}

const addCategory = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "Image is required" });
        }

        const { categoryName, status, description } = req.body;

        if (!categoryName || !description) {
            return res.status(400).json({ message: "categoryName and description are required" });
        }

        const uploadedimageUrl = await uploadImageToCloudinary(req.file.path, "categories");

        const category = new Category({
            categoryName,
            status,
            description,
            image: uploadedimageUrl
        });

        const savedCategory = await Category.create(category);
        return res.status(201).json(savedCategory);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const updateCategory = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id)

        if (!category) {
            return res.status(404).json({ message: 'Category not found' })
        }

        const { categoryName, status, description } = req.body;

        if (categoryName !== undefined) {
            if (!categoryName.trim()) {
                return res.status(400).json({ message: 'Category name cannot be empty' })
            }
            category.categoryName = categoryName.trim()
        }

        if (description !== undefined) {
            if (!description.trim()) {
                return res.status(400).json({ message: 'Description cannot be empty' })
            }
            category.description = description.trim()
        }

        if (status !== undefined) {
            const normalizedStatus = status.toLowerCase()

            if (!['active', 'inactive'].includes(normalizedStatus)) {
                return res.status(400).json({ message: 'Status must be active or inactive' })
            }

            category.status = normalizedStatus
        }

        if (req.file) {
            category.image = await uploadImageToCloudinary(req.file.path, 'categories')
        }
        const updatedCategory = await category.save()
        return res.status(200).json(updatedCategory)

    } catch (error) {
        const statusCode = ['CastError', 'ValidationError'].includes(error.name)
            ? 400
            : 500

        return res.status(statusCode).json({ message: error.message })
    }
};

const deleteCategory = async (req, res) => {
    try {
        const category = await Category.findByIdAndDelete(req.params.id);
        if (!category) {
            return res.status(404).json({ message: "Category not found" });
        }
        return res.status(200).json({ message: "Category deleted successfully" });
    } catch (error) {
        const statusCode = ['CastError', 'ValidationError'].includes(error.name)
            ? 400
            : 500

        return res.status(statusCode).json({ message: error.message })
    }
};


// Public 

const getAllProducts = async (req, res) => {
    try {
        const products = await Product.find();
        return res.status(200).json(products);
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
};

const getProductById = async (req, res) => {
    try {
        const productID = req.params.id
        const product = await Product.findById(productID)
        if (!product) {
            return res.status(404).json({ message: "Product not found" })
        }

        return res.status(200).json(product)

    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
}

const getAllCategories = async (req, res) => {
    try {
        const categories = await Category.find();
        res.status(200).json(categories);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const getCategoryById = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) {
            return res.status(404).json({ message: "Category not found" });
        }
        return res.status(200).json(category);
    } catch (error) {
        return res.status(400).json({ message: error.message });
    }
};

module.exports = {
    addProduct,
    getAllProducts,
    updateProduct,
    deleteProduct,
    addCategory,
    getAllCategories,
    getCategoryById,
    updateCategory,
    deleteCategory,
    getProductById,
};