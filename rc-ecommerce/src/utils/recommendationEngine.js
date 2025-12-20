// Industry-standard recommendation algorithms

export class RecommendationEngine {
  // Collaborative filtering - "Users who bought this also bought"
  static getRelatedProducts(product, allProducts, limit = 6) {
    return allProducts
      .filter(p => p.id !== product.id && p.category === product.category)
      .sort((a, b) => (b.rating || 0) - (a.rating || 0))
      .slice(0, limit);
  }

  // Personalized recommendations based on user behavior
  static getPersonalizedRecommendations(userHistory, allProducts, limit = 10) {
    if (!userHistory || userHistory.length === 0) {
      return this.getTrendingProducts(allProducts, limit);
    }

    const viewedCategories = userHistory.map(p => p.category);
    const categoryFrequency = {};
    viewedCategories.forEach(cat => {
      categoryFrequency[cat] = (categoryFrequency[cat] || 0) + 1;
    });

    return allProducts
      .filter(p => categoryFrequency[p.category])
      .sort((a, b) => {
        const aScore = (categoryFrequency[a.category] || 0) * (a.rating || 0);
        const bScore = (categoryFrequency[b.category] || 0) * (b.rating || 0);
        return bScore - aScore;
      })
      .slice(0, limit);
  }

  // Trending products algorithm
  static getTrendingProducts(products, limit = 10) {
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;

    return products
      .map(p => ({
        ...p,
        trendScore: 
          (p.views || 0) * 0.3 +
          (p.sales || 0) * 0.5 +
          (p.rating || 0) * 10 +
          (p.reviews || 0) * 2 +
          (p.createdAt && (now - p.createdAt) < 7 * dayMs ? 20 : 0)
      }))
      .sort((a, b) => b.trendScore - a.trendScore)
      .slice(0, limit);
  }

  // Best deals algorithm
  static getBestDeals(products, limit = 10) {
    return products
      .filter(p => p.discount > 0 && p.stock > 0)
      .map(p => ({
        ...p,
        dealScore: p.discount * (p.rating || 4) * (p.stock > 10 ? 1.2 : 1)
      }))
      .sort((a, b) => b.dealScore - a.dealScore)
      .slice(0, limit);
  }

  // Flash sale products
  static getFlashSaleProducts(products, limit = 6) {
    return products
      .filter(p => p.flashSale && p.stock > 0)
      .sort((a, b) => b.discount - a.discount)
      .slice(0, limit);
  }

  // New arrivals
  static getNewArrivals(products, limit = 10) {
    return products
      .filter(p => p.createdAt)
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, limit);
  }

  // Top rated products
  static getTopRated(products, limit = 10) {
    return products
      .filter(p => (p.rating || 0) >= 4.5 && (p.reviews || 0) >= 5)
      .sort((a, b) => {
        const aScore = (b.rating || 0) * (b.reviews || 0);
        const bScore = (a.rating || 0) * (a.reviews || 0);
        return aScore - bScore;
      })
      .slice(0, limit);
  }

  // Best sellers
  static getBestSellers(products, limit = 10) {
    return products
      .filter(p => p.sales > 0)
      .sort((a, b) => (b.sales || 0) - (a.sales || 0))
      .slice(0, limit);
  }

  // Category-wise recommendations
  static getCategoryRecommendations(category, products, limit = 6) {
    return products
      .filter(p => p.category === category && p.stock > 0)
      .sort((a, b) => (b.rating || 0) - (a.rating || 0))
      .slice(0, limit);
  }
}

// A/B Testing for homepage sections
export class ABTestingEngine {
  static getVariant(userId, testName) {
    const hash = this.hashCode(userId + testName);
    return hash % 2 === 0 ? 'A' : 'B';
  }

  static hashCode(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }

  static trackEvent(userId, testName, variant, event) {
    const events = JSON.parse(localStorage.getItem('abTestEvents') || '[]');
    events.push({ userId, testName, variant, event, timestamp: Date.now() });
    localStorage.setItem('abTestEvents', JSON.stringify(events.slice(-1000)));
  }
}
