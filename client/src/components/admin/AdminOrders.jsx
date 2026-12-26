import { useEffect, useState } from 'react'
import { getAdminOrders, updateAdminOrderDeliveryStatus } from "../../services/adminServices";


const deliveryStatuses = ["Processing", "Shipped", "Delivered", "Cancelled"];
const paymentStatuses = ["Paid", "Pending", "Failed", "Refunded"];
const editableDeliveryStatuses = ["Processing", "Shipped", "Delivered"];

const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(amount);

const formatOrderDate = (date) => {
    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime())
        ? "—"
        : parsedDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
};

const AdminOrders = () => {
    const [orders, setOrders] = useState([]);
    const [searchTerm, setSearchTerm] = useState('')
    const [paymentStatusFilter, setPaymentStatusFilter] = useState('')
    const [deliveryStatusFilter, setDeliveryStatusFilter] = useState('')
    const [updatingOrderId, setUpdatingOrderId] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        const loadOrders = async () => {
            try {
                const response = await getAdminOrders();

                if (!Array.isArray(response.data)) {
                    throw new Error("The server returned an invalid orders response.");
                }

                if (active) setOrders(response.data);
            } catch (loadError) {
                if (active) {
                    setError(loadError.message || "Unable to load orders.");
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        loadOrders();

        return () => {
            active = false;
        };
    }, []);

    const searchValue = searchTerm.trim().toLowerCase();


    const filteredOrders = orders.filter((order) => {
        const customerName = order.customer
            ? `${order.customer.firstname} ${order.customer.lastname}`
            : "";

        const matchesSearch = [
            order.id,
            order.customerId,
            customerName,
            order.customer?.email
        ].some((value) =>
            String(value ?? "").toLowerCase().includes(searchValue)
        );

        const matchesPaymentStatus =
            !paymentStatusFilter || order.paymentStatus === paymentStatusFilter;

        const matchesDeliveryStatus =
            !deliveryStatusFilter || order.deliveryStatus === deliveryStatusFilter;

        return matchesSearch && matchesPaymentStatus && matchesDeliveryStatus;
    });

    const handleDeliveryStatusChange = async (orderId, deliveryStatus) => {
        setError("");
        setUpdatingOrderId(orderId);

        try {
            const response = await updateAdminOrderDeliveryStatus(orderId, deliveryStatus);

            setOrders((currentOrders) =>
                currentOrders.map((order) =>
                    order.id === response.data.id
                        ? { ...order, deliveryStatus: response.data.deliveryStatus }
                        : order
                )
            );
        } catch (updateError) {
            setError(updateError.message || "Unable to update delivery status.");
        } finally {
            setUpdatingOrderId(null);
        }
    };

    return (
        <section>
            <header className="mb-6">
                <h1 className="text-3xl font-extrabold tracking-tight">Orders</h1>
                <p className="mt-1 text-sm text-blue-500">
                    View customer orders and track their delivery status.
                </p>
            </header>

            <div className="rounded-xl border border-blue-100 bg-white p-4 shadow-sm">
                <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
                    <input
                        type="search"
                        value={searchTerm}
                        onChange={(event) => setSearchTerm(event.target.value)}
                        aria-label="Search orders"
                        placeholder="Search by order ID, customer name, or email..."
                        className="h-10 rounded-lg border border-blue-100 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-50 lg:col-span-6"
                    />

                    <select
                        value={paymentStatusFilter}
                        onChange={(event) => setPaymentStatusFilter(event.target.value)}
                        aria-label="Filter by payment status"
                        className="h-10 rounded-lg border border-blue-100 px-3 text-sm outline-none focus:border-blue-500 lg:col-span-3"
                    >
                        <option value="">All Payment Statuses</option>
                        {paymentStatuses.map((status) => (
                            <option key={status} value={status}>{status}</option>
                        ))}
                    </select>

                    <select
                        value={deliveryStatusFilter}
                        onChange={(event) => setDeliveryStatusFilter(event.target.value)}
                        aria-label="Filter by delivery status"
                        className="h-10 rounded-lg border border-blue-100 px-3 text-sm outline-none focus:border-blue-500 lg:col-span-3"
                    >
                        <option value="">All Delivery Statuses</option>
                        {deliveryStatuses.map((status) => (
                            <option key={status} value={status}>{status}</option>
                        ))}
                    </select>
                </div>

                {error && <p className="mb-3 text-red-600" role="alert">{error}</p>}
                {loading && <p role="status">Loading orders...</p>}

                {!loading && !error && (
                    <>
                        <p className="mb-3 text-xs text-slate-500" aria-live="polite">
                            Showing {filteredOrders.length} of {orders.length} orders
                        </p>

                        <div className="overflow-x-auto rounded-lg border border-blue-100">
                            <table className="w-full min-w-[1000px] text-left text-xs">
                                <thead className="bg-blue-50 text-[#17477f]">
                                    <tr>
                                        <th className="px-3 py-3 font-bold">Order ID</th>
                                        <th className="px-3 py-3 font-bold">Customer</th>
                                        <th className="px-3 py-3 font-bold">Date</th>
                                        <th className="px-3 py-3 font-bold">Total</th>
                                        <th className="px-3 py-3 font-bold">Payment Method</th>
                                        <th className="px-3 py-3 font-bold">Payment Status</th>
                                        <th className="px-3 py-3 font-bold">Delivery Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-blue-100">
                                    {filteredOrders.map((order) => (
                                        <tr key={order.id} className="transition hover:bg-blue-50/50">
                                            <td className="whitespace-nowrap px-3 py-4 font-semibold text-[#17477f]">
                                                {order.id}
                                            </td>
                                            <td className="px-3 py-4">
                                                <p className="font-medium text-slate-800">
                                                    {order.customer
                                                        ? `${order.customer.firstname} ${order.customer.lastname}`
                                                        : "Customer unavailable"}
                                                </p>
                                                <p className="mt-1 text-slate-500">
                                                    {order.customer?.email || "—"}
                                                </p>
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-4">
                                                {formatOrderDate(order.orderDate)}
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-4 font-medium">
                                                {formatCurrency(order.totalAmount)}
                                            </td>
                                            <td className="px-3 py-4">{order.paymentMethod}</td>
                                            <td className="px-3 py-4">{order.paymentStatus}</td>
                                            <td className="px-3 py-4">
                                                <select
                                                    aria-label={`Delivery status for order ${order.id}`}
                                                    value={order.deliveryStatus}
                                                    disabled={
                                                        updatingOrderId === order.id ||
                                                        order.deliveryStatus === "Cancelled"
                                                    }
                                                    onChange={(event) =>
                                                        handleDeliveryStatusChange(order.id, event.target.value)
                                                    }
                                                    className="h-9 rounded-lg border border-blue-100 bg-white px-2 text-xs disabled:opacity-50"
                                                >
                                                    {order.deliveryStatus === "Cancelled" && (
                                                        <option value="Cancelled">Cancelled</option>
                                                    )}
                                                    {editableDeliveryStatuses.map((status) => (
                                                        <option key={status} value={status}>{status}</option>
                                                    ))}
                                                </select>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {filteredOrders.length === 0 && (
                                <p className="py-10 text-center text-sm text-slate-500">
                                    {orders.length === 0
                                        ? "There are no orders yet."
                                        : "No orders match your search or filters."}
                                </p>
                            )}
                        </div>
                    </>
                )}
            </div>
        </section>
    );
};

export default AdminOrders