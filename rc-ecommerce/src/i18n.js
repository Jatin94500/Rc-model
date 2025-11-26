import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      // Products page translations
      filters: 'Filters',
      category: 'Category',
      allProducts: 'All Products',
      priceRange: 'Price Range',
      min: 'Min',
      max: 'Max',
      minimumRating: 'Minimum Rating',
      all: 'All',
      availability: 'Availability',
      inStock: 'In Stock',
      outOfStock: 'Out of Stock',
      minimumDiscount: 'Minimum Discount',
      allDiscounts: 'All Discounts',
      tenPercentOrMore: '10% or more',
      twentyPercentOrMore: '20% or more',
      thirtyPercentOrMore: '30% or more',
      fortyPercentOrMore: '40% or more',
      fiftyPercentOrMore: '50% or more',
      special: 'Special',
      todaysDeals: "Today's Deals",
      trending: 'Trending',
      clearAll: 'Clear All',
      searchResults: 'Search Results',
      product: 'product',
      products: 'products',
      found: 'found',
      sort: 'Sort',
      default: 'Default',
      priceLowToHigh: 'Price: Low to High',
      priceHighToLow: 'Price: High to Low',
      ratingHighToLow: 'Rating: High to Low',
      discountHighToLow: 'Discount: High to Low',
      newestFirst: 'Newest First',
      nameAToZ: 'Name: A to Z',
      loadingProducts: 'Loading products...',
      noProductsFound: 'No Products Found',
      tryAdjustingFilters: 'Try adjusting your filters',
      clearFilters: 'Clear Filters'
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;