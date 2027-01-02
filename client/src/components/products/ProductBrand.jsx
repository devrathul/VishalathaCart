import { useState, useId } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { toggleBrand } from '../../features/products/productsSlice'

const ProductBrand = () => {
    const dispatch = useDispatch()
    const productBrandId = useId()
    const [showAll, setShowAll] = useState(false)
    const [isOpen, setIsOpen] = useState(true)

    const products = useSelector(state => state.productList.value)
    const selectedBrands = useSelector(state => state.productList.selectedBrand)
    const brands = products.reduce((brandCounts, product) => {
        brandCounts[product.brand] = (brandCounts[product.brand] || 0) + 1
        return brandCounts
    }, {})

    const brandEntries = Object.entries(brands)
    const visibleBrands = showAll
        ? brandEntries
        : brandEntries.slice(0, 5)

    return (
        <div className="border-b border-slate-100 py-1">
            <button
                type="button"
                onClick={() => setIsOpen(open => !open)}
                aria-expanded={isOpen}
                aria-controls={`brand${productBrandId}`}
                className="cursor-pointer my-2 flex w-full items-center justify-between text-left text-sm font-bold text-[#124477]"
            >
                <div className="flex w-full items-center justify-between text-sm font-bold text-[#124477]">
                    <span>Brand</span><span aria-hidden="true">{isOpen ? '⌃' : '⌄'}</span>
                </div>
            </button>
            <div
                id={`brand${productBrandId}`}
                aria-hidden={!isOpen}
                inert={!isOpen}
                className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                    }`}
            >
                <div className="min-h-0 overflow-hidden">
                    <div className="space-y-2.5 text-xs text-[#164c85]">
                        {visibleBrands.map(([brand, count]) => (
                            <label className="flex items-center justify-between" key={brand}>
                                <span className="flex items-center gap-2">
                                    <input type="checkbox" className="accent-[#087ff5]" checked={selectedBrands.includes(brand)}
                                        onChange={() => dispatch(toggleBrand(brand))} /> {brand}
                                </span>
                                <span className="text-slate-400">({count})</span>
                            </label>
                        ))}
                        {brandEntries.length > 5 && (
                            <button
                                type="button"
                                onClick={() => setShowAll(value => !value)}
                                aria-expanded={showAll}
                                className="mt-3 text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                            >
                                {showAll ? 'Show less' : `Show more (${brandEntries.length - 5})`}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ProductBrand