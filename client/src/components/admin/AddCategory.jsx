import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useParams } from 'react-router'
import { MdOutlineSaveAlt } from 'react-icons/md'
import { RiImageUploadLine, RiResetLeftLine } from 'react-icons/ri'
import { updateCategoryById, fetchCategories } from '../../features/categories/categoriesSlice'
import { createCategory } from '../../services/adminServices'

const emptyFormState = {
    categoryName: '',
    description: '',
    status: 'active'
}

const supportedImageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
const maximumImageSize = 5 * 1024 * 1024

const getCategoryImageUrl = (image) => image?.startsWith('/') ? image : image || image

const CategoryForm = ({ categoryToEdit, categories }) => {
    let dispatch = useDispatch()
    const [formData, setFormData] = useState(() => ({
        ...emptyFormState,
        ...(categoryToEdit ?? {})
    }))
    const [selectedImage, setSelectedImage] = useState(() => getCategoryImageUrl(categoryToEdit?.image) || '')
    const [selectedFile, setSelectedFile] = useState(null)
    const [descriptionCount, setDescriptionCount] = useState(categoryToEdit?.description?.length ?? 0)
    const [feedback, setFeedback] = useState(null)
    const [isSubmitting, setIsSubmitting] = useState(false)

    const handleInputChange = (event) => {
        const { name, value } = event.target
        setFormData((previous) => ({ ...previous, [name]: value }))
        setFeedback(null)
    }

    const handleImageUpload = (event) => {
        const input = event.currentTarget
        const file = input.files?.[0]
        input.value = ''

        if (!file) return

        if (!supportedImageTypes.includes(file.type)) {
            setFeedback({ type: 'error', text: 'Choose a JPEG, PNG, WebP, or GIF image.' })
            return
        }

        if (file.size > maximumImageSize) {
            setFeedback({ type: 'error', text: 'The category image must be 5 MB or smaller.' })
            return
        }

        const reader = new FileReader()
        reader.onload = () => {
            if (typeof reader.result !== 'string') {
                setFeedback({ type: 'error', text: 'Unable to preview the selected image.' })
                return
            }

            setSelectedImage(reader.result)
            setSelectedFile(file)
            setFeedback(null)
        }
        reader.onerror = () => {
            setFeedback({ type: 'error', text: 'Unable to read the selected image.' })
        }
        reader.readAsDataURL(file)
    }

    const handleRemoveImage = () => {
        setSelectedImage('')
        setSelectedFile(null)
        setFeedback(null)
    }

    const handleDescriptionChange = (event) => {
        const description = event.target.value
        setFormData((previous) => ({ ...previous, description }))
        setDescriptionCount(description.length)
        setFeedback(null)
    }

    const handleReset = () => {
        setFormData({ ...emptyFormState, ...(categoryToEdit ?? {}) })
        setSelectedImage(getCategoryImageUrl(categoryToEdit?.image) || '')
        setSelectedFile(null)
        setDescriptionCount(categoryToEdit?.description?.length ?? 0)
        setFeedback(null)
    }

    const handleSubmit = async (event) => {
        event.preventDefault()
        if (isSubmitting) return

        const categoryName = formData.categoryName.trim()
        const description = formData.description.trim()

        const missingImage = categoryToEdit
            ? !selectedFile && !selectedImage
            : !selectedFile

        if (!categoryName || !description || !formData.status || missingImage) {
            setFeedback({
                type: 'error',
                text: 'Please provide a category name, status, image, and description.'
            })
            return
        }

        if (categories.some((category) => (
            String(category._id) !== String(categoryToEdit?._id)
            && category.categoryName.trim().toLowerCase() === categoryName.toLowerCase()
        ))) {
            setFeedback({ type: 'error', text: 'A category with this name already exists.' })
            return
        }

        setIsSubmitting(true)
        setFeedback(null)

        try {

            const payload = new FormData()
            payload.append('categoryName', categoryName)
            payload.append('description', description)
            payload.append('status', formData.status.toLowerCase())

            if (selectedFile) {
                payload.append('image', selectedFile)
            }

            if (categoryToEdit) {
                const updatedCategory = await dispatch(updateCategoryById({ categoryId: categoryToEdit._id, formData: payload })).unwrap()

                setFormData(updatedCategory)
                setSelectedImage(getCategoryImageUrl(updatedCategory.image) || '')
                setSelectedFile(null)
                setFeedback({ type: 'success', text: 'Category updated successfully.' })

            } else {

                await createCategory(payload)
                setFormData(emptyFormState)
                setSelectedImage('')
                setSelectedFile(null)
                setDescriptionCount(0)
                setFeedback({ type: 'success', text: 'Category added successfully.' })

            }
        } catch (error) {
            const message = typeof error === 'string' ? error : error?.message || `Unable to ${categoryToEdit ? 'update' : 'add'} the category.`
            setFeedback({ type: 'error', text: message })
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        {categoryToEdit ? 'Update Category' : 'Add Category'}
                    </h1>
                    <p className="mt-2 text-sm text-blue-500">
                        {categoryToEdit
                            ? 'Update the category details below.'
                            : 'Create a new category for your store catalog.'}
                    </p>
                </div>

                <Link
                    to="/admin/categories"
                    className="rounded-lg border border-blue-200 px-5 py-3 text-sm font-medium text-blue-600 transition hover:bg-blue-50"
                >
                    ← Back to Categories
                </Link>
            </div>

            <section className="rounded-md border border-blue-100 bg-white p-5 sm:p-7">
                <div className="mb-6 border-b border-blue-100 pb-4">
                    <h2 className="text-lg font-semibold">Category Information</h2>
                    <p className="mt-1 text-sm text-slate-500">Enter the category details below.</p>
                </div>

                <form id="categoryForm" className="space-y-6" onSubmit={handleSubmit}>
                    {feedback && (
                        <p
                            role={feedback.type === 'error' ? 'alert' : 'status'}
                            className={`rounded-md p-3 text-sm ${feedback.type === 'success'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-red-50 text-red-700'}`}
                        >
                            {feedback.text}
                        </p>
                    )}

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <div>
                            <label htmlFor="categoryName" className="mb-2 block text-sm font-medium">
                                Category Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                id="categoryName"
                                name="categoryName"
                                value={formData.categoryName}
                                placeholder="e.g. Electronics"
                                onChange={handleInputChange}
                                maxLength={100}
                                required
                                className="w-full rounded-md border border-blue-100 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                        </div>

                        <div>
                            <label htmlFor="status" className="mb-2 block text-sm font-medium">
                                Status <span className="text-red-500">*</span>
                            </label>
                            <select
                                id="status"
                                name="status"
                                onChange={handleInputChange}
                                value={formData.status}
                                required
                                className="w-full rounded-md border border-blue-100 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            >
                                <option value="Active">Active</option>
                                <option value="Inactive">Inactive</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label htmlFor="categoryImage" className="mb-2 block text-sm font-medium">
                            Category Image {!selectedImage && <span className="text-red-500">*</span>}
                        </label>

                        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                            {selectedImage && (
                                <div className="relative h-44 w-44 shrink-0 overflow-hidden rounded-md border border-blue-100 bg-blue-50">
                                    <img
                                        src={selectedImage}
                                        alt="Category preview"
                                        className="h-full w-full object-cover"
                                    />
                                    <button
                                        type="button"
                                        aria-label="Remove category image"
                                        onClick={handleRemoveImage}
                                        className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-red-500 text-lg text-white shadow transition hover:bg-red-600 cursor-pointer"
                                    >
                                        &times;
                                    </button>
                                </div>
                            )}

                            <label
                                htmlFor="categoryImage"
                                className="flex min-h-44 w-44 flex-1 cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-blue-300 px-5 py-8 text-center transition hover:bg-blue-50"
                            >
                                <RiImageUploadLine size={25} />
                                <span className="text-sm font-medium text-blue-600">
                                    Click to upload category image
                                </span>
                                <span className="mt-2 text-xs text-slate-400">
                                    JPEG, PNG, WebP, or GIF (one image, up to 5 MB)
                                </span>
                            </label>

                            <input
                                type="file"
                                id="categoryImage"
                                name="image"
                                accept="image/jpeg,image/png,image/webp,image/gif"
                                className="hidden"
                                onChange={handleImageUpload}
                            />
                        </div>

                        <p className="mt-2 text-xs text-slate-500">
                            {selectedFile?.name ?? (selectedImage ? 'Current category image.' : 'No image selected.')}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                            Recommended: square image, such as 500 × 500 pixels.
                        </p>
                    </div>

                    <div>
                        <div className="mb-2 flex items-center justify-between">
                            <label htmlFor="description" className="text-sm font-medium">
                                Description <span className="text-red-500">*</span>
                            </label>
                            <span className="text-xs text-slate-400">{descriptionCount}/500</span>
                        </div>

                        <textarea
                            id="description"
                            name="description"
                            rows="4"
                            maxLength={500}
                            value={formData.description}
                            onChange={handleDescriptionChange}
                            placeholder="Describe the products included in this category..."
                            required
                            className="w-full resize-y rounded-md border border-blue-100 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    <div className="flex flex-wrap justify-end gap-3 border-t border-blue-100 pt-5">
                        <button
                            type="button"
                            onClick={handleReset}
                            disabled={isSubmitting}
                            className="flex cursor-pointer items-center gap-2 rounded-md border border-blue-200 px-6 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <RiResetLeftLine size={20} />
                            Reset
                        </button>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex cursor-pointer items-center gap-2 rounded-md bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <MdOutlineSaveAlt size={20} />
                            {isSubmitting
                                ? (selectedFile ? 'Uploading...' : 'Saving...')
                                : (categoryToEdit ? 'Update Category' : 'Save Category')}
                        </button>
                    </div>
                </form>
            </section>
        </>
    )
}

const AddCategory = () => {
    let dispatch = useDispatch()
    const { value: categories, fetchStatus, error } = useSelector(
        (state) => state.categories
    )
    const { categoryId } = useParams()

    useEffect(() => {
        dispatch(fetchCategories())
    }, [dispatch])

    if (fetchStatus === 'idle' || fetchStatus === 'loading') {
        return <p role="status">Loading categories...</p>
    }

    if (fetchStatus === 'failed') {
        return <p role="alert">{error || 'Unable to load categories.'}</p>
    }

    const categoryToEdit = categoryId
        ? categories.find((category) => String(category._id) === String(categoryId))
        : undefined

    if (categoryId && !categoryToEdit) {
        return (
            <main className="w-full p-3 sm:p-5">
                <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">
                    Category not found.
                </p>
                <Link className="mt-4 inline-block text-sm text-blue-600 hover:underline" to="/admin/categories">
                    Back to categories
                </Link>
            </main>
        )
    }

    return (
        <CategoryForm
            key={categoryId ?? 'new'}
            categoryToEdit={categoryToEdit}
            categories={categories}
        />
    )
}

export default AddCategory
