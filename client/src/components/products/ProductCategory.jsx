import { useState, useId } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { toggleCategory } from '../../features/products/productsSlice'

const ProductCategory = () => {
    const dispatch = useDispatch()
    const productCategoryId = useId()
    const [showAll, setShowAll] = useState(false)
    const [isOpen, setIsOpen] = useState(true)

    const products = useSelector(state => state.productList.value)
    const selectedCategories = useSelector(state => state.productList.selectedCategories)
    const categories = products.reduce((categoryCounts, product) => {
        categoryCounts[product.category] = (categoryCounts[product.category] || 0) + 1
        return categoryCounts
    }, {})
    const categoryEntries = Object.entries(categories)
    const visibleCategories = showAll
        ? categoryEntries
        : categoryEntries.slice(0, 5)


    return (
        <div className="border-b border-slate-100 py-1">
            <button
                type="button"
                onClick={() => setIsOpen(open => !open)}
                aria-expanded={isOpen}
                aria-controls={`category${productCategoryId}`}
                className="cursor-pointer my-2 flex w-full items-center justify-between text-left text-sm font-bold text-[#124477]"
            >
                <div className="flex w-full items-center justify-between text-sm font-bold text-[#124477]">
                    <span>Category</span><span aria-hidden="true">{isOpen ? '⌃' : '⌄'}</span>
                </div>
            </button>

            <div
                id={`category${productCategoryId}`}
                aria-hidden={!isOpen}
                inert={!isOpen}
                className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                    }`}
            >
                <div className="min-h-0 overflow-hidden">
                    <div className="space-y-2.5 text-xs text-[#164c85]">
                        {visibleCategories.map(([category, count]) => (
                            <label className="flex items-center justify-between gap-2" key={category}>
                                <span className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        className="accent-[#087ff5]"
                                        checked={selectedCategories.includes(category)}
                                        onChange={() => dispatch(toggleCategory(category))}
                                    />
                                    {category}
                                </span>
                                <span className="text-slate-400">({count})</span>
                            </label>
                        ))}
                        {categoryEntries.length > 5 && (
                            <button
                                type="button"
                                onClick={() => setShowAll(value => !value)}
                                aria-expanded={showAll}
                                className="mt-3 text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                            >
                                {showAll ? 'Show less' : `Show more (${categoryEntries.length - 5})`}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ProductCategory