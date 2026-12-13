const router = require('express').Router()
const authController = require('../controllers/authController')

router.post('/auth/register', authController.register)
router.post('/auth/isuser', authController.onIsUsers)
router.post('/auth/login', authController.login)

module.exports = router