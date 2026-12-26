import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useSelector } from "react-redux";
import { fetchOrders } from "../../services/orderServices";

const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(price);

const ViewOrder = () => {
    const user = useSelector((state) => state.auth.user);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        const loadOrders = async () => {
            try {
                const response = await fetchOrders();

                if (!Array.isArray(response.data)) {
                    throw new Error("The server returned an invalid orders response.");
                }

                if (active) setOrders(response.data);
            } catch (loadError) {
                if (active) {
                    setError(loadError.message || "Unable to load your orders.");
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        if (user) {
            loadOrders();
        }

        return () => {
            active = false;
        };
    }, [user]);

    if (loading) {
        return <p role="status">Loading your orders...</p>;
    }

    if (!user) {
        return (
            <section className="py-10 text-center">
                <p className="mb-5 text-lg text-slate-600">Sign in to view your orders.</p>
                <Link className="rounded-full bg-[#0b2648] px-5 py-2 text-sm text-white" to="/login">
                    Sign In
                </Link>
            </section>
        );
    }

    return (
        <section className="py-10">
            <h1 className="mb-6 text-2xl font-bold text-[#092f5d]">My Orders</h1>

            {error && <p className="mb-4 text-red-600" role="alert">{error}</p>}

            {!error && orders.length === 0 ? (
                <div className="rounded-xl border border-blue-100 bg-white px-4 py-14 text-center">
                    <div className="mb-4 text-5xl">🛒</div>
                    <h2 className="text-xl font-bold">Your order history is empty</h2>
                    <p className="mt-2 text-sm text-gray-500">Place an order to see it here.</p>
                    <Link
                        to="/products"
                        className="mt-5 inline-block rounded-lg bg-blue-600 px-6 py-3 text-white"
                    >
                        Continue Shopping
                    </Link>
                </div>
            ) : (
                <div className="space-y-5">
                    {orders.map((order) => (
                        <article
                            key={order._id}
                            className="rounded-xl border border-blue-100 bg-white p-5"
                        >
                            <div className="flex flex-wrap justify-between gap-3 border-b pb-4">
                                <div>
                                    <h2 className="font-bold">
                                        Order #{order._id.slice(-8)}
                                    </h2>
                                    <p className="mt-1 text-sm text-slate-500">
                                        {new Date(order.createdAt).toLocaleString("en-IN")}
                                    </p>
                                </div>
                                <div className="text-sm">
                                    <p>Delivery: <strong>{order.deliveryStatus}</strong></p>
                                    <p>Payment: <strong>{order.paymentMethod} — {order.paymentStatus}</strong></p>
                                </div>
                            </div>

                            <div className="space-y-3 py-4">
                                {order.items.map((item) => (
                                    <div
                                        key={item._id}
                                        className="flex justify-between gap-4 text-sm"
                                    >
                                        <span>
                                            {item.name} × {item.quantity}
                                            {item.selectedColor && ` — ${item.selectedColor}`}
                                            {item.selectedVariant && ` — ${item.selectedVariant}`}
                                        </span>
                                        <span className="font-medium">
                                            {formatPrice(item.price * item.quantity)}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <p className="border-t pt-4 text-right text-lg font-bold">
                                Total: {formatPrice(order.totalAmount)}
                            </p>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
};

export default ViewOrder;