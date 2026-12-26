const router = require('express').Router()
const upload = require("../middlewares/multer");
const authController = require('../controllers/authController')
const userProfileController = require("../controllers/userProfileController");
const authUser = require("../middlewares/authUser");

router.post('/auth/register', authController.register)
router.post('/auth/isuser', authController.onIsUsers)
router.post('/auth/login', authController.login)
router.post("/auth/logout", authController.logout);
router.get("/auth/me", authUser, authController.getCurrentUser);
router.get("/user/profile", authUser, userProfileController.getProfile);
router.put("/user/profile", authUser, upload.single("photo"), userProfileController.updateProfile)

module.exports = router