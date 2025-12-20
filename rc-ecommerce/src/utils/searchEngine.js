// Industry-standard search implementation with ranking algorithm

export class SearchEngine {
  constructor(products) {
    this.products = products;
    this.searchIndex = this.buildSearchIndex(products);
  }

  // Build inverted index for fast searching
  buildSearchIndex(products) {
    const index = {};
    products.forEach(product => {
      const tokens = this.tokenize(product);
      tokens.forEach(token => {
        if (!index[token]) index[token] = [];
        index[token].push(product.id);
      });
    });
    return index;
  }

  // Tokenize product data
  tokenize(product) {
    const text = [
      product.name,
      product.category,
      product.description,
      product.brand,
      ...(product.tags || [])
    ].filter(Boolean).join(' ').toLowerCase();
    
    return text.split(/\s+/).filter(t => t.length > 2);
  }

  // Calculate relevance score
  calculateScore(product, query) {
    const queryLower = query.toLowerCase();
    let score = 0;

    // Exact match in name (highest priority)
    if (product.name?.toLowerCase() === queryLower) score += 100;
    
    // Name starts with query
    if (product.name?.toLowerCase().startsWith(queryLower)) score += 50;
    
    // Name contains query
    if (product.name?.toLowerCase().includes(queryLower)) score += 30;
    
    // Category match
    if (product.category?.toLowerCase().includes(queryLower)) score += 20;
    
    // Brand match
    if (product.brand?.toLowerCase().includes(queryLower)) score += 15;
    
    // Description match
    if (product.description?.toLowerCase().includes(queryLower)) score += 10;
    
    // Tags match
    if (product.tags?.some(tag => tag.toLowerCase().includes(queryLower))) score += 15;
    
    // Boost for featured products
    if (product.featured) score += 5;
    
    // Boost for in-stock products
    if (product.stock > 0) score += 5;
    
    // Boost for high ratings
    if (product.rating >= 4.5) score += 3;
    
    // Fuzzy matching bonus
    const fuzzyScore = this.fuzzyMatch(product.name?.toLowerCase() || '', queryLower);
    score += fuzzyScore * 10;

    return score;
  }

  // Levenshtein distance for fuzzy matching
  fuzzyMatch(str1, str2) {
    const matrix = [];
    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }
    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }
    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    const distance = matrix[str2.length][str1.length];
    return 1 - distance / Math.max(str1.length, str2.length);
  }

  // Main search function
  search(query, options = {}) {
    const {
      limit = 20,
      minScore = 5,
      filters = {}
    } = options;

    if (!query || query.trim().length < 2) return [];

    let results = this.products
      .map(product => ({
        ...product,
        score: this.calculateScore(product, query)
      }))
      .filter(p => p.score >= minScore);

    // Apply filters
    if (filters.category) {
      results = results.filter(p => p.category === filters.category);
    }
    if (filters.minPrice) {
      results = results.filter(p => p.price >= filters.minPrice);
    }
    if (filters.maxPrice) {
      results = results.filter(p => p.price <= filters.maxPrice);
    }
    if (filters.inStock) {
      results = results.filter(p => p.stock > 0);
    }

    // Sort by score and return top results
    return results
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  // Get search suggestions
  getSuggestions(query, limit = 5) {
    if (!query || query.trim().length < 2) return [];
    
    const suggestions = new Set();
    const queryLower = query.toLowerCase();

    this.products.forEach(product => {
      if (product.name?.toLowerCase().includes(queryLower)) {
        suggestions.add(product.name);
      }
      if (product.category?.toLowerCase().includes(queryLower)) {
        suggestions.add(product.category);
      }
      if (product.brand?.toLowerCase().includes(queryLower)) {
        suggestions.add(product.brand);
      }
    });

    return Array.from(suggestions).slice(0, limit);
  }
}

// Debounce utility for search input
export const debounce = (func, delay = 300) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};

// Search analytics
export class SearchAnalytics {
  static logSearch(query, resultsCount) {
    const searches = JSON.parse(localStorage.getItem('searchAnalytics') || '[]');
    searches.push({
      query,
      resultsCount,
      timestamp: Date.now()
    });
    localStorage.setItem('searchAnalytics', JSON.stringify(searches.slice(-100)));
  }

  static getPopularSearches(limit = 5) {
    const searches = JSON.parse(localStorage.getItem('searchAnalytics') || '[]');
    const frequency = {};
    searches.forEach(s => {
      frequency[s.query] = (frequency[s.query] || 0) + 1;
    });
    return Object.entries(frequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([query]) => query);
  }
}
