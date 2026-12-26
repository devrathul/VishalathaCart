const router = require('express').Router()
const upload = require("../middlewares/multer");
const authController = require('../controllers/authController')
const userProfileController = require("../controllers/userProfileController");
const adminCustomerController = require("../controllers/adminCustomerController");
const adminController = require("../controllers/adminController")
const authUser = require("../middlewares/authUser");
const authorizeRole = require("../middlewares/authorizeRole");


router.post('/auth/register', authController.register)
router.post('/auth/isuser', authController.onIsUsers)
router.post('/auth/login', authController.login)
router.post("/auth/logout", authController.logout);
router.get("/auth/me", authUser, authController.getCurrentUser);
router.get("/user/profile", authUser, userProfileController.getProfile);
router.put("/user/profile", authUser, upload.single("photo"), userProfileController.updateProfile)

router.get("/admin/customers", authUser, authorizeRole("admin"), adminCustomerController.getCustomers
);
router.patch(
    "/admin/customers/:customerId/status",
    authUser,
    authorizeRole("admin"),
    adminCustomerController.updateCustomerStatus
);
router.get(
    "/admin/dashboard/counts",
    authUser,
    authorizeRole("admin"),
    adminController.getDashboardCounts
);

module.exports = router