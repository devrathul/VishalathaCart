import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { toggleCategory } from '../../features/products/productsSlice'

const ProductCategory = () => {
    const dispatch = useDispatch()
    const [showAll, setShowAll] = useState(false)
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
        <div className="border-b border-slate-100 py-4">
            <div className="mb-3 flex items-center justify-between text-sm font-bold text-[#124477]">Categories <span>⌃</span></div>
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
    )
}

export default ProductCategory