import { useEffect, useState } from "react";
import { Link } from "react-router";
import { searchProductsWithAI } from "../../services/commonServices";
import { AiOutlineClose } from "react-icons/ai";
import { RiSearchAiLine } from "react-icons/ri";

const promptSuggestions = [
    "Best laptop under 60000",
    "Wireless headphones",
    "iPhone 17",
    "Smartwatch",
];

const popularQuestions = [
    "Best smartphone for photography under ₹80,000",
    "Noise cancelling headphones for travel",
    "Waterproof running shoes with good cushioning",
    "Budget gaming laptop with 16GB RAM",
];

const shopNeeds = [
    "Tech & Gadgets",
    "Home & Kitchen",
    "Fashion & Wearables",
    "Fitness & Outdoors",
];

const AiSearchModal = ({ onClose }) => {
    const [query, setQuery] = useState("");
    const [products, setProducts] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key === "Escape") onClose();
        };

        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [onClose]);

    const search = async (searchQuery) => {
        const trimmedQuery = searchQuery.trim();
        if (!trimmedQuery || isLoading) return;

        setQuery(trimmedQuery);
        setIsLoading(true);
        setError("");

        try {
            const result = await searchProductsWithAI(trimmedQuery);
            setProducts(Array.isArray(result.products) ? result.products : []);
        } catch (searchError) {
            setProducts(null);
            setError(searchError.message || "AI search failed. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        search(query);
    };

    const handleSuggestionClick = (suggestion) => {
        setQuery(suggestion);
        search(suggestion);
    };

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/55 p-3 backdrop-blur-sm sm:p-6"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <section
                aria-labelledby="ai-search-title"
                aria-modal="true"
                className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
                role="dialog"
            >
                <div className="relative overflow-hidden bg-gradient-to-br from-sky-100 via-blue-50 to-indigo-100 px-5 pb-5 pt-8 sm:px-8 sm:pt-9">
                    <div className="absolute -right-10 -top-20 size-56 rounded-full bg-blue-200/40 blur-3xl" />
                    <button
                        type="button"
                        aria-label="Close AI shopping assistant"
                        onClick={onClose}
                        className="absolute right-4 top-4 z-10 rounded-full p-2 text-xl font-bold text-slate-700 transition hover:bg-white/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600 cursor-pointer"
                    >
                        <AiOutlineClose size={20} />
                    </button>

                    <div className="relative mx-auto max-w-3xl text-center">
                        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-blue-700 shadow-sm">
                            <span aria-hidden="true"><RiSearchAiLine size={16} /></span> Your personal shopping assistant
                        </div>
                        <h2 id="ai-search-title" className="text-2xl font-bold tracking-tight text-[#092b62] sm:text-3xl flex items-center justify-center gap-2">
                            AI Shopping Assistant <span className="text-blue-500"><RiSearchAiLine /></span>
                        </h2>
                        <p className="mt-1 text-sm font-medium text-slate-600 sm:text-base">
                            Find the perfect product with AI
                        </p>

                        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-lg shadow-blue-900/10 sm:flex-row sm:rounded-full">
                            <label className="flex min-w-0 flex-1 items-center gap-3 px-3">
                                <span aria-hidden="true" className="text-xl text-blue-800">⌕</span>
                                <input
                                    autoFocus
                                    aria-label="Describe the product you are looking for"
                                    maxLength={300}
                                    onChange={(event) => setQuery(event.target.value)}
                                    placeholder={'Ask me anything... e.g. "Phone with good camera"'}
                                    value={query}
                                    className="min-w-0 flex-1 py-2 text-sm text-slate-800 outline-none placeholder:text-slate-400"
                                />
                            </label>
                            <button
                                type="submit"
                                disabled={!query.trim() || isLoading}
                                className="cursor-pointer rounded-full bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:from-blue-700 hover:to-blue-800 disabled:cursor-not-allowed disabled:opacity-60 flex items-center gap-2 justify-center"
                            >
                                <RiSearchAiLine /> {isLoading ? "Searching..." : " Search"}
                            </button>
                        </form>

                        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                            <span className="mr-1 text-xs font-medium text-slate-600">Try:</span>
                            {promptSuggestions.map((suggestion) => (
                                <button
                                    type="button"
                                    key={suggestion}
                                    onClick={() => handleSuggestionClick(suggestion)}
                                    className="cursor-pointer rounded-full border border-blue-200 bg-white/70 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-blue-400 hover:bg-white hover:text-blue-700"
                                >
                                    {suggestion}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="space-y-5 px-5 py-5 sm:px-8 sm:py-6">
                    {error && (
                        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                            {error}
                        </p>
                    )}

                    {products !== null ? (
                        <section aria-live="polite">
                            <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                                <div>
                                    <h3 className="text-lg font-bold text-[#092b62]">Recommended for you</h3>
                                    <p className="text-sm text-slate-500">Results for “{query}”</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setProducts(null);
                                        setError("");
                                    }}
                                    className="text-sm font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
                                >
                                    Back to suggestions
                                </button>
                            </div>
                            {products.length > 0 ? (
                                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                    {products.map((product) => (
                                        <Link
                                            key={product._id}
                                            to={`/product/${product._id}`}
                                            onClick={onClose}
                                            className="group flex min-w-0 gap-3 rounded-xl border border-slate-200 bg-white p-3 transition hover:border-blue-300 hover:shadow-md"
                                        >
                                            <div className="flex size-24 shrink-0 items-center justify-center rounded-lg bg-slate-50 p-2">
                                                <img src={product.image} alt={product.name} className="size-full object-contain" />
                                            </div>
                                            <div className="flex min-w-0 flex-col justify-center">
                                                <h4 className="line-clamp-2 text-sm font-semibold text-slate-800 group-hover:text-blue-700">{product.name}</h4>
                                                <p className="mt-1 text-xs text-amber-600">★ {product.rating ?? "New"}</p>
                                                <p className="mt-1 font-bold text-blue-700">₹{Number(product.price).toLocaleString("en-IN")}</p>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            ) : (
                                <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-600">
                                    No matching products found. Try describing what matters most to you.
                                </p>
                            )}
                        </section>
                    ) : (
                        <>
                            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                                <div>
                                    <h3 className="text-lg font-bold text-[#092b62]">How can I help you today? <span className="text-amber-400">✦</span></h3>
                                    <p className="text-sm text-slate-500">What are you looking for today?</p>
                                </div>
                            </div>

                            <div className="grid gap-4 md:grid-cols-2">
                                <section className="rounded-xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-4">
                                    <h4 className="mb-2 text-sm font-semibold text-slate-800">Popular AI questions</h4>
                                    <div className="space-y-1">
                                        {popularQuestions.map((question, index) => (
                                            <button
                                                type="button"
                                                key={question}
                                                onClick={() => handleSuggestionClick(question)}
                                                className="flex w-full items-start gap-2 rounded-md px-1 py-1 text-left text-xs text-slate-700 transition hover:bg-blue-50 hover:text-blue-800 sm:text-sm cursor-pointer"
                                            >
                                                <span aria-hidden="true">{["📱", "🎧", "👟", "💻"][index]}</span>
                                                {question}
                                            </button>
                                        ))}
                                    </div>
                                </section>

                                <section className="rounded-xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-4">
                                    <h4 className="mb-3 text-sm font-semibold text-slate-800">Shop by needs</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {shopNeeds.map((need, index) => (
                                            <button
                                                type="button"
                                                key={need}
                                                onClick={() => handleSuggestionClick(`Recommend products for ${need.toLowerCase()}`)}
                                                className="cursor-pointer rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800"
                                            >
                                                {["💻", "🏠", "👗", "🏋️"][index]} {need}
                                            </button>
                                        ))}
                                    </div>
                                </section>
                            </div>

                            <section className="rounded-xl border border-slate-200 bg-white p-4">
                                <h4 className="mb-3 text-sm font-semibold text-slate-800">Your personal shopping assistant</h4>
                                <div className="grid gap-3 sm:grid-cols-3">
                                    {[
                                        ["💬", "Ask in plain English", "Describe what you need just like talking to a friend."],
                                        ["⇄", "Compare options", "Get instant side-by-side product comparisons."],
                                        ["👍", "Smart recommendations", "Find the best deals, ratings, and exact fits."],
                                    ].map(([icon, title, description]) => (
                                        <div key={title} className="flex gap-3">
                                            <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-lg">{icon}</span>
                                            <div>
                                                <h5 className="text-xs font-semibold text-slate-800">{title}</h5>
                                                <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{description}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>

                            <div className="flex flex-col justify-between gap-3 rounded-xl bg-gradient-to-r from-blue-50 to-sky-50 px-4 py-3 text-xs text-slate-600 sm:flex-row sm:items-center">
                                <p><span className="font-semibold text-blue-700">💡 Tip:</span> Ask about specific features, budgets, or use cases like “durable blender under ₹5000”.</p>
                                <button type="button" onClick={onClose} className="cursor-pointer shrink-0 rounded-lg border border-blue-300 px-4 py-2 font-semibold text-blue-800 transition hover:bg-white">
                                    Close
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </section>
        </div>
    );
};

export default AiSearchModal;
