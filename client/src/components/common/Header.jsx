import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router'
import { AiOutlineClose, AiOutlineMenu, AiFillHome, AiOutlineLogout } from 'react-icons/ai';
import { FaCartShopping, FaHeart, FaRegCircleUser } from "react-icons/fa6";
import { RiSearchAiLine } from "react-icons/ri";
import { FaShopify } from "react-icons/fa";
import { FcAbout } from "react-icons/fc";
import { GrContactInfo } from "react-icons/gr";
import AiSearchModal from "./AiSearchModal";
import logo from '/images/logo.png'
import { useSelector, useDispatch } from 'react-redux'
import { clearUser } from '../../features/auth/authSlice'
import { logoutUser } from "../../services/userServices";

const Header = () => {

    const [nav, setNav] = useState(false);
    const navigate = useNavigate();

    const [logoutError, setLogoutError] = useState("");
    const [isAiSearchOpen, setIsAiSearchOpen] = useState(false);
    console.log(logoutError)
    const handleNav = () => {
        setNav(!nav);
    };

    const user = useSelector(state => state.auth.user)
    const wishlistCount = useSelector(state => state.wishlists?.value?.length ?? 0);
    const cartCount = useSelector(state => state.carts?.value?.length ?? 0);

    const isLoggedIn = Boolean(user)

    const dispatch = useDispatch()

    const [isProfileOpen, setIsProfileOpen] = useState(false);

    const profileRef = useRef(null);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                setIsProfileOpen(false);
            }
        };

        const handleClickOutside = (e) => {
            if (profileRef.current && !profileRef.current.contains(e.target)) setIsProfileOpen(false);
        };

        document.addEventListener("keydown", handleKeyDown);
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleLogout = async () => {
        setLogoutError("");

        try {
            await logoutUser();
            dispatch(clearUser());
            setIsProfileOpen(false);
            navigate("/", { replace: true });
        } catch (error) {
            setLogoutError(error.message || "Unable to log out. Please try again.");
        }
    }

    return (
        <div className='bg-white border-b-gray-300 shadow'>
            <div className='max-w-[1650px] mx-auto py-5'>
                <div className='flex justify-between items-center px-5 gap-5'>
                    <div className='lg:w-1/5 flex-none'>
                        <Link to="/"><img src={logo} title="Vishalatha Cart | Shopping Assistant" alt="Vishalatha Cart | Shopping Assistant" /></Link>
                    </div>
                    <div className='lg:w-2.4/5 flex-none'>
                        <ul className='hidden md:flex gap-6 font-semibold justify-end items-center text-[#031d44] pr-6'>
                            <li>
                                <button
                                    type="button"
                                    onClick={() => setIsAiSearchOpen(true)}
                                    className="hidden md:inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-sky-500 to-blue-700 px-5 py-2 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer"
                                >
                                    <span aria-hidden="true"><RiSearchAiLine size={22} /></span> Ask VC AI
                                </button>
                            </li>
                            <li>
                                {isLoggedIn && (
                                    <div className="relative w-max flex flex-col justify-center items-center" ref={profileRef}>
                                        <button
                                            type="button"
                                            onClick={() => setIsProfileOpen(!isProfileOpen)}
                                            aria-haspopup="true"
                                            aria-expanded={isProfileOpen}
                                            aria-controls="dropdown-menu"
                                            className="flex items-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                                        >
                                            {user.photo ? (
                                                <img src={user.photo} alt="profile-pic" className="size-9 border border-slate-300 rounded-full" />
                                            ) : (
                                                <p className="size-9 border border-slate-300 rounded-full flex items-center justify-center">
                                                    {user.firstname.charAt(0)}{user.lastname.charAt(0)}
                                                </p>
                                            )}
                                            <span className="ml-2 text-sm text-left"><span className="text-xs">Hello,</span> <br />{user.firstname} {user.lastname}</span>
                                        </button>

                                        <ul
                                            id="dropdown-menu"
                                            className={`${isProfileOpen ? "block" : "hidden"} absolute top-full mt-2 p-2 space-y-0.5 min-w-48 w-full text-slate-800 text-sm font-medium bg-white border border-slate-300 rounded-md shadow-lg z-20 before:content-[''] before:absolute before:-top-1.5 before:left-1/2 before:-translate-x-1/2 before:h-3 before:w-3 before:rotate-45 before:bg-white before:border-l before:border-t before:border-slate-300`}
                                        >
                                            <li>
                                                <Link to="/manage-profile" className="w-full p-2 flex items-center gap-2.5 rounded-md cursor-pointer transition-colors hover:text-slate-900 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">Manage Profile</Link>
                                            </li>
                                            <li>
                                                <Link to="/vieworders" className="w-full p-2 flex items-center gap-2.5 rounded-md cursor-pointer transition-colors hover:text-slate-900 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">View Orders </Link>
                                            </li>

                                            <li>
                                                <button type="button" onClick={handleLogout} className="w-full p-2 flex items-center gap-2.5 rounded-md cursor-pointer transition-colors hover:text-slate-900 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
                                                    Logout
                                                </button>
                                            </li>
                                            {logoutError && (
                                                <li>
                                                    <p role="alert" className="px-2 py-1 text-sm text-red-600">
                                                        {logoutError}
                                                    </p>
                                                </li>
                                            )}
                                        </ul>
                                    </div>
                                )}

                                {!isLoggedIn && (
                                    <Link className='flex gap-4 text-[#031d44]' to="/login">
                                        <FaRegCircleUser color="#031d44" size={25} />
                                        <span>Login</span>
                                    </Link>
                                )}
                            </li>
                            <li>
                                <Link aria-label={`Wishlist, ${wishlistCount} items`} className='relative flex items-center gap-2 text-[#031d44]' to="/wishlist">
                                    <FaHeart color="#031d44" size={22} />
                                    {wishlistCount > 0 && (
                                        <span className="absolute -right-3 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-xs text-white">
                                            {wishlistCount}
                                        </span>
                                    )}
                                </Link>
                            </li>
                            <li>
                                <Link aria-label={`Cart, ${cartCount} items`} className='relative flex items-center gap-2 text-[#031d44]' to="/cart">
                                    <FaCartShopping color="#031d44" size={25} />
                                    {cartCount > 0 && (
                                        <span className="absolute -right-3 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-xs text-white">
                                            {cartCount}
                                        </span>
                                    )}
                                </Link>
                            </li>
                        </ul>
                    </div>
                    {/* Mobile Navigation Icon */}
                    <button
                        type="button"
                        onClick={handleNav}
                        aria-expanded={nav}
                        aria-controls="mobile-navigation"
                        aria-label={nav ? "Close navigation menu" : "Open navigation menu"}
                        className="md:hidden p-2 rounded-full text-[#031d44] hover:bg-slate-100 cursor-pointer"
                    >
                        <AiOutlineMenu size={20} />
                    </button>
                </div>
                <div className='flex justify-between items-center px-4 font-semibold'>
                    {/* Desktop Navigation */}
                    <ul className='hidden md:flex gap-5 text-[#031d44]'>
                        <li className='px-4 py-2 cursor-pointer duration-300 hover:text-[#0162fc]'>
                            <Link to="/"> Home </Link>
                        </li>
                        <li className='px-4 py-2 cursor-pointer duration-300 hover:text-[#0162fc]'>
                            <Link to="/products"> Shop </Link>
                        </li>
                        <li className='px-4 py-2 cursor-pointer duration-300 hover:text-[#0162fc]'>
                            <Link to="/about"> About </Link>
                        </li>
                        <li className='px-4 py-2 cursor-pointer duration-300 hover:text-[#0162fc]'>
                            <Link to="/contact"> Contact Us </Link>
                        </li>
                    </ul>

                    {/* Mobile Navigation Menu */}
                    {/* Mobile Navigation Overlay */}
                    {nav && (
                        <button
                            type="button"
                            aria-label="Close navigation menu"
                            onClick={() => setNav(false)}
                            className="fixed inset-0 z-40 bg-slate-900/30 md:hidden cursor-pointer"
                        />
                    )}

                    <aside
                        id="mobile-navigation"
                        aria-label="Mobile navigation"
                        className={`fixed z-50 md:hidden left-0 top-0 h-full w-[82%] max-w-[330px] bg-white shadow-2xl transition-transform duration-300 ${nav ? "translate-x-0" : "-translate-x-full"
                            }`}
                    >
                        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                            {isLoggedIn ? (
                                <div className="flex items-center gap-3">
                                    {user.photo ? (
                                        <img
                                            src={user.photo}
                                            alt={`${user.firstname || "User"} profile`}
                                            className="size-11 rounded-full border border-slate-300 object-cover"
                                        />
                                    ) : (
                                        <p className="size-11 border border-slate-300 rounded-full flex items-center justify-center">
                                            {user.firstname.charAt(0)}{user.lastname.charAt(0)}
                                        </p>
                                    )}
                                    <div className="leading-tight">
                                        <p className="text-sm font-semibold text-slate-800">
                                            {user.firstname} {user.lastname}
                                        </p>

                                        {user.email && (
                                            <p className="mt-1 text-xs text-slate-500">
                                                {user.email}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <Link
                                    to="/login"
                                    onClick={() => setNav(false)}
                                    className="flex items-center gap-3 text-[#075bd6]"
                                >
                                    <FaRegCircleUser size={26} />
                                    <span className="font-semibold">Login</span>
                                </Link>
                            )}

                            <button
                                type="button"
                                onClick={() => setNav(false)}
                                aria-label="Close navigation menu"
                                className="p-2 rounded-full hover:bg-slate-100 cursor-pointer"
                            >
                                <AiOutlineClose size={20} />
                            </button>
                        </div>

                        <nav className="px-4 py-5">
                            <ul className="space-y-1 text-sm font-medium text-slate-700">
                                <li>
                                    <Link
                                        to="/"
                                        onClick={() => setNav(false)}
                                        className="flex items-center gap-4 rounded-lg px-3 py-3 hover:bg-slate-100 cursor-pointer"
                                    >
                                        <AiFillHome size={21} className="text-blue-600" /> <span>Home</span>
                                    </Link>
                                </li>

                                <li>
                                    <Link
                                        to="/products"
                                        onClick={() => setNav(false)}
                                        className="flex items-center gap-4 rounded-lg px-3 py-3 hover:bg-slate-100"
                                    >
                                        <FaShopify size={21} className="text-blue-600" /> <span>Shop</span>
                                    </Link>
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setNav(false);
                                            setIsAiSearchOpen(true);
                                        }}
                                        className="flex w-full items-center gap-4 rounded-lg bg-blue-50 px-3 py-3 text-left font-semibold text-blue-700 hover:bg-blue-100 cursor-pointer"
                                    >
                                        <span aria-hidden="true" className="text-xl">
                                            <RiSearchAiLine size={21} className="text-blue-600" />
                                        </span>
                                        <span>Ask VC AI</span>
                                    </button>
                                </li>

                                {isLoggedIn && (
                                    <>
                                        <li>
                                            <Link
                                                to="/vieworders"
                                                onClick={() => setNav(false)}
                                                className="flex items-center gap-4 rounded-lg px-3 py-3 hover:bg-slate-100"
                                            >
                                                <FaCartShopping size={20} className="text-blue-600" />
                                                <span>My Orders</span>
                                            </Link>
                                        </li>

                                        <li>
                                            <Link
                                                to="/wishlist"
                                                onClick={() => setNav(false)}
                                                className="flex items-center gap-4 rounded-lg px-3 py-3 hover:bg-slate-100"
                                            >
                                                <FaHeart size={20} className="text-blue-600" />
                                                <span>My Wishlist</span>

                                                {wishlistCount > 0 && (
                                                    <span className="ml-auto rounded-full bg-blue-600 px-2 py-0.5 text-xs text-white">
                                                        {wishlistCount}
                                                    </span>
                                                )}
                                            </Link>
                                        </li>

                                        <li>
                                            <Link
                                                to="/cart"
                                                onClick={() => setNav(false)}
                                                className="flex items-center gap-4 rounded-lg px-3 py-3 hover:bg-slate-100"
                                            >
                                                <FaCartShopping size={20} className="text-blue-600" />
                                                <span>My Cart</span>
                                            </Link>
                                        </li>
                                    </>
                                )}

                                <li>
                                    <Link
                                        to="/about"
                                        onClick={() => setNav(false)}
                                        className="flex items-center gap-4 rounded-lg px-3 py-3 hover:bg-slate-100"
                                    >
                                        <FcAbout size={21} className="text-blue-600" /> <span>About</span>
                                    </Link>
                                </li>

                                <li>
                                    <Link
                                        to="/contact"
                                        onClick={() => setNav(false)}
                                        className="flex items-center gap-4 rounded-lg px-3 py-3 hover:bg-slate-100"
                                    >
                                        <GrContactInfo size={21} className="text-blue-600" /> <span>Contact Us</span>
                                    </Link>
                                </li>

                                {isLoggedIn && (
                                    <>
                                        <li>
                                            <Link
                                                to="/manage-profile"
                                                onClick={() => setNav(false)}
                                                className="flex items-center gap-4 rounded-lg px-3 py-3 hover:bg-slate-100"
                                            >
                                                <FaRegCircleUser size={21} className="text-blue-600" />
                                                <span>My Dashboard</span>
                                            </Link>
                                        </li>
                                        <li className="pt-2 mt-3 border-t border-slate-100">
                                            {logoutError && (
                                                <p role="alert" className="px-3 py-2 text-sm text-red-600">
                                                    {logoutError}
                                                </p>
                                            )}

                                            <button
                                                type="button"
                                                onClick={handleLogout}
                                                className="flex w-full items-center gap-4 rounded-lg px-3 py-3 text-left text-red-600 hover:bg-red-50 cursor-pointer"
                                            >
                                                <AiOutlineLogout size={21} className="text-red-600" />
                                                <span>Logout</span>
                                            </button>
                                        </li>
                                    </>
                                )}
                            </ul>
                        </nav>
                    </aside>
                </div>
            </div>
            {isAiSearchOpen && <AiSearchModal onClose={() => setIsAiSearchOpen(false)} />}
        </div >
    );
}

export default Header