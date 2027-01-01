import { useSelector, useDispatch } from 'react-redux'
import { useEffect, useState } from 'react'
import CategoryCard from './category/CategoryCard'
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import SliderModule from "react-slick";
import ProductCard from './products/ProductCard'
import { getAllProducts, getCategories } from '../services/commonServices';
import { setProducts } from '../features/products/productsSlice';
import { setCategories } from '../features/categories/categoriesSlice'

const Slider = SliderModule.default

const getCategorySlidesToShow = () => {
    const width = window.innerWidth;

    if (width < 350) return 1;
    if (width < 564) return 2;
    if (width < 768) return 3;
    if (width < 1024) return 4;
    if (width < 1350) return 5;
    if (width < 1550) return 6;
    return 7;
};

const Home = () => {

    const categoriesList = useSelector(state => state.categories.value)
    const productList = useSelector(state => state.productList.value)
    const [loadError, setLoadError] = useState('')
    const [slidesToShow, setSlidesToShow] = useState(getCategorySlidesToShow);
    const dispatch = useDispatch();


    useEffect(() => {
        let isMounted = true

        const loadProducts = async () => {
            try {
                const categories = await getCategories()
                const products = await getAllProducts()
                if (!Array.isArray(products)) {
                    throw new Error('The products response was not a list.')
                }
                if (isMounted) {
                    dispatch(setProducts(products))
                    dispatch(setCategories(categories))
                }
            } catch (error) {
                if (isMounted) {
                    setLoadError(error?.message ?? 'Unable to load products.')
                }
            }
        }

        loadProducts()
        return () => {
            isMounted = false
        }
    }, [dispatch]);

    useEffect(() => {
        const handleResize = () => {
            setSlidesToShow(getCategorySlidesToShow());
        };

        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    const settings = {
        dots: true,
        infinite: true,
        speed: 500,
        autoplay: true,
        autoplaySpeed: 3000,
        pauseOnHover: true,
        pauseOnFocus: true,
        slidesToShow,
        slidesToScroll: 1
    };

    return (
        <>
            {loadError && <p className="px-4 pt-4 text-sm text-red-600" role="alert">{loadError}</p>}
            <h2 className='font-bold mt-8 mb-4 text-lg'>Shop By Category</h2>
            <div className='home-category-slider mb-8 w-full min-w-0'>
                <Slider {...settings}>
                    {categoriesList.map((eachcategory) => (<CategoryCard category={eachcategory} key={eachcategory._id} />))}
                </Slider>
            </div>
            <h2 className='font-bold mt-8 mb-4 text-lg'>Shop By Product</h2>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-3">
                {productList.map(eachProduct => {
                    if (eachProduct.isFeatured === true) {
                        return (<ProductCard products={eachProduct} key={eachProduct._id} />)
                    }
                })}
            </div>

        </>
    )
}

export default Home