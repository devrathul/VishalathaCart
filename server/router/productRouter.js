const router = require("express").Router();
const upload = require("../middlewares/multer");
const productController = require("../controllers/productController");



router.post("/product/addproducts", upload.single("image"), productController.addProduct);
router.get("/product/getproducts", productController.getAllProducts);
router.put('/product/updateProduct/:id', upload.single("image"), productController.updateProduct);
router.delete('/product/deleteProduct/:id', productController.deleteProduct)

// Category routes
router.post("/product/addcategory", upload.single("image"), productController.addCategory);
router.get("/product/getcategories", productController.getAllCategories);
router.get("/product/getcategory/:id", productController.getCategoryById);
router.put("/product/updatecategory/:id", upload.single("image"), productController.updateCategory);
router.delete("/product/deletecategory/:id", productController.deleteCategory);

module.exports = router;