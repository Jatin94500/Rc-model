import Fuse from 'fuse.js';

export const searchProducts = (products, query) => {
  if (!query) return products;
  
  const fuse = new Fuse(products, {
    keys: ['name', 'description', 'category', 'brand'],
    threshold: 0.3,
    includeScore: true
  });
  
  const results = fuse.search(query);
  return results.map(result => result.item);
};

export const searchCategories = (categories, query) => {
  if (!query) return categories;
  
  const fuse = new Fuse(categories, {
    keys: ['name', 'slug'],
    threshold: 0.4
  });
  
  return fuse.search(query).map(result => result.item);
};
