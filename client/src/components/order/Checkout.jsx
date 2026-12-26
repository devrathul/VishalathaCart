import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useDispatch } from "react-redux";
import { fetchCart } from "../../services/cartServices";
import { getUserProfile } from "../../services/userServices";
import { createRazorpayOrder, placeOrder, verifyRazorpayPayment } from "../../services/orderServices";
import { setCart } from "../../features/cart/cartSlice";
import { loadRazorpay } from "../../utils/loadRazorpay";

const EMPTY_ITEMS = [];

const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(price);

const Checkout = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const checkoutState = location.state;
    const source = checkoutState?.source === "buyNow" ? "buyNow" : "cart";
    const buyNowItems = checkoutState?.items ?? EMPTY_ITEMS;

    const [items, setItems] = useState([]);
    const [addresses, setAddresses] = useState([]);
    const [addressId, setAddressId] = useState("");
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("COD");

    useEffect(() => {
        let active = true;

        const loadCheckout = async () => {
            try {
                const [profileResponse, cartResponse] = await Promise.all([
                    getUserProfile(),
                    source === "cart" ? fetchCart() : Promise.resolve(null)
                ]);

                if (!active) return;

                const savedAddresses = profileResponse.data.addresses ?? [];
                setAddresses(savedAddresses);
                setAddressId(
                    savedAddresses.find((address) => address.isDefault)?.id ??
                    savedAddresses[0]?.id ??
                    ""
                );

                setItems(
                    source === "buyNow"
                        ? buyNowItems
                        : cartResponse?.items ?? []
                );
            } catch (loadError) {
                if (active) {
                    setError(loadError.message || "Unable to load checkout");
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        loadCheckout();

        return () => {
            active = false;
        };
    }, [source, checkoutState]);

    const total = items.reduce((sum, item) => {
        const product = item.product ?? item;
        return sum + Number(product.price || 0) * Number(item.quantity || 1);
    }, 0);

    const handlePlaceOrder = async () => {
        setError("");

        if (!items.length) {
            setError("There are no items to order.");
            return;
        }

        if (!addressId) {
            setError("Select a saved shipping address.");
            return;
        }

        setSubmitting(true);

        const orderData = { source, addressId };

        if (source === "buyNow") {
            orderData.items = items.map((item) => ({
                productId: item.productId ?? item.product?._id,
                quantity: item.quantity,
                selectedColor: item.selectedColor,
                selectedVariant: item.selectedVariant
            }));
        }

        try {
            if (paymentMethod === "COD") {
                await placeOrder({ ...orderData, paymentMethod: "COD" });

                if (source === "cart") {
                    dispatch(setCart([]));
                }

                navigate("/vieworders", { replace: true });
                return;
            }

            const sdkLoaded = await loadRazorpay();

            if (!sdkLoaded) {
                throw new Error("Unable to load Razorpay Checkout. Check your internet connection and try again.");
            }

            const response = await createRazorpayOrder(orderData);
            const paymentOrder = response.data;

            const checkout = new window.Razorpay({
                key: paymentOrder.keyId,
                amount: paymentOrder.amount,
                currency: paymentOrder.currency,
                name: "Vishalatha Cart",
                description: "Order payment",
                order_id: paymentOrder.razorpayOrderId,
                handler: async (paymentResponse) => {
                    try {
                        await verifyRazorpayPayment({
                            orderId: paymentOrder.orderId,
                            razorpay_order_id: paymentResponse.razorpay_order_id,
                            razorpay_payment_id: paymentResponse.razorpay_payment_id,
                            razorpay_signature: paymentResponse.razorpay_signature
                        });

                        if (source === "cart") {
                            dispatch(setCart([]));
                        }

                        navigate("/vieworders", { replace: true });
                    } catch (verificationError) {
                        setError(
                            verificationError.message ||
                            "Payment verification failed. Contact support before trying to pay again."
                        );
                        setSubmitting(false);
                    }
                },
                modal: {
                    ondismiss: () => setSubmitting(false)
                }
            });

            checkout.on("payment.failed", (event) => {
                setError(event.error?.description || "Payment failed. Please try again.");
                setSubmitting(false);
            });

            checkout.open();
        } catch (orderError) {
            setError(orderError.message || "Unable to start checkout.");
            setSubmitting(false);
        }
    };

    if (loading) {
        return <p role="status">Loading checkout...</p>;
    }

    return (
        <section className="mx-auto max-w-3xl py-10">
            <h1 className="mb-6 text-2xl font-bold text-[#092f5d]">Checkout</h1>

            {error && <p className="mb-4 text-red-600" role="alert">{error}</p>}

            {!items.length ? (
                <div className="rounded-xl border bg-white p-6 text-center">
                    <p>Your checkout has no items.</p>
                    <Link className="mt-4 inline-block text-blue-700" to="/products">
                        Continue shopping
                    </Link>
                </div>
            ) : (
                <div className="space-y-6 rounded-xl border border-blue-100 bg-white p-6">
                    <div>
                        <h2 className="mb-3 text-lg font-semibold">Delivery address</h2>

                        {addresses.length === 0 ? (
                            <p>
                                Add a shipping address in{" "}
                                <Link className="text-blue-700 underline" to="/manage-profile">
                                    Manage Profile
                                </Link>{" "}
                                before checkout.
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {addresses.map((address) => {
                                    const id = address.id ?? address._id;

                                    return (
                                        <label
                                            key={id}
                                            className="flex cursor-pointer gap-3 rounded-lg border p-4"
                                        >
                                            <input
                                                type="radio"
                                                name="shippingAddress"
                                                value={id}
                                                checked={addressId === id}
                                                onChange={() => setAddressId(id)}
                                            />
                                            <span>
                                                <strong>
                                                    {address.label} — {address.fullName}
                                                </strong>
                                                <br />
                                                {address.street}, {address.city}, {address.state},{" "}
                                                {address.postalCode}, {address.country}
                                                <br />
                                                {address.phone}
                                            </span>
                                        </label>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    <div>
                        <h2 className="mb-3 text-lg font-semibold">Order summary</h2>
                        <ul className="space-y-2">
                            {items.map((item, index) => {
                                const product = item.product ?? item;

                                return (
                                    <li
                                        key={`${item.productId ?? product._id}-${index}`}
                                        className="flex justify-between gap-4"
                                    >
                                        <span>
                                            {product.name} × {item.quantity ?? 1}
                                        </span>
                                        <span>
                                            {formatPrice(
                                                Number(product.price || 0) *
                                                Number(item.quantity || 1)
                                            )}
                                        </span>
                                    </li>
                                );
                            })}
                        </ul>
                        <p className="mt-4 border-t pt-4 text-right font-bold">
                            Total: {formatPrice(total)}
                        </p>
                    </div>

                    <fieldset>
                        <legend className="mb-3 font-semibold">Payment method</legend>

                        <label className="mr-6 inline-flex items-center gap-2">
                            <input
                                type="radio"
                                name="paymentMethod"
                                value="COD"
                                checked={paymentMethod === "COD"}
                                onChange={() => setPaymentMethod("COD")}
                            />
                            Cash on Delivery
                        </label>

                        <label className="inline-flex items-center gap-2">
                            <input
                                type="radio"
                                name="paymentMethod"
                                value="RAZORPAY"
                                checked={paymentMethod === "RAZORPAY"}
                                onChange={() => setPaymentMethod("RAZORPAY")}
                            />
                            Pay online (Razorpay test mode)
                        </label>
                    </fieldset>

                    <button
                        type="button"
                        onClick={handlePlaceOrder}
                        disabled={submitting || addresses.length === 0}
                        className="w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-400"
                    >
                        {submitting ? "Placing order..." : "Place Order"}
                    </button>
                </div>
            )}
        </section>
    );
};

export default Checkout;