import { Link, useNavigate } from "react-router"
import { useDispatch, useSelector } from "react-redux"
import { FaHeart } from "react-icons/fa6"
import { GiShoppingCart } from "react-icons/gi";
import { setWishlist } from "../../features/wishlist/wishlistSlice"
import { addCartItem } from "../../services/cartServices";
import { setCart } from "../../features/cart/cartSlice"
import { useState } from 'react'
import Rating from "../common/Rating"
import { addWishlistProduct, removeWishlistProduct } from "../../services/userServices"

const ProductCard = ({ products, showRemoveAction = false }) => {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const [isAdding, setIsAdding] = useState(false);
    const [cartActionError, setCartActionError] = useState("");
    const [wishlistActionError, setWishlistActionError] = useState("");
    const [isUpdatingWishlist, setIsUpdatingWishlist] = useState(false);
    console.log(isAdding)
    console.log(cartActionError)

    const wishlistIds = useSelector(state => state.wishlists.value)
    const user = useSelector(state => state.auth.user)

    const productId = String(products._id ?? products.id)
    const isWishlisted = wishlistIds.includes(productId)

    const isLoggedIn = Boolean(user);

    const handleWishlistClick = async () => {
        if (!isLoggedIn) {
            navigate('/login')
            return
        }

        setWishlistActionError("");
        setIsUpdatingWishlist(true);

        try {
            const response = isWishlisted
                ? await removeWishlistProduct(productId)
                : await addWishlistProduct(productId, products.selectedColor || products.colors?.[0] || "");
            dispatch(setWishlist(response.wishlist));
        } catch (error) {
            setWishlistActionError(error.message || "Unable to update your wishlist.");
        } finally {
            setIsUpdatingWishlist(false);
        }
    }

    const handleRemoveFromWishlist = async () => {
        setWishlistActionError("");
        setIsUpdatingWishlist(true);

        try {
            const response = await removeWishlistProduct(productId);
            dispatch(setWishlist(response.wishlist));
        } catch (error) {
            setWishlistActionError(error.message || "Unable to remove this product from your wishlist.");
        } finally {
            setIsUpdatingWishlist(false);
        }
    }


    const handleAddToCart = async (productId) => {
        if (!isLoggedIn) {
            navigate('/login')
            return
        }

        setCartActionError("");
        setIsAdding(true);

        try {
            const cart = await addCartItem({
                product: productId,
                quantity: 1,
                selectedColor: products.selectedColor || products.colors?.[0] || "",
            });

            dispatch(setCart(cart.items ?? []))
        } catch (error) {
            setCartActionError(error.message || "Unable to add this product to your cart");
        } finally {
            setIsAdding(false);
        }
    }

    return (
        <div className="w-full rounded-md border border-blue-100 bg-white p-3 shadow-sm">
            <div className="relative flex flex-col items-center justify-center gap-3">
                <div className="flex h-75 w-full flex-col items-center justify-center rounded-xl bg-gradient-to-b from-white to-slate-50">
                    <div className="flex w-full justify-between px-2">
                        <span className="rounded-full bg-gradient-to-r from-red-500 to-pink-500 px-4 py-1.5 text-sm font-bold text-white">
                            {products.discount}% OFF
                        </span>
                        <button
                            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                            aria-pressed={isWishlisted}
                            className={`flex h-9 w-9 items-center justify-center rounded-full bg-white text-xl shadow-sm disabled:cursor-wait disabled:opacity-60 cursor-pointer ${isWishlisted ? 'text-rose-500' : 'text-[#092b62]'}`}
                            disabled={isUpdatingWishlist}
                            onClick={handleWishlistClick}
                            type="button"
                        >
                            <FaHeart />
                        </button>
                    </div>
                    <Link
                        to={`/product/${products._id}`}
                        state={products.selectedColor ? { selectedColor: products.selectedColor } : null}
                        className="flex flex-col items-center gap-3"
                    >
                        <img
                            src={products.image}
                            alt={products.name}
                            className="h-45 w-45 object-contain"
                        />
                        <h3 className="text-lg font-bold text-[#092b62]">
                            {products.name}
                        </h3>
                    </Link>
                </div>
            </div>
            <div className="px-2 py-3">
                <div className="flex items-center gap-2">
                    <Rating rating={products.rating} />
                    <span className="text-sm text-slate-500">
                        ({products.rating})
                    </span>
                </div>
                <div className="mt-3 flex items-center gap-3">
                    <span className="text-[21px] font-bold text-blue-600">
                        ₹{products.price}
                    </span>
                    <span className="text-base text-slate-400 line-through">
                        ₹{products.originalPrice}
                    </span>
                </div>
                <button
                    className="mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-full cursor-pointer bg-gradient-to-r from-blue-600 to-blue-500 text-base font-semibold text-white transition hover:from-blue-700 hover:to-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={products.stock <= 0}
                    onClick={() => handleAddToCart(products._id)}
                    type="button"
                >
                    <span className="text-xl"><GiShoppingCart /></span>
                    Add to Cart
                </button>
                {showRemoveAction && (
                    <button
                        className="mt-2 w-full rounded-md border border-rose-200 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:cursor-wait disabled:opacity-60 cursor-pointer"
                        disabled={isUpdatingWishlist}
                        onClick={handleRemoveFromWishlist}
                        type="button"
                    >
                        {isUpdatingWishlist ? "Updating..." : "Remove from wishlist"}
                    </button>
                )}
                {wishlistActionError && (
                    <p role="alert" className="mt-2 text-sm text-red-600">
                        {wishlistActionError}
                    </p>
                )}
            </div>
        </div>
    )
}

export default ProductCard