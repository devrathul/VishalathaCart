import { Link, useNavigate } from 'react-router'
import { AiOutlineClose, AiOutlineMenu, AiOutlineShoppingCart } from "react-icons/ai";
import { BiCategory } from "react-icons/bi";
import { IoPersonOutline, IoLogOutOutline } from "react-icons/io5";
import { FaUsers } from "react-icons/fa";
import { MdOutlineInventory } from "react-icons/md";
import { IoHomeOutline } from "react-icons/io5";
import footerlogo from '/images/logo-footer.png'
import { useDispatch } from 'react-redux'
import { clearUser } from '../../features/auth/authSlice'
import { useState } from "react";
import { logoutUser } from "../../services/userServices";


const AdminHeader = () => {
    const [logoutError, setLogoutError] = useState("");
    const [menuOpen, setMenuOpen] = useState(false)
    const dispatch = useDispatch()
    const navigate = useNavigate()

    const onLogOut = async () => {
        setLogoutError("");

        try {
            await logoutUser();
            dispatch(clearUser());
            navigate("/", { replace: true });
        } catch (error) {
            setLogoutError(error.message || "Unable to log out. Please try again.");
        }
    };

    return (
        <>
            <div className="flex h-[68px] items-center justify-between border-b border-slate-200 bg-[#0b2648] px-4 md:hidden">
                <img className="h-auto w-full max-w-[180px]" src={footerlogo} title="Vishalatha Cart | Shopping Assistant" alt="Vishalatha Cart | Shopping Assistant" />
                <button
                    type="button"
                    className="ml-4 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#0b2648] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer"
                    aria-label={menuOpen ? "Close admin menu" : "Open admin menu"}
                    aria-expanded={menuOpen}
                    aria-controls="admin-navigation"
                    onClick={() => setMenuOpen((open) => !open)}
                >
                    {menuOpen ? <AiOutlineClose className="h-6 w-6" color="#fff"/> : <AiOutlineMenu className="h-6 w-6" color="#fff"/>}
                </button>
            </div>

            {menuOpen && (
                <button
                    type="button"
                    className="fixed inset-0 z-30 md:hidden cursor-pointer"
                    aria-label="Close admin menu"
                    onClick={() => setMenuOpen(false)}
                />
            )}

            <aside
                id="admin-navigation"
                aria-label="Admin navigation"
                className={`fixed inset-y-0 left-0 z-40 flex w-[252px] shrink-0 flex-col bg-[#0b2648] text-white transition-transform duration-200
                ${menuOpen ? "translate-x-0" : "-translate-x-full"}
                md:sticky md:top-0 md:h-screen md:translate-x-0`}
            >
                <div className="brand flex h-[68px] items-center gap-3 border-b border-white/10 px-6">
                    <div>
                        <img className='h-auto w-full max-w-[180px]' src={footerlogo} title="Vishalatha Cart | Shopping Assistant" alt="Vishalatha Cart | Shopping Assistant" />
                    </div>
                </div>

                <nav className="nav-menu flex-1 space-y-1 px-3.5 py-4" onClick={() => setMenuOpen(false)}>

                    <Link to="/admin" className="nav-link flex items-center gap-5 rounded-lg px-4 py-3 text-[14px] text-slate-200 hover:bg-white/10">
                        <IoHomeOutline className="h-5.5 w-5.5 shrink-0" />
                        <span className="nav-label">Dashboard</span>
                    </Link>

                    <Link to="/admin/products" className="nav-link flex items-center gap-5 rounded-lg px-4 py-3 text-[14px] text-slate-200 hover:bg-white/10">
                        <MdOutlineInventory className="h-5.5 w-5.5 shrink-0" />
                        <span className="nav-label">Products</span>
                    </Link>

                    <Link to="/admin/categories" className="nav-link flex items-center gap-5 rounded-lg px-4 py-3 text-[14px] text-slate-200 hover:bg-white/10">
                        <BiCategory className="h-5.5 w-5.5 shrink-0" />
                        <span className="nav-label">Categories</span>
                    </Link>

                    <Link to="/admin/orders" className="nav-link flex items-center gap-5 rounded-lg px-4 py-3 text-[14px] text-slate-200 hover:bg-white/10">
                        <AiOutlineShoppingCart className="h-5.5 w-5.5 shrink-0" />
                        <span className="nav-label">Orders</span>
                    </Link>

                    <Link to="/admin/customers" className="nav-link flex items-center gap-5 rounded-lg px-4 py-3 text-[14px] text-slate-200 hover:bg-white/10">
                        <FaUsers className="h-5.5 w-5.5 shrink-0" />
                        <span className="nav-label">Customers</span>
                    </Link>
                </nav>

                <div className="logout-area mx-5 border-t border-blue-400/30 py-5">
                    {logoutError && (
                        <p role="alert" className="mb-3 text-sm text-red-300">
                            {logoutError}
                        </p>
                    )}
                    <button className=" flex items-center gap-5 logout-label text-sm hover:text-blue-300 cursor-pointer" onClick={onLogOut}>
                        <IoLogOutOutline className="h-5.5 w-5.5 shrink-0" /> Logout
                    </button>
                </div>

            </aside>
        </>
    )
}

export default AdminHeader