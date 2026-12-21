import { Link, useNavigate, useLocation } from 'react-router'
import { useDispatch } from 'react-redux'
import { useState, useEffect } from 'react'
import Cookies from 'js-cookie'
import { setUser } from '../../features/auth/authSlice'
import { loginUser, checkUserExists, getCurrentUser } from '../../services/userServices'

const SignIn = () => {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const location = useLocation();
    const [showPassword, setShowPassword] = useState(false)
    const [mobileOrEmail, setMobileOrEmail] = useState(location.state?.identifier ?? '');
    const [password, setPassword] = useState('')
    const [errorMsg, setErrorMsg] = useState('')


    const onIsUsers = async () => {
        if (!mobileOrEmail.trim()) {
            setErrorMsg('Enter your email or phone number')
            return
        }

        try {
            const response = await checkUserExists(mobileOrEmail.trim())
            if (response.data) {
                setErrorMsg('')
                setShowPassword(true)
            }
        } catch (error) {
            setErrorMsg(error?.message || 'Unable to check user')
        }
    }

    const onLogin = async () => {

        if (!password) {
            setErrorMsg('Enter your password')
            return
        }

        try {
            const response = await loginUser({
                identifier: mobileOrEmail.trim(),
                password,
            })

            const loggedInUser = response.data
            const loginProfile = {
                firstName: loggedInUser.firstname,
                lastName: loggedInUser.lastname,
                role: loggedInUser.role,
            }

            Cookies.set('loginProfile', JSON.stringify(loginProfile), { expires: 7 })

            dispatch(setUser(loginProfile))

            const requestedPath = location.state?.from?.pathname;
            let destination;

            if (loginProfile.role === 'admin') {
                destination = requestedPath?.startsWith("/admin") ? requestedPath : "/admin";
            } else {
                destination = requestedPath && !requestedPath.startsWith("/admin") ? requestedPath : "/";
            }

            navigate(destination, { replace: true });
            setErrorMsg("")
        } catch (error) {
            setErrorMsg(error?.message || 'Email/phone or password is incorrect')
        }
    }

    const onMobileOrEmail = (event) => {
        setMobileOrEmail(event.target.value)
    }

    const onCheckPassword = (event) => {
        setPassword(event.target.value)
    }

    useEffect(() => {
        let active = true;

        const checkExistingSession = async () => {
            try {
                const response = await getCurrentUser();

                if (!active) return;

                const currentUser = response?.data;

                if (!currentUser || typeof currentUser.role !== "string") {
                    setErrorMsg("The server returned an invalid session response.");
                    return;
                }

                const requestedPath = location.state?.from?.pathname;

                const destination = currentUser.role === "admin" ? requestedPath?.startsWith("/admin") ? requestedPath : "/admin/products" : requestedPath && !requestedPath.startsWith("/admin") ? requestedPath : "/";

                navigate(destination, { replace: true });
            } catch (error) {
                if (!active) return;

                if (error.status === 401) {
                    Cookies.remove("loginProfile");
                    dispatch(setUser(null));
                    return;
                }

                setErrorMsg(error.message || "Unable to verify your session.");
            }
        };

        checkExistingSession();

        return () => {
            active = false;
        };
    }, [dispatch, location.state?.from?.pathname, navigate]);

    return (
        <>
            <div className="min-h-screen bg-[#eef8ff] flex items-center justify-center p-4">
                <div className="w-full max-w-[940px] min-h-[620px] bg-white rounded-xl overflow-hidden shadow-login border border-[#dceeff] flex">
                    <div className="relative hidden md:flex md:w-[43%] bg-gradient-to-b from-[#f0f9ff] to-[#e8f6ff] px-10 py-8 flex-col">
                        <div className="flex items-center gap-2">
                            <div className="leading-[0.9]">
                                <div className="text-[#075bd6] font-extrabold text-[16px]">
                                    Vishalatha
                                </div>
                                <div className="text-[#075bd6] font-extrabold text-[16px]">
                                    Cart
                                </div>
                            </div>
                        </div>

                        <div className="mt-14">
                            <h1 className="text-[#173b70] text-[25px] leading-[1.18] font-extrabold max-w-[260px]">
                                India's<br />
                                favorite<br />
                                shopping<br />
                                destination
                            </h1>

                            <p className="mt-4 text-[#6080a5] text-[12px] leading-[1.55] max-w-[240px]">
                                Great products. Best prices.<br />
                                Happiness delivered.
                            </p>
                        </div>
                    </div>

                    <div className="w-full md:w-[57%] px-6 sm:px-10 md:px-12 py-10 flex flex-col justify-center">
                        <div className="max-w-[390px] mx-auto w-full">

                            <h2 className="text-[#173b70] text-[20px] font-bold"> Login </h2>

                            <p className="text-[#728baa] text-[11px] mt-1.5 leading-relaxed">
                                Get access to your orders, saved<br />
                                addresses and more.
                            </p>

                            <form className="mt-7">
                                <div className="mt-7 flex flex-col gap-2">
                                    <>
                                        <label htmlFor="mobileOrEmail">Enter mobile number or email</label>
                                        <input onChange={onMobileOrEmail} value={mobileOrEmail} type="text" id="mobileOrEmail" placeholder="Enter mobile number or email"
                                            className="h-10.75 flex-1 border border-[#d7e4f1] rounded-md px-4 py-3 text-[14px] text-[#456789] outline-none focus:border-[#087BFF] focus:ring-2 focus:ring-[#087BFF]/10" />
                                    </>
                                    {showPassword && (<>
                                        <label htmlFor="txtPassword">Enter password</label>
                                        <input onChange={onCheckPassword} type="password" id="txtPassword" placeholder="Enter password"
                                            className="h-10.75 flex-1 border border-[#d7e4f1] rounded-md px-4 py-3 text-[14px] text-[#456789] outline-none focus:border-[#087BFF] focus:ring-2 focus:ring-[#087BFF]/10" />
                                    </>)}
                                    <p className='text-red-600 text-sm'>{errorMsg}</p>
                                    <button type="button" onClick={showPassword ? onLogin : onIsUsers} className="mt-3 w-full h-10.75 bg-[#087BFF] hover:bg-[#006ee8] text-white text-[14px] font-semibold rounded-md transition duration-200 cursor-pointer">
                                        {showPassword ? 'Login' : 'Continue'}
                                    </button>
                                </div>
                            </form>
                            <p className="mt-9 text-centertext-[#7890a9] text-[10px]"> New to Vishalatha Cart?
                                <Link to="/signup" className="text-[#087BFF] font-semibold ml-1 hover:underline"> Create an account </Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default SignIn