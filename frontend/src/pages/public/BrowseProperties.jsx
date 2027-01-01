import { useEffect, useState, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { fetchProperties, setFilters, resetFilters } from '../../store/slices/propertySlice';
import PropertyCard from '../../components/property/PropertyCard';
import { HiAdjustments, HiX, HiSearch, HiHome, HiShieldCheck } from 'react-icons/hi';
import { io } from 'socket.io-client';
import EditorialPage,{PageHero} from '../../components/layout/EditorialPage';

const BrowseProperties = () => {
    const dispatch = useDispatch();
    const [searchParams, setSearchParams] = useSearchParams();
    const { properties, pagination, loading, filters, error } = useSelector((state) => state.properties);
    const [showFilters, setShowFilters] = useState(false);
    const [retry,setRetry]=useState(0);
    // Local state for text inputs (city & search) to allow debouncing
    const searchKey=searchParams.toString();
    const [draft,setDraft]=useState({key:searchKey,city:searchParams.get('city')||'',search:searchParams.get('search')||''});
    const localCity=draft.key===searchKey?draft.city:(searchParams.get('city')||'');
    const localSearch=draft.key===searchKey?draft.search:(searchParams.get('search')||'');
    const debounceRef = useRef(null);

    // Treat navigation URLs as the source of truth, including same-page menu/footer links.
    useEffect(() => {
        if (debounceRef.current) clearTimeout(debounceRef.current);
        const defaults = { city:'',propertyType:'',status:'',minPrice:'',maxPrice:'',bedrooms:'',sort:'newest',search:'',page:1 };
        const params = { ...defaults };
        for (const [key,value] of searchParams.entries()) {
            if (Object.hasOwn(defaults,key)) params[key] = value;
        }
        dispatch(setFilters(params));
        const activeParams = Object.fromEntries(Object.entries(params).filter(([, value]) => value !== ''));
        const request = dispatch(fetchProperties(activeParams));
        return () => { clearTimeout(debounceRef.current); request.abort(); };
    }, [searchParams, dispatch,retry]);

    const handleFilterChange = (key, value) => {
        const newFilters = { ...filters, [key]: value, page: key === 'page' ? value : 1 };
        const params = new URLSearchParams();
        Object.entries(newFilters).forEach(([k, v]) => {
            if (v) params.set(k, v);
        });
        setSearchParams(params);
    };

    // Debounced handler for city and search text inputs
    const handleTextInputChange = (key, value) => {
        setDraft({key:searchKey,city:localCity,search:localSearch,[key]:value});
        if (debounceRef.current) clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => {
            handleFilterChange(key, value.trim());
        }, 500);
    };

    const handleReset = () => {
        dispatch(resetFilters());
        setSearchParams({});
        setDraft({key:'',city:'',search:''});
    };

    const activeFilterCount = Object.entries(filters).filter(([key,v]) => key !== 'page' && v && v !== 'newest').length;

    // Refresh the active query on published listing updates. Do not inject
    // unfiltered socket payloads into the current page or its pagination.
    useEffect(()=>{
        const explicit=import.meta.env.VITE_SOCKET_URL;
        const apiUrl=import.meta.env.VITE_API_URL;
        const socketUrl=explicit||(apiUrl?.startsWith('http')?new URL(apiUrl).origin:import.meta.env.DEV?'http://localhost:5000':null);
        if(!socketUrl)return;
        const socket=io(socketUrl);
        const refresh=()=>setRetry(n=>n+1);
        ['property_added','property_updated','property_deleted','property_approved'].forEach(event=>socket.on(event,refresh));
        return ()=>socket.disconnect();
    },[]);

    return (
        <EditorialPage className="ex-browse">
            <PageHero label="Explore the collection" title={<>Find your <em>own space.</em></>} description="Search available listings by location, property type and budget." image="/editorial/residence.webp" imageAlt="Architectural concept residence"/>
            {/* Quick Type Filters — Horizontal bar below hero */}
            <div className="ex-browse-filters bg-white dark:bg-dark-card border-b border-gray-100 dark:border-dark-border mt-6">
                <div className="max-w-7xl mx-auto px-3 py-4 flex items-center gap-3 flex-wrap">
                    <span className="text-xs font-medium text-gray-400 mr-1 flex-shrink-0">Quick filters:</span>
                    {['All', 'Apartment', 'Villa', 'House', 'Plot', 'Commercial', 'Penthouse'].map(type => (
                        <button key={type} onClick={() => handleFilterChange('propertyType', type === 'All' ? '' : type)}
                            className={`px-4 py-2 rounded-full text-sm font-medium flex-shrink-0 transition-all duration-300 ${(type === 'All' && !filters.propertyType) || filters.propertyType === type
                                ? 'bg-primary text-white'
                                : 'bg-gray-50 dark:bg-dark text-gray-600 dark:text-dark-text border border-gray-100 dark:border-dark-border hover:border-primary/40 hover:text-primary'
                                }`}>
                            {type}
                        </button>
                    ))}
                    <div className="ml-auto flex-shrink-0">
                        <button
                            onClick={() => setShowFilters(!showFilters)} aria-expanded={showFilters}
                            className="lg:hidden flex items-center gap-2 px-4 py-2 bg-gray-50 dark:bg-dark border border-gray-200 dark:border-dark-border rounded-full text-sm font-medium text-gray-700 dark:text-gray-300"
                        >
                            <HiAdjustments className="w-4 h-4" />
                            Filters
                            {activeFilterCount > 0 && (
                                <span className="w-5 h-5 bg-primary text-white text-xs rounded-full flex items-center justify-center">{activeFilterCount}</span>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto py-10">
                <div className="flex gap-8">
                    {/* Filters Sidebar */}
                    <div className={`${showFilters ? 'fixed inset-0 z-[60] p-4 pt-20 bg-black/50 lg:relative lg:inset-auto lg:p-0 lg:bg-transparent' : 'hidden'} lg:block w-full lg:w-72 flex-shrink-0`}>
                        <div className="bg-white dark:bg-dark-card rounded-2xl border border-gray-100 dark:border-dark-border p-6 max-h-[80vh] lg:max-h-none overflow-y-auto lg:sticky lg:top-24 shadow-sm">
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                                        <HiAdjustments className="w-4 h-4 text-primary" />
                                    </div>
                                    <h3 className="font-semibold text-gray-900 dark:text-white">Filters</h3>
                                </div>
                                <div className="flex gap-2 text-xs">
                                    <button onClick={handleReset} className="text-primary hover:text-primary-dark font-medium">Reset</button>
                                    <button onClick={() => setShowFilters(false)} className="lg:hidden" aria-label="Close filters"><HiX className="w-5 h-5 text-gray-500" /></button>
                                </div>
                            </div>

                            {/* Search */}
                            <div className="mb-5">
                                <label className="block text-xs font-medium text-gray-500 dark:text-dark-text mb-1.5 uppercase tracking-wider">Search</label>
                                <div className="relative">
                                    <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <input
                                        type="text" placeholder="Keywords..."
                                        value={localSearch}
                                        onChange={(e) => handleTextInputChange('search', e.target.value)}
                                        className="w-full pl-9 pr-3 py-2.5 bg-gray-50 dark:bg-dark border border-gray-200 dark:border-dark-border rounded-xl text-sm focus:outline-none focus:border-primary transition-colors"
                                    />
                                </div>
                            </div>

                            {/* Status */}
                            <div className="mb-5">
                                <label className="block text-xs font-medium text-gray-500 dark:text-dark-text mb-1.5 uppercase tracking-wider">Status</label>
                                <div className="flex gap-2">
                                    {['', 'For Sale', 'For Rent'].map((s) => (
                                        <button key={s} onClick={() => handleFilterChange('status', s)}
                                            className={`flex-1 py-2.5 text-xs font-medium rounded-xl transition-all duration-300 ${filters.status === s
                                                ? 'bg-primary text-white shadow-md shadow-primary/25'
                                                : 'bg-gray-50 dark:bg-dark text-gray-600 dark:text-gray-400 border border-gray-100 dark:border-dark-border hover:border-primary/40'
                                                }`}>
                                            {s || 'All'}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Property Type */}
                            <div className="mb-5">
                                <label className="block text-xs font-medium text-gray-500 dark:text-dark-text mb-1.5 uppercase tracking-wider">Type</label>
                                <select value={filters.propertyType}
                                    onChange={(e) => handleFilterChange('propertyType', e.target.value)}
                                    className="w-full py-2.5 px-3 bg-gray-50 dark:bg-dark border border-gray-200 dark:border-dark-border rounded-xl text-sm focus:outline-none focus:border-primary transition-colors">
                                    <option value="">All Types</option>
                                    <option value="Apartment">Apartment</option>
                                    <option value="Villa">Villa</option>
                                    <option value="House">House</option>
                                    <option value="Plot">Plot</option>
                                    <option value="Commercial">Commercial</option>
                                    <option value="Penthouse">Penthouse</option>
                                </select>
                            </div>

                            {/* City */}
                            <div className="mb-5">
                                <label className="block text-xs font-medium text-gray-500 dark:text-dark-text mb-1.5 uppercase tracking-wider">City</label>
                                <input type="text" placeholder="Enter city"
                                    value={localCity}
                                    onChange={(e) => handleTextInputChange('city', e.target.value)}
                                    className="w-full py-2.5 px-3 bg-gray-50 dark:bg-dark border border-gray-200 dark:border-dark-border rounded-xl text-sm focus:outline-none focus:border-primary transition-colors" />
                            </div>

                            {/* Price Range */}
                            <div className="mb-5">
                                <label className="block text-xs font-medium text-gray-500 dark:text-dark-text mb-1.5 uppercase tracking-wider">Price Range</label>
                                <div className="flex gap-2">
                                    <input type="number" min="0" aria-label="Minimum price" placeholder="Min" value={filters.minPrice}
                                        onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                                        className="w-1/2 py-2.5 px-3 bg-gray-50 dark:bg-dark border border-gray-200 dark:border-dark-border rounded-xl text-sm focus:outline-none focus:border-primary transition-colors" />
                                    <input type="number" min="0" aria-label="Maximum price" placeholder="Max" value={filters.maxPrice}
                                        onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                                        className="w-1/2 py-2.5 px-3 bg-gray-50 dark:bg-dark border border-gray-200 dark:border-dark-border rounded-xl text-sm focus:outline-none focus:border-primary transition-colors" />
                                </div>
                            </div>

                            {/* Bedrooms */}
                            <div className="mb-5">
                                <label className="block text-xs font-medium text-gray-500 dark:text-dark-text mb-1.5 uppercase tracking-wider">Bedrooms</label>
                                <div className="flex gap-2">
                                    {['', '1', '2', '3', '4'].map((b) => (
                                        <button key={b} onClick={() => handleFilterChange('bedrooms', b)}
                                            className={`flex-1 py-2.5 text-xs font-medium rounded-xl transition-all duration-300 ${filters.bedrooms === b
                                                ? 'bg-primary text-white shadow-md shadow-primary/25'
                                                : 'bg-gray-50 dark:bg-dark text-gray-600 dark:text-gray-400 border border-gray-100 dark:border-dark-border hover:border-primary/40'
                                                }`}>
                                            {b || 'Any'}{b && '+'}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Sort */}
                            <div>
                                <label className="block text-xs font-medium text-gray-500 dark:text-dark-text mb-1.5 uppercase tracking-wider">Sort By</label>
                                <select value={filters.sort}
                                    onChange={(e) => handleFilterChange('sort', e.target.value)}
                                    className="w-full py-2.5 px-3 bg-gray-50 dark:bg-dark border border-gray-200 dark:border-dark-border rounded-xl text-sm focus:outline-none focus:border-primary transition-colors">
                                    <option value="newest">Newest First</option>
                                    <option value="price_asc">Price: Low to High</option>
                                    <option value="price_desc">Price: High to Low</option>
                                    <option value="popular">Most Popular</option>
                                </select>
                            </div>

                            {/* Help card */}
                            <div className="mt-6 p-4 rounded-2xl bg-gradient-to-br from-primary/5 to-secondary/5 border border-primary/10">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                                        <HiShieldCheck className="w-4 h-4 text-primary" />
                                    </div>
                                    <p className="text-sm font-semibold text-gray-900 dark:text-white">Listing information</p>
                                </div>
                                <p className="text-xs text-gray-500 dark:text-dark-text leading-relaxed">Review listing details and relevant property documentation before deciding.</p>
                            </div>
                        </div>
                    </div>

                    {/* Property Grid */}
                    <div className="flex-1 min-w-0">
                        {/* Results header */}
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                    {filters.propertyType || 'All'} Properties
                                    {filters.city && <span className="text-primary"> in {filters.city}</span>}
                                </h2>
                                <p className="text-sm text-gray-500 dark:text-dark-text mt-0.5">
                                    {error ? 'Listings temporarily unavailable' : loading ? 'Loading listings…' : `Showing ${properties.length} of ${pagination?.total || 0} results`}
                                </p>
                            </div>
                            {activeFilterCount > 0 && (
                                <button onClick={handleReset}
                                    className="flex items-center gap-1.5 text-xs font-medium text-primary hover:text-primary-dark">
                                    <HiX className="w-3.5 h-3.5" /> Clear all
                                </button>
                            )}
                        </div>

                        {loading ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                                {Array.from({ length: 6 }).map((_, i) => (
                                    <div key={i} className="bg-white dark:bg-dark-card rounded-2xl overflow-hidden border border-gray-100 dark:border-dark-border">
                                        <div className="h-52 skeleton" />
                                        <div className="p-4 space-y-3">
                                            <div className="h-5 w-3/4 skeleton rounded" />
                                            <div className="h-4 w-1/2 skeleton rounded" />
                                            <div className="h-4 w-full skeleton rounded" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : error ? (
                            <div className="ex-page-notice"><span className="ex-page-eyebrow">Connection / Try again</span><h2>Listings are temporarily unavailable.</h2><p>We could not reach the property catalogue. Your search filters are still selected.</p><button type="button" className="ex-page-button" onClick={()=>setRetry(n=>n+1)}>Retry search</button></div>
                        ) : properties.length === 0 ? (
                            <div className="text-center py-20 bg-white dark:bg-dark-card rounded-3xl border border-gray-100 dark:border-dark-border">
                                <div className="w-20 h-20 bg-gray-50 dark:bg-dark rounded-2xl flex items-center justify-center mx-auto mb-5">
                                    <HiHome className="w-10 h-10 text-gray-300 dark:text-gray-600" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white">No properties found</h3>
                                <p className="text-gray-500 dark:text-dark-text mt-2 max-w-sm mx-auto">Try adjusting your filters or search with different keywords.</p>
                                <button onClick={handleReset} className="mt-6 px-6 py-3 bg-primary hover:bg-primary-dark text-white rounded-xl text-sm font-semibold transition-colors">
                                    Reset All Filters
                                </button>
                            </div>
                        ) : (
                            <>
                                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                                    {properties.map((property) => (
                                        <PropertyCard key={property._id} property={property} />
                                    ))}
                                </div>

                                {/* Pagination */}
                                {pagination && pagination.pages > 1 && (
                                    <div className="flex flex-wrap justify-center mt-12 gap-2">
                                        <button
                                            onClick={() => pagination.page > 1 && handleFilterChange('page', (pagination.page - 1).toString())}
                                            disabled={pagination.page === 1}
                                            className="px-4 py-2.5 rounded-xl text-sm font-medium bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border text-gray-600 dark:text-gray-400 disabled:opacity-40 hover:border-primary hover:text-primary transition-colors">
                                            ← Prev
                                        </button>
                                        {Array.from({length:pagination.pages},(_,i)=>i).filter(i=>i===0 || i===pagination.pages-1 || Math.abs(i+1-pagination.page)<=2).map(i => (
                                            <button
                                                key={i}
                                                onClick={() => handleFilterChange('page', (i + 1).toString())}
                                                className={`w-10 h-10 rounded-xl text-sm font-medium transition-all duration-300 ${pagination.page === i + 1
                                                    ? 'bg-primary text-white shadow-md shadow-primary/25'
                                                    : 'bg-white dark:bg-dark-card text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-dark-border hover:border-primary hover:text-primary'
                                                    }`}
                                            >
                                                {i + 1}
                                            </button>
                                        ))}
                                        <button
                                            onClick={() => pagination.page < pagination.pages && handleFilterChange('page', (pagination.page + 1).toString())}
                                            disabled={pagination.page === pagination.pages}
                                            className="px-4 py-2.5 rounded-xl text-sm font-medium bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border text-gray-600 dark:text-gray-400 disabled:opacity-40 hover:border-primary hover:text-primary transition-colors">
                                            Next →
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>

            <section className="ex-page-section ex-page-split"><div className="ex-section-heading"><span className="ex-page-eyebrow">Need more guidance?</span><h2>Keep exploring.</h2></div><div className="ex-page-copy"><p>Read the journal or ask EstateX a question if you need support with your property search.</p><Link to="/contact" className="ex-page-link">Contact EstateX <span aria-hidden="true">↗</span></Link></div></section>
        </EditorialPage>
    );
};

export default BrowseProperties;
