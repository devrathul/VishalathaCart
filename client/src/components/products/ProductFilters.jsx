import ProductCategory from './ProductCategory'
import ProductPriceRange from './ProductPriceRange'
import ProductBrand from './ProductBrand'
import ProductRating from './ProductRating'
import ProductColor from './ProductColor'
import { useDispatch } from 'react-redux'
import { clearFilters } from '../../features/products/productsSlice'
import { AiOutlineClose} from 'react-icons/ai';

const FilterPanel = ({ onClose }) => {
    const dispatch = useDispatch()

    return (
        <div className="rounded-lg border border-[#cfe4f8] bg-white p-3 shadow-soft">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="flex items-center gap-2 font-bold text-[#0b3d73]">
                    <span className="text-brand-500">☷</span> Filters
                </h2>

                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        className="text-xs font-medium text-brand-600 cursor-pointer"
                        onClick={() => dispatch(clearFilters())}
                    >
                        Clear All
                    </button>

                    {onClose && (
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close filters"
                            className="cursor-pointer rounded p-1 text-lg leading-none text-slate-600 hover:bg-slate-100 lg:hidden"
                        >
                            <AiOutlineClose />
                        </button>
                    )}
                </div>
            </div>

            <ProductCategory />
            <ProductPriceRange />
            <ProductBrand />
            <ProductRating />
            <ProductColor />
        </div>
    )
}

const ProductFilters = ({ mobileOpen, onClose }) => (
    <>
        <aside className="hidden lg:block">
            <FilterPanel />
        </aside>

        {mobileOpen && (
            <div className="fixed inset-0 z-50 lg:hidden">
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close filters"
                    className="absolute inset-0 bg-slate-900/40 cursor-pointer"
                />

                <aside
                    id="mobile-product-filters"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Product filters"
                    className="absolute inset-y-0 left-0 w-[88vw] max-w-[360px] overflow-y-auto bg-white p-3 shadow-xl"
                >
                    <FilterPanel onClose={onClose} />
                </aside>
            </div>
        )}
    </>
)
export default ProductFilters