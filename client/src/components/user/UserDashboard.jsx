import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router";
import { clearUser } from "../../features/auth/authSlice";
import { getUserProfile, logoutUser, updateUserProfile } from "../../services/userServices";
import {
    FiArrowRight, FiCalendar, FiCamera, FiEdit, FiGrid, FiLogOut, FiMapPin,
    FiPlus, FiShoppingBag, FiTrash2, FiUser,
} from 'react-icons/fi'

const emptyUser = {
    firstname: '',
    lastname: '',
    email: '',
    phone: '',
    gender: 'male',
    dateOfBirth: '', // yyyy-mm-dd
    addresses: [],
}

const emptyAddress = {
    label: 'Home',
    fullName: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
}

const newId = () =>
    typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random()}`

const inputClass =
    'w-full rounded-lg border bg-white px-4 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'

function Field({ label, required, error, htmlFor, className = '', children }) {
    return (
        <div className={className}>
            <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold text-slate-700">
                {label} {required && <span className="text-red-500">*</span>}
            </label>
            {children}
            {error && (
                <p className="mt-1 text-xs text-red-600" role="alert">
                    {error}
                </p>
            )}
        </div>
    )
}

function Avatar({ src, size }) {
    return (
        <div
            className={`flex items-center justify-center overflow-hidden rounded-full bg-blue-100 ${size}`}
        >
            {src ? (
                <img src={src} alt="Profile" className="h-full w-full object-cover" />
            ) : (
                <FiUser className="h-1/2 w-1/2 text-blue-600" aria-hidden="true" />
            )}
        </div>
    )
}

const validate = (form) => {
    const errors = {}
    if (!form.firstname.trim()) errors.firstname = 'First name is required'
    if (!form.lastname.trim()) errors.lastname = 'Last name is required'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
        errors.email = 'Enter a valid email address'
    if (!/^\+?[0-9\s-]{10,15}$/.test(form.phone.trim()))
        errors.phone = 'Enter a valid phone number'
    return errors
}

const validateAddress = (address) => {
    const errors = {}
    if (!address.fullName.trim()) errors.fullName = 'Recipient name is required'
    if (!/^\+?[0-9\s-]{10,15}$/.test(address.phone.trim()))
        errors.phone = 'Enter a valid phone number'
    if (!address.street.trim()) errors.street = 'Street address is required'
    if (!address.city.trim()) errors.city = 'City is required'
    if (!address.state.trim()) errors.state = 'State is required'
    if (!/^[A-Za-z0-9 -]{4,10}$/.test(address.postalCode.trim()))
        errors.postalCode = 'Enter a valid postal code'
    if (!address.country.trim()) errors.country = 'Country is required'
    return errors
}


export default function UserDashboard({ onSave } = {}) {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [user, setUser] = useState(emptyUser);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [logoutError, setLogoutError] = useState("");
    console.log(logoutError)
    const [photoFile, setPhotoFile] = useState(null);
    const [isSaving, setIsSaving] = useState(false);
    const [saveError, setSaveError] = useState("");

    const initial = { ...emptyUser, ...user, addresses: user.addresses || [] };
    const [form, setForm] = useState(emptyUser);
    const [addresses, setAddresses] = useState([]);
    const [editor, setEditor] = useState(null);
    const [addressErrors, setAddressErrors] = useState({});
    const [confirmDeleteId, setConfirmDeleteId] = useState(null);
    const [errors, setErrors] = useState({});
    const [photo, setPhoto] = useState("");
    const [saved, setSaved] = useState(false);
    const fileRef = useRef(null);

    const displayName = `${initial.firstname} ${initial.lastname}`.trim() || 'Your name'

    useEffect(() => {
        let active = true;

        const loadProfile = async () => {
            try {
                const response = await getUserProfile();
                const profile = response.data;

                if (active) {
                    setUser(profile);
                    setForm({ ...emptyUser, ...profile });
                    setAddresses(profile.addresses ?? []);
                    setPhoto(profile.photo ?? "");
                }
            } catch (error) {
                if (active) {
                    setLoadError(error.message || "Unable to load your profile");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadProfile();

        return () => {
            active = false;
        };
    }, []);

    const handleLogout = async () => {
        setLogoutError("");

        try {
            await logoutUser();
            dispatch(clearUser());
            navigate("/login", { replace: true });
        } catch (error) {
            setLogoutError(error.message || "Unable to log out");
        }
    };

    const setField = (name, value) => {
        setSaved(false)
        setForm((prev) => ({ ...prev, [name]: value }))
        setErrors((prev) => ({ ...prev, [name]: undefined }))
    }

    const openAddAddress = () => {
        setAddressErrors({})
        setConfirmDeleteId(null)
        setEditor({
            id: null,
            data: { ...emptyAddress, fullName: `${form.firstname} ${form.lastname}`.trim(), phone: form.phone },
        })
    }

    const openEditAddress = (address) => {
        setAddressErrors({})
        setConfirmDeleteId(null)
        const { id, isDefault, ...data } = address
        setEditor({ id, data: { ...emptyAddress, ...data } })
    }

    const setEditorField = (name, value) => {
        setSaved(false)
        setEditor((prev) => ({ ...prev, data: { ...prev.data, [name]: value } }))
        setAddressErrors((prev) => ({ ...prev, [name]: undefined }))
    }

    const saveAddress = () => {
        const found = validateAddress(editor.data)
        setAddressErrors(found)
        if (Object.keys(found).length) return

        setSaved(false)
        setAddresses((prev) => {
            if (editor.id) {
                return prev.map((a) => (a.id === editor.id ? { ...a, ...editor.data } : a))
            }
            // the first address becomes the default
            return [...prev, { ...editor.data, id: newId(), isDefault: prev.length === 0 }]
        })
        setEditor(null)
    }

    const deleteAddress = (id) => {
        setSaved(false)
        setAddresses((prev) => {
            const remaining = prev.filter((a) => a.id !== id)
            if (remaining.length && !remaining.some((a) => a.isDefault)) {
                remaining[0] = { ...remaining[0], isDefault: true }
            }
            return remaining
        })
        setConfirmDeleteId(null)
    }

    const makeDefault = (id) => {
        setSaved(false)
        setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })))
    }

    const handlePhoto = (event) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

        if (!allowedTypes.includes(file.type) || file.size > 5 * 1024 * 1024) {
            setSaveError("Choose a JPEG, PNG, or WebP image up to 5 MB.");
            event.target.value = "";
            return;
        }

        setSaveError("");
        setPhotoFile(file);

        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === "string") {
                setPhoto(reader.result);
            }
        };
        reader.readAsDataURL(file);
    }

    const handleSubmit = async (event) => {
        event.preventDefault();

        const found = validate(form);
        setErrors(found);
        if (Object.keys(found).length) return;

        const formData = new FormData();
        formData.append("firstname", form.firstname);
        formData.append("lastname", form.lastname);
        formData.append("email", form.email);
        formData.append("phone", form.phone);
        formData.append("gender", form.gender);
        formData.append("dateOfBirth", form.dateOfBirth);
        formData.append("addresses", JSON.stringify(addresses));

        if (photoFile) {
            formData.append("photo", photoFile);
        }

        setIsSaving(true);
        setSaveError("");

        try {
            const response = await updateUserProfile(formData);
            const updatedUser = response.data;

            setUser(updatedUser);
            setForm({ ...emptyUser, ...updatedUser });
            setAddresses(updatedUser.addresses ?? []);
            setPhoto(updatedUser.photo ?? "");
            setPhotoFile(null);
            setSaved(true);
        } catch (error) {
            setSaveError(error.message || "Unable to update your profile");
        } finally {
            setIsSaving(false);
        }
    }

    const handleCancel = () => {
        setForm(initial)
        setAddresses(initial.addresses)
        setEditor(null)
        setConfirmDeleteId(null)
        setErrors({})
        setSaved(false)
    }

    if (loading) {
        return <p role="status">Loading your profile...</p>;
    }

    if (loadError) {
        return <p role="alert">{loadError}</p>;
    }

    return (
        <div className="min-h-screen bg-slate-100 p-4 md:p-6">
            <div className="mx-auto grid max-w-6xl gap-5 lg:grid-cols-[260px_1fr]">
                {/* Sidebar */}
                <aside className="space-y-4">
                    <div className="rounded-2xl bg-white p-5 shadow-sm">
                        <div className="flex flex-col items-center text-center">
                            <div className="relative">
                                <Avatar src={photo} size="h-24 w-24" />
                                <button
                                    type="button"
                                    onClick={() => fileRef.current?.click()}
                                    aria-label="Change profile photo"
                                    className="absolute bottom-0 cursor-pointer right-0 flex h-8 w-8 items-center justify-center rounded-full bg-blue-900 text-white ring-2 ring-white hover:bg-blue-700 focus:outline-none focus:ring-blue-400"
                                >
                                    <FiCamera className="h-4 w-4" />
                                </button>
                            </div>
                            <h2 className="mt-3 text-lg font-bold text-blue-950">{displayName}</h2>
                            <p className="text-sm text-slate-500">{initial.email}</p>
                        </div>

                        <nav className="mt-5 space-y-1" aria-label="Account">
                            <a
                                href="#profile"
                                aria-current="page"
                                className="flex cursor-pointer items-center gap-3 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white"
                            >
                                <FiGrid className="h-4 w-4" aria-hidden="true" />
                                My Dashboard
                            </a>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-300"
                            >
                                <FiLogOut className="h-4 w-4" aria-hidden="true" />
                                Logout
                            </button>
                        </nav>
                    </div>

                    <div className="hidden rounded-2xl bg-blue-50 p-5 text-center lg:block">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white">
                            <FiShoppingBag className="h-8 w-8" aria-hidden="true" />
                        </div>
                        <h3 className="mt-3 text-lg font-bold text-blue-950">Shop Smart, Live Better</h3>
                        <p className="mt-1 text-sm text-slate-600">
                            Discover amazing products at great prices.
                        </p>
                        <a
                            href="/"
                            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-blue-600 bg-white px-4 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-600 hover:text-white"
                        >
                            Continue Shopping
                            <FiArrowRight className="h-4 w-4" aria-hidden="true" />
                        </a>
                    </div>
                </aside>

                {/* Main */}
                <main id="profile" className="min-w-0 space-y-5">
                    <header className="rounded-2xl bg-gradient-to-r from-blue-100 to-sky-50 px-6 py-6 md:px-8">
                        <h1 className="text-3xl font-extrabold text-blue-950">My Profile</h1>
                        <p className="mt-1 text-slate-600">View and update your personal details</p>
                    </header>

                    <section className="rounded-2xl bg-white p-5 shadow-sm md:p-8">
                        <div className="grid gap-8 md:grid-cols-[200px_1fr]">
                            {/* Photo column */}
                            <div className="flex flex-col items-center gap-4 md:border-r md:border-slate-200 md:pr-8">
                                <div className="relative">
                                    <Avatar src={photo} size="h-36 w-36" />
                                    <span className="absolute bottom-1 right-1 flex h-8 w-8 items-center justify-center rounded-full bg-blue-900 text-white ring-2 ring-white">
                                        <FiCamera className="h-4 w-4" aria-hidden="true" />
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => fileRef.current?.click()}
                                    className="rounded-lg border border-blue-600 px-4 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-300 cursor-pointer"
                                >
                                    Change Photo
                                </button>
                                <input
                                    ref={fileRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handlePhoto}
                                    className="hidden"
                                />
                            </div>

                            {/* Form column */}
                            <form onSubmit={handleSubmit} noValidate>
                                <h2 className="mb-5 flex items-center gap-2 text-xl font-bold text-blue-950">
                                    <FiEdit className="h-5 w-5 text-blue-600" aria-hidden="true" />
                                    Edit Profile
                                </h2>

                                <div className="grid gap-5 sm:grid-cols-2">
                                    <Field label="First Name" required htmlFor="firstname" error={errors.firstname}>
                                        <input
                                            id="firstname"
                                            type="text"
                                            value={form.firstname}
                                            onChange={(e) => setField('firstname', e.target.value)}
                                            className={`${inputClass} ${errors.firstname ? 'border-red-400' : 'border-slate-300'}`}
                                        />
                                    </Field>

                                    <Field label="Last Name" required htmlFor="lastname" error={errors.lastname}>
                                        <input
                                            id="lastname"
                                            type="text"
                                            value={form.lastname}
                                            onChange={(e) => setField('lastname', e.target.value)}
                                            className={`${inputClass} ${errors.lastname ? 'border-red-400' : 'border-slate-300'}`}
                                        />
                                    </Field>

                                    <Field label="Email Address" required htmlFor="email" error={errors.email}>
                                        <input
                                            id="email"
                                            type="email"
                                            value={form.email}
                                            onChange={(e) => setField('email', e.target.value)}
                                            className={`${inputClass} ${errors.email ? 'border-red-400' : 'border-slate-300'}`}
                                        />
                                    </Field>

                                    <Field label="Phone Number" required htmlFor="phone" error={errors.phone}>
                                        <input
                                            id="phone"
                                            type="tel"
                                            value={form.phone}
                                            onChange={(e) => setField('phone', e.target.value)}
                                            placeholder="+91 98765 43210"
                                            className={`${inputClass} ${errors.phone ? 'border-red-400' : 'border-slate-300'}`}
                                        />
                                    </Field>

                                    <Field label="Date of Birth" htmlFor="dateOfBirth">
                                        <div className="relative">
                                            <FiCalendar
                                                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-900"
                                                aria-hidden="true"
                                            />
                                            <input
                                                id="dateOfBirth"
                                                type="date"
                                                value={form.dateOfBirth}
                                                onChange={(e) => setField('dateOfBirth', e.target.value)}
                                                className={`${inputClass} border-slate-300 pl-10`}
                                            />
                                        </div>
                                    </Field>

                                    <fieldset>
                                        <legend className="mb-1.5 block text-sm font-semibold text-slate-700">
                                            Gender
                                        </legend>
                                        <div className="flex h-[42px] items-center gap-6">
                                            {['male', 'female', 'other'].map((option) => (
                                                <label
                                                    key={option}
                                                    className="flex cursor-pointer items-center gap-2 text-sm capitalize text-slate-700"
                                                >
                                                    <input
                                                        type="radio"
                                                        name="gender"
                                                        value={option}
                                                        checked={form.gender === option}
                                                        onChange={(e) => setField('gender', e.target.value)}
                                                        className="h-4 w-4 accent-blue-600"
                                                    />
                                                    {option}
                                                </label>
                                            ))}
                                        </div>
                                    </fieldset>
                                </div>

                                {/* Shipping addresses (optional) */}
                                <div className="mt-8 border-t border-slate-200 pt-6">
                                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                            <h3 className="flex items-center gap-2 text-lg font-bold text-blue-950">
                                                <FiMapPin className="h-5 w-5 text-blue-600" aria-hidden="true" />
                                                Shipping Addresses
                                            </h3>
                                            <p className="mt-0.5 text-sm text-slate-500">
                                                Optional. Save addresses to choose from at checkout.
                                            </p>
                                        </div>
                                        {!editor && (
                                            <button
                                                type="button"
                                                onClick={openAddAddress}
                                                className="inline-flex items-center gap-2 rounded-lg border border-blue-600 px-4 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-300 cursor-pointer"
                                            >
                                                <FiPlus className="h-4 w-4" aria-hidden="true" />
                                                Add Address
                                            </button>
                                        )}
                                    </div>

                                    {/* Add / edit address */}
                                    {editor && (
                                        <div
                                            className="mb-5 rounded-xl border border-blue-200 bg-blue-50/40 p-5"
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault()
                                                    saveAddress()
                                                }
                                            }}
                                        >
                                            <h4 className="mb-4 text-base font-bold text-blue-950">
                                                {editor.id ? 'Edit Address' : 'New Address'}
                                            </h4>

                                            <div className="grid gap-5 sm:grid-cols-2">
                                                <Field label="Address Type" htmlFor="addr-label">
                                                    <select
                                                        id="addr-label"
                                                        value={editor.data.label}
                                                        onChange={(e) => setEditorField('label', e.target.value)}
                                                        className={`${inputClass} border-slate-300`}
                                                    >
                                                        <option>Home</option>
                                                        <option>Work</option>
                                                        <option>Other</option>
                                                    </select>
                                                </Field>

                                                <span className="hidden sm:block" />

                                                <Field label="Recipient Name" required htmlFor="addr-fullName" error={addressErrors.fullName}>
                                                    <input
                                                        id="addr-fullName"
                                                        type="text"
                                                        value={editor.data.fullName}
                                                        onChange={(e) => setEditorField('fullName', e.target.value)}
                                                        className={`${inputClass} ${addressErrors.fullName ? 'border-red-400' : 'border-slate-300'}`}
                                                    />
                                                </Field>

                                                <Field label="Phone Number" required htmlFor="addr-phone" error={addressErrors.phone}>
                                                    <input
                                                        id="addr-phone"
                                                        type="tel"
                                                        value={editor.data.phone}
                                                        onChange={(e) => setEditorField('phone', e.target.value)}
                                                        placeholder="+91 98765 43210"
                                                        className={`${inputClass} ${addressErrors.phone ? 'border-red-400' : 'border-slate-300'}`}
                                                    />
                                                </Field>

                                                <Field
                                                    label="Street"
                                                    required
                                                    htmlFor="addr-street"
                                                    error={addressErrors.street}
                                                    className="sm:col-span-2"
                                                >
                                                    <input
                                                        id="addr-street"
                                                        type="text"
                                                        value={editor.data.street}
                                                        onChange={(e) => setEditorField('street', e.target.value)}
                                                        placeholder="House no., street name"
                                                        className={`${inputClass} ${addressErrors.street ? 'border-red-400' : 'border-slate-300'}`}
                                                    />
                                                </Field>

                                                <Field label="City" required htmlFor="addr-city" error={addressErrors.city}>
                                                    <input
                                                        id="addr-city"
                                                        type="text"
                                                        value={editor.data.city}
                                                        onChange={(e) => setEditorField('city', e.target.value)}
                                                        className={`${inputClass} ${addressErrors.city ? 'border-red-400' : 'border-slate-300'}`}
                                                    />
                                                </Field>

                                                <Field label="State" required htmlFor="addr-state" error={addressErrors.state}>
                                                    <input
                                                        id="addr-state"
                                                        type="text"
                                                        value={editor.data.state}
                                                        onChange={(e) => setEditorField('state', e.target.value)}
                                                        className={`${inputClass} ${addressErrors.state ? 'border-red-400' : 'border-slate-300'}`}
                                                    />
                                                </Field>

                                                <Field label="Postal Code" required htmlFor="addr-postalCode" error={addressErrors.postalCode}>
                                                    <input
                                                        id="addr-postalCode"
                                                        type="text"
                                                        inputMode="numeric"
                                                        value={editor.data.postalCode}
                                                        onChange={(e) => setEditorField('postalCode', e.target.value)}
                                                        className={`${inputClass} ${addressErrors.postalCode ? 'border-red-400' : 'border-slate-300'}`}
                                                    />
                                                </Field>

                                                <Field label="Country" required htmlFor="addr-country" error={addressErrors.country}>
                                                    <input
                                                        id="addr-country"
                                                        type="text"
                                                        value={editor.data.country}
                                                        onChange={(e) => setEditorField('country', e.target.value)}
                                                        className={`${inputClass} ${addressErrors.country ? 'border-red-400' : 'border-slate-300'}`}
                                                    />
                                                </Field>
                                            </div>

                                            <div className="mt-5 flex flex-wrap gap-3">
                                                <button
                                                    type="button"
                                                    onClick={saveAddress}
                                                    className="rounded-lg bg-blue-600 px-6 py-2 text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:ring-offset-2 cursor-pointer"
                                                >
                                                    Save Address
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setEditor(null)}
                                                    className="rounded-lg border border-blue-600 px-6 py-2 text-sm font-semibold text-blue-700 hover:bg-white focus:outline-none focus:ring-2 focus:ring-blue-300 focus:ring-offset-2 cursor-pointer"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {/* Saved addresses */}
                                    {addresses.length === 0 && !editor && (
                                        <p className="rounded-xl border border-dashed border-slate-300 px-4 py-6 text-center text-sm text-slate-500">
                                            No shipping addresses yet. Add one to use at checkout.
                                        </p>
                                    )}

                                    {addresses.length > 0 && (
                                        <ul className="grid gap-4 sm:grid-cols-2">
                                            {addresses.map((address) => (
                                                <li
                                                    key={address.id}
                                                    className={`flex flex-col rounded-xl border p-4 ${address.isDefault
                                                        ? 'border-blue-500 bg-blue-50/40'
                                                        : 'border-slate-200'
                                                        }`}
                                                >
                                                    <div className="mb-2 flex items-center gap-2">
                                                        <span className="text-sm font-bold text-blue-950">
                                                            {address.label}
                                                        </span>
                                                        {address.isDefault && (
                                                            <span className="rounded-full bg-blue-600 px-2 py-0.5 text-xs font-semibold text-white">
                                                                Default
                                                            </span>
                                                        )}
                                                    </div>

                                                    <p className="text-sm font-semibold text-slate-800">
                                                        {address.fullName}
                                                    </p>
                                                    <p className="text-sm text-slate-600">{address.phone}</p>
                                                    <p className="mt-1 text-sm text-slate-600">
                                                        {address.street}, {address.city}, {address.state} -{' '}
                                                        {address.postalCode}
                                                    </p>
                                                    <p className="text-sm text-slate-600">{address.country}</p>

                                                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-semibold">
                                                        {confirmDeleteId === address.id ? (
                                                            <>
                                                                <span className="text-slate-700">Delete this address?</span>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => deleteAddress(address.id)}
                                                                    className="text-red-600 hover:underline focus:outline-none focus:ring-2 focus:ring-red-300 cursor-pointer"
                                                                >
                                                                    Yes, delete
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setConfirmDeleteId(null)}
                                                                    className="text-slate-600 hover:underline focus:outline-none focus:ring-2 focus:ring-blue-300 cursor-pointer"
                                                                >
                                                                    Keep
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => openEditAddress(address)}
                                                                    className="inline-flex items-center gap-1.5 text-blue-600 hover:underline focus:outline-none focus:ring-2 focus:ring-blue-300 cursor-pointer"
                                                                >
                                                                    <FiEdit className="h-4 w-4" aria-hidden="true" />
                                                                    Edit
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setEditor(null)
                                                                        setConfirmDeleteId(address.id)
                                                                    }}
                                                                    className="inline-flex items-center gap-1.5 text-red-600 hover:underline focus:outline-none focus:ring-2 focus:ring-red-300 cursor-pointer"
                                                                >
                                                                    <FiTrash2 className="h-4 w-4" aria-hidden="true" />
                                                                    Delete
                                                                </button>
                                                                {!address.isDefault && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => makeDefault(address.id)}
                                                                        className="text-slate-600 hover:underline focus:outline-none focus:ring-2 focus:ring-blue-300 cursor-pointer"
                                                                    >
                                                                        Set as default
                                                                    </button>
                                                                )}
                                                            </>
                                                        )}
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>

                                <div className="mt-8 flex flex-wrap items-center gap-3">
                                    <button
                                        type="submit"
                                        className="rounded-lg bg-blue-600 px-7 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:ring-offset-2 cursor-pointer"
                                    >
                                        Update Profile
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleCancel}
                                        className="rounded-lg border border-blue-600 px-7 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:ring-offset-2 cursor-pointer"
                                    >
                                        Cancel
                                    </button>
                                    {saved && (
                                        <p className="text-sm font-medium text-green-700" role="status">
                                            Profile updated
                                        </p>
                                    )}
                                    {saveError && <p role="alert">{saveError}</p>}
                                </div>
                            </form>
                        </div>
                    </section>
                </main>
            </div>
        </div>
    )
}