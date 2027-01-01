const router = require("express").Router();
const upload = require("../middlewares/multer");
const productController = require("../controllers/productController");
const aiSearchController = require("../controllers/aiSearchController");
const authUser = require("../middlewares/authUser");
const authorizeRole = require("../middlewares/authorizeRole");

//Public routes
router.post("/product/aisearch", aiSearchController.searchProductsWithAI);

router.get("/product/getproducts", productController.getAllProducts);
router.get("/product/getproducts/:id", productController.getProductById);
router.get("/product/getcategories", productController.getAllCategories);
router.get("/product/getcategory/:id", productController.getCategoryById);

//Private routes

router.post("/product/addproducts", authUser, authorizeRole("admin"), upload.single("image"), productController.addProduct);
router.put('/product/updateProduct/:id', authUser, authorizeRole("admin"), upload.single("image"), productController.updateProduct);
router.delete('/product/deleteProduct/:id', authUser, authorizeRole("admin"), productController.deleteProduct)

router.post("/product/addcategory", authUser, authorizeRole("admin"), upload.single("image"), productController.addCategory);
router.put("/product/updatecategory/:id", authUser, authorizeRole("admin"), upload.single("image"), productController.updateCategory);
router.delete("/product/deletecategory/:id", authUser, authorizeRole("admin"), productController.deleteCategory);

module.exports = router;