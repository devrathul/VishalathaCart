import { useEffect, useState } from "react";
import { getAdminCustomers, updateAdminCustomerStatus } from "../../services/adminServices";

const AdminCustomers = () => {
    const [customers, setCustomers] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingCustomerId, setUpdatingCustomerId] = useState(null);

    useEffect(() => {
        let active = true;

        const loadCustomers = async () => {
            try {
                const response = await getAdminCustomers();

                if (!Array.isArray(response.data)) {
                    throw new Error("The server returned an invalid customers response.");
                }

                if (active) setCustomers(response.data);
            } catch (loadError) {
                if (active) {
                    setError(loadError.message || "Unable to load customers.");
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        loadCustomers();

        return () => {
            active = false;
        };
    }, []);

    const searchTerm = search.trim().toLowerCase();

    const filteredCustomers = customers.filter((customer) =>
        [
            customer.id,
            `${customer.firstname} ${customer.lastname}`,
            customer.email,
            customer.phone
        ].some((value) => String(value ?? "").toLowerCase().includes(searchTerm))
    );

    const handleStatusChange = async (customerId, status) => {
        setError("");
        setUpdatingCustomerId(customerId);

        try {
            const response = await updateAdminCustomerStatus(customerId, status);

            setCustomers((currentCustomers) =>
                currentCustomers.map((customer) =>
                    customer.id === response.data.id ? response.data : customer
                )
            );
        } catch (updateError) {
            setError(updateError.message || "Unable to update customer status.");
        } finally {
            setUpdatingCustomerId(null);
        }
    };

    return (
        <section>
            <div className="mb-5">
                <h2 className="page-title text-[29px] font-bold tracking-tight text-[#0b2856]">
                    Customers
                </h2>
                <p className="mt-1 text-[14px] text-[#527bb9]">
                    View registered customers.
                </p>
            </div>

            <div className="rounded-md border border-blue-100 bg-white p-3 shadow-sm sm:p-4">
                <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search by name, email, phone, or customer ID..."
                    className="mb-4 h-10 w-full rounded-md border border-blue-100 bg-slate-50/50 px-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />

                {error && <p className="mb-3 text-red-600" role="alert">{error}</p>}
                {loading && <p role="status">Loading customers...</p>}

                {!loading && !error && (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                            <thead>
                                <tr className="h-10 bg-[#f2f7fc] text-[#153d7d]">
                                    <th className="px-3 font-semibold">Customer</th>
                                    <th className="px-3 font-semibold">Email</th>
                                    <th className="px-3 font-semibold">Phone</th>
                                    <th className="px-3 font-semibold">Joined</th>
                                    <th className="px-3 font-semibold">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredCustomers.map((customer) => (
                                    <tr
                                        key={customer.id}
                                        className="h-12 border-b border-blue-100 hover:bg-blue-50"
                                    >
                                        <td className="px-3">
                                            {customer.firstname} {customer.lastname}
                                        </td>
                                        <td className="px-3">{customer.email}</td>
                                        <td className="px-3">{customer.phone || "—"}</td>
                                        <td className="px-3">
                                            {customer.createdAt
                                                ? new Date(customer.createdAt).toLocaleDateString()
                                                : "—"}
                                        </td>
                                        <td className="px-3">
                                            <select
                                                aria-label={`Status for ${customer.firstname} ${customer.lastname}`}
                                                value={customer.status}
                                                disabled={updatingCustomerId === customer.id}
                                                onChange={(event) => handleStatusChange(customer.id, event.target.value)}
                                                className="h-9 cursor-pointer rounded-md border border-blue-100 bg-white px-2 text-xs disabled:opacity-50"
                                            >
                                                <option value="active">Active</option>
                                                <option value="inactive">Inactive</option>
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                                {filteredCustomers.length === 0 && (
                                    <tr>
                                        <td colSpan="4" className="px-3 py-8 text-center text-slate-500">
                                            No customers found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </section>
    );
};

export default AdminCustomers;