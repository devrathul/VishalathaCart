const router = require('express').Router()
const authController = require('../controllers/authController')
const authUser = require("../middlewares/authUser");

router.post('/auth/register', authController.register)
router.post('/auth/isuser', authController.onIsUsers)
router.post('/auth/login', authController.login)
router.post("/auth/logout", authController.logout);
router.get("/auth/me", authUser, authController.getCurrentUser);

module.exports = router