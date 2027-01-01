const CategoryCard = (props) => {
    const { category } = props
    const imageUrl = category.image
    return (
        <div className="px-2 py-3">
            <div className="card rounded-md border border-blue-100 bg-white p-2 sm:p-3 shadow-sm">
                <img
                    src={imageUrl}
                    alt={category.categoryName}
                    title={category.categoryName}
                    className="h-26 w-full object-contain"
                />
                <h3 className="mt-2 min-h-10 text-center text-sm font-semibold leading-tight line-clamp-2">
                    {category.categoryName}
                </h3>
            </div>
        </div>
    )
}

export default CategoryCard