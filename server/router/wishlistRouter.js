const router = require("express").Router();
const authUser = require("../middlewares/authUser");
const wishlistController = require("../controllers/wishlistController");

router.get("/wishlist", authUser, wishlistController.getWishlist);
router.post("/wishlist/:productId", authUser, wishlistController.addToWishlist);
router.delete("/wishlist/:productId", authUser, wishlistController.removeFromWishlist);

module.exports = router;