import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router'
import { AiOutlineClose, AiOutlineMenu } from 'react-icons/ai';
import { FaCartShopping, FaHeart, FaRegCircleUser } from "react-icons/fa6";
import logo from '/images/logo.png'
import { useSelector, useDispatch } from 'react-redux'
import { clearUser } from '../../features/auth/authSlice'
import { logoutUser } from "../../services/userServices";

const Header = () => {

    const [nav, setNav] = useState(false);
    const navigate = useNavigate();

    const [logoutError, setLogoutError] = useState("");
    console.log(logoutError)
    const handleNav = () => {
        setNav(!nav);
    };

    const user = useSelector(state => state.auth.user)
    const wishlistCount = useSelector(state => state.wishlists.value.length)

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
            console.log(error.message)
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
                    <div className='lg:w-1/5 flex-none'>
                        <ul className='hidden md:flex gap-6 font-semibold justify-center items-center text-[#031d44]'>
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
                                            <img src="https://readymadeui.com/team-1.webp" alt="profile-pic" className="size-9 border border-slate-300 rounded-full" />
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
                                    <span>Wishlist</span>
                                    {wishlistCount > 0 && (
                                        <span className="absolute -right-3 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-xs text-white">
                                            {wishlistCount}
                                        </span>
                                    )}
                                </Link>
                            </li>
                            <li>
                                <Link className='flex gap-4 text-[#031d44]' to="/cart"><FaCartShopping color="#031d44" size={25} /></Link>
                            </li>
                        </ul>
                    </div>
                    {/* Mobile Navigation Icon */}
                    <div onClick={handleNav} className='block md:hidden'>
                        {nav ? <AiOutlineClose size={20} /> : <AiOutlineMenu size={20} />}
                    </div>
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
                    <ul
                        className={
                            nav
                                ? 'fixed z-10 md:hidden left-0 top-0 w-[60%] h-full border-r border-r-gray-200 shadow-2xl bg-white text-[#031d44] ease-in-out duration-500 font-medium'
                                : 'ease-in-out w-[60%] duration-500 fixed top-0 bottom-0 left-[-100%]'
                        }
                    >
                        <li className='p-4 border-b-gray-400 duration-300  hover:text-[#0162fc] cursor-pointer'>
                            <Link to="/"> Home </Link>
                        </li>
                        <li className='p-4 border-b-gray-400 duration-300 hover:text-[#0162fc] cursor-pointer'>
                            <Link to="/products"> Shop </Link>
                        </li>
                        <li className='p-4 border-b-gray-400 duration-300 hover:text-[#0162fc] cursor-pointer'>
                            <Link className='flex items-center gap-3' to="/wishlist"><FaHeart size={20} /><span>Wishlist ({wishlistCount})</span></Link>
                        </li>
                        <li className='p-4 border-b-gray-400 duration-300 hover:text-[#0162fc] cursor-pointer'>
                            <Link to="/about"> About </Link>
                        </li>
                        <li className='p-4 border-b-gray-400 duration-300 hover:text-[#0162fc] cursor-pointer'>
                            <Link to="/contact"> Contact Us </Link>
                        </li>
                        <li className='p-4 border-b-gray-400 duration-300 hover:text-[#0162fc] cursor-pointer'>
                            <Link className='flex gap-4' to="/login"><FaRegCircleUser size={25} /><span>Login</span></Link>
                        </li>
                        <li className='p-4 border-b-gray-400 duration-300 hover:text-[#0162fc] cursor-pointer'>
                            <Link className=' flex gap-4' to="/cart"><FaCartShopping size={25} /><span>Cart</span></Link>
                        </li>
                    </ul>
                </div>
            </div>
        </div >
    );
}

export default Header