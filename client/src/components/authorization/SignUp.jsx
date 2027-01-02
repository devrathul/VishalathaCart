import { Link, useNavigate } from 'react-router'
import { useState } from "react";
import { registerUser } from "../../services/userServices";
import signupBg from '/images/signupBg.png'
import logo from '/images/logo.png'


const SignUp = () => {
    const navigate = useNavigate()
    const [errors, setErrors] = useState({});

    const handleSubmit = async (event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget)
        const firstname = formData.get('firstname')?.trim()
        const lastname = formData.get('lastname')?.trim()
        const phone = formData.get('phone')?.trim()
        const email = formData.get('email')?.trim().toLowerCase()
        const password = formData.get('password')
        const confirmpassword = formData.get('confirmpassword')
        const newErrors = {}

        if (!firstname) {
            newErrors.firstname = 'First name is required'
        }

        if (!lastname) {
            newErrors.lastname = 'Last name is required'
        }

        if (!phone) {
            newErrors.phone = 'Phone is required'
        }

        if (!email) {
            newErrors.email = 'Email is required'
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            newErrors.email = 'Enter a valid email address'
        }

        if (!password) {
            newErrors.password = 'Password is required'
        } else if (password.length < 8) {
            newErrors.password = 'Password must be at least 8 characters'
        }

        if (password !== confirmpassword) {
            newErrors.confirmpassword = 'Passwords do not match'
        }

        setErrors(newErrors)

        if (Object.keys(newErrors).length > 0) {
            return
        }

        try {
            const response = await registerUser({
                firstname,
                lastname,
                email,
                phone,
                password,
                confirmpassword
            });
            console.log('User registered successfully:', response);
            navigate('/login', {
                state: { identifier: response.data.email }
            });
        } catch (error) {
            // Handle registration error
            console.error('Error registering user:', error);
        }
    }

    return (
        <>
            <div className="min-h-screen bg-[#eef8ff] flex items-center justify-center p-4">
                <div className="w-full max-w-[940px] min-h-[620px] bg-white rounded-xl overflow-hidden shadow-login border border-[#dceeff] flex">
                    <div className="relative hidden md:flex md:w-[43%] bg-gradient-to-b from-[#f0f9ff] to-[#e8f6ff] px-10 py-8 flex-col">
                        <div className="flex items-center gap-2">
                            <div className="leading-[0.9]">
                                <img src={logo} title="Vishalatha Cart | Shopping Assistant" alt="Vishalatha Cart | Shopping Assistant" />
                            </div>
                        </div>
                        <div className="mt-7">

                            <h1 className="text-[#173b70] text-[30px] font-bold my-5"> Create Your Account </h1>

                            <h2 className="text-[#173b70] text-[25px] leading-[1.18] font-extrabold max-w-[260px]">
                                India's favorite<br />
                                shopping destination
                            </h2>

                            <p className="mt-4 text-[#6080a5] text-[12px] leading-[1.55] max-w-[240px]">
                                Great products. Best prices.<br />
                                Happiness delivered.
                            </p>
                        </div>
                        <div className="mt-7">
                            <img className="w-full" src={`${signupBg}`} alt="Vishalatha Cart | Shopping Assistant" />
                        </div>
                    </div>
                    <div className="w-full md:w-[57%] px-6 sm:px-10 md:px-12 py-10 flex flex-col justify-center">
                        <div className="max-w-[390px] mx-auto w-full">
                            <form className="space-y-6" onSubmit={handleSubmit}>
                                <div>
                                    <label htmlFor="firstname"
                                        className="mb-2 text-slate-900 font-medium text-sm inline-block">First name</label>
                                    <input type="text" id="firstname" name="firstname" placeholder="Enter first name" required
                                        className="px-3 py-2.5 text-sm text-slate-900 rounded-md bg-white w-full outline-1 -outline-offset-1 outline-slate-300 focus:outline-2 focus:-outline-offset-2 focus:outline-blue-600" />
                                    {errors.firstname && (<p className="text-red-500 text-sm">{errors.firstname}</p>)}
                                </div>
                                <div>
                                    <label htmlFor="lastname"
                                        className="mb-2 text-slate-900 font-medium text-sm inline-block">Last Name</label>
                                    <input type="text" id="lastname" name="lastname" placeholder="Enter last name" required
                                        className="px-3 py-2.5 text-sm text-slate-900 rounded-md bg-white w-full outline-1 -outline-offset-1 outline-slate-300 focus:outline-2 focus:-outline-offset-2 focus:outline-blue-600" />
                                    {errors.lastname && (<p className="text-red-500 text-sm">{errors.lastname}</p>)}
                                </div>
                                <div>
                                    <label htmlFor="phone"
                                        className="mb-2 text-slate-900 font-medium text-sm inline-block">Phone</label>
                                    <input type="text" id="phone" name="phone" placeholder="Enter phone number" required
                                        className="px-3 py-2.5 text-sm text-slate-900 rounded-md bg-white w-full outline-1 -outline-offset-1 outline-slate-300 focus:outline-2 focus:-outline-offset-2 focus:outline-blue-600" />
                                    {errors.phone && (<p className="text-red-500 text-sm">{errors.phone}</p>)}
                                </div>
                                <div>
                                    <label htmlFor="email"
                                        className="mb-2 text-slate-900 font-medium text-sm inline-block">Email</label>
                                    <input type="email" id="email" name="email" placeholder="Enter email address" required
                                        className="px-3 py-2.5 text-sm text-slate-900 rounded-md bg-white w-full outline-1 -outline-offset-1 outline-slate-300 focus:outline-2 focus:-outline-offset-2 focus:outline-blue-600" />
                                    {errors.email && (<p className="text-red-500 text-sm">{errors.email}</p>)}
                                </div>
                                <div>
                                    <label htmlFor="password"
                                        className="mb-2 text-slate-900 font-medium text-sm inline-block">Password</label>
                                    <input type="password" id="password" name="password" placeholder="Enter password" required
                                        className="px-3 py-2.5 text-sm text-slate-900 rounded-md bg-white w-full outline-1 -outline-offset-1 outline-slate-300 focus:outline-2 focus:-outline-offset-2 focus:outline-blue-600" />
                                    {errors.password && (<p className="text-red-500 text-sm">{errors.password}</p>)}
                                </div>
                                <div>
                                    <label htmlFor="confirmpassword"
                                        className="mb-2 text-slate-900 font-medium text-sm inline-block">Confirm
                                        password</label>
                                    <input type="password" id="confirmpassword" name="confirmpassword" placeholder="Enter confirm password" required
                                        className="px-3 py-2.5 text-sm text-slate-900 rounded-md bg-white w-full outline-1 -outline-offset-1 outline-slate-300 focus:outline-2 focus:-outline-offset-2 focus:outline-blue-600" />
                                    {errors.confirmpassword && (<p className="text-red-500 text-sm">{errors.confirmpassword}</p>)}
                                </div>

                                <div className="flex items-start flex-wrap gap-2">
                                    <label className="flex items-center group has-[input:checked]:text-slate-900">
                                        <input id="tmc" name="tmc" type="checkbox" required className="sr-only" />
                                        {/* Custom box */}
                                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded outline-1 outline-slate-300 bg-white group-has-[input:checked]:bg-blue-600 group-has-[input:checked]:outline-blue-600 group-focus-within:outline-2 group-focus-within:outline-blue-600" aria-hidden="true">
                                            {/* Checkmark */}
                                            <svg className="size-3 text-white opacity-0 group-has-[input:checked]:opacity-100" viewBox="0 0 12 10"
                                                fill="none" stroke="currentColor" strokeWidth="2">
                                                <path d="M1 5l3 3 7-7" />
                                            </svg>
                                        </span>
                                        <span className="ml-3 text-sm text-slate-700">
                                            I accept the
                                        </span>
                                    </label>

                                    <a href="#"
                                        className="ml-1 text-sm font-medium text-blue-700 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded">
                                        Terms and Conditions
                                    </a>
                                </div>
                                <button type="submit"
                                    className="w-full py-2 px-3.5 text-sm rounded-md font-semibold cursor-pointer tracking-wide text-white border border-blue-600 bg-blue-600 hover:bg-blue-700 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
                                    Create an account
                                </button>
                            </form>
                            <p className="mt-9 text-centertext-[#7890a9] text-[10px]"> Already have an account?
                                <Link to="/login" className="text-[#087BFF] font-semibold ml-1 hover:underline"> Sign in </Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default SignUp