import Rating from '../common/Rating'
import { useDispatch, useSelector } from 'react-redux'
import { toggleRating } from '../../features/products/productsSlice'
import { useState, useId } from 'react'

const ProductRating = () => {
    const dispatch = useDispatch()
    const productColorId = useId()
    const [isOpen, setIsOpen] = useState(true)
    const selectedRating = useSelector(state => state.productList.selectedRating)

    return (
        <div className="border-b border-slate-100 py-1">
            <button
                type="button"
                onClick={() => setIsOpen(open => !open)}
                aria-expanded={isOpen}
                aria-controls={`rating${productColorId}`}
                className="cursor-pointer my-2 flex w-full items-center justify-between text-left text-sm font-bold text-[#124477]"
            >
                <div className="flex w-full items-center justify-between text-sm font-bold text-[#124477]">
                    <span>Rating</span><span aria-hidden="true">{isOpen ? '⌃' : '⌄'}</span>
                </div>
            </button>
            <div
                id={`rating${productColorId}`}
                aria-hidden={!isOpen}
                inert={!isOpen}
                className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                    }`}
            >
                <div className="min-h-0 overflow-hidden">
                    <div className="space-y-2 text-[11px]">
                        {[5, 4, 3, 2].map(rating => (
                            <label className="flex gap-2" key={rating}>
                                <input
                                    type="checkbox"
                                    className="accent-[#087ff5]"
                                    checked={selectedRating.includes(rating)}
                                    onChange={() => dispatch(toggleRating(rating))}
                                />
                                <Rating rating={rating} />
                                <span className="text-[#164c85]">& Up</span>
                            </label>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ProductRating