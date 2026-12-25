const router = require("express").Router();
const authUser = require("../middlewares/authUser");
const cartController = require("../controllers/cartController")

router.get("/cart", authUser, cartController.getCart)
router.post("/cart", authUser, cartController.addToCart)
router.put(`/cart/items/:id`, authUser, cartController.updatedCartItem)
router.delete(`/cart/items/:id`, authUser, cartController.removeCartItem)

module.exports = router