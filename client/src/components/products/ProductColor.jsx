import { useState, useId } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { toggleColor } from '../../features/products/productsSlice'

const colorSwatches = {
    black: '#222222',
    white: '#ffffff',
    silver: '#c0c0c0',
    blue: '#3b82f6',
    'titanium blue': '#64748b',
    orange: '#f97316',
    midnight: '#1e293b',
    starlight: '#f5f0e6',
    'rose gold': '#b76e79',
    pink: '#ec4899',
    brown: '#92400e',
    green: '#22c55e',
    grey: '#808080',
    'titanium black': '#292524',
    'titanium silver': '#d1d5db'
}

const ProductColor = () => {
    const productColorId = useId()
    const [showAll, setShowAll] = useState(false)
    const [isOpen, setIsOpen] = useState(true)
    const products = useSelector(state => state.productList.value)
    const selectedColors = useSelector(state => state.productList.selectedColors)

    const dispatch = useDispatch()

    const colorCounts = products.reduce((counts, product) => {
        const colors = Array.isArray(product.colors) ? product.colors : []
        new Set(colors).forEach(color => counts.set(color, (counts.get(color) || 0) + 1))
        return counts
    }, new Map())
    const colors = [...colorCounts.keys()].sort((first, second) => first.localeCompare(second))

    const visibleColors = showAll ? colors : colors.slice(0, 5)

    return (
        <div className="py-1">
            <button
                type="button"
                onClick={() => setIsOpen(open => !open)}
                aria-expanded={isOpen}
                aria-controls={`color${productColorId}`}
                className="cursor-pointer my-2 flex w-full items-center justify-between text-left text-sm font-bold text-[#124477]"
            >
                <div className="flex w-full items-center justify-between text-sm font-bold text-[#124477]">
                    <span>Color</span><span aria-hidden="true">{isOpen ? '⌃' : '⌄'}</span>
                </div>
            </button>
            <div
                id={`color${productColorId}`}
                aria-hidden={!isOpen}
                inert={!isOpen}
                className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                    }`}
            >
                <div className="min-h-0 overflow-hidden">
                    <div className="space-y-2.5 text-xs text-[#164c85]">
                        {visibleColors.map(color => (
                            <label className="flex cursor-pointer items-center justify-between" key={color}>
                                <span className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        className="accent-[#087ff5]"
                                        checked={selectedColors.includes(color)}
                                        onChange={() => dispatch(toggleColor(color))}
                                    />
                                    <i
                                        className="h-3.5 w-3.5 rounded-full border border-slate-200"
                                        style={{ backgroundColor: colorSwatches[color.toLowerCase()] || color }}
                                        aria-hidden="true"
                                    />
                                    {color}
                                </span>
                                <span className="text-slate-400">({colorCounts.get(color)})</span>
                            </label>
                        ))}
                        {colors.length > 5 && (
                            <button
                                type="button"
                                onClick={() => setShowAll(value => !value)}
                                aria-expanded={showAll}
                                className="mt-3 text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                            >
                                {showAll ? 'Show less' : `Show more (${colors.length - 5})`}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ProductColor