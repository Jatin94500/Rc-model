import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../user/context/CartContext';
import { useAuth } from '../../user/context/AuthContext';
import MobileHeader from '../components/MobileHeader';
import MobileProductCard from '../components/MobileProductCard';
import MobileSidebar from '../components/MobileSidebar';
import AuthSheet from '../components/AuthSheet';
import Footer from '../../user/components/Footer';
import { RecommendationEngine } from '../../utils/recommendationEngine';
import toast from '../../utils/toast';
import { getDatabase, ref, onValue } from 'firebase/database';

const MobileHomePageV2 = () => {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [config, setConfig] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showAuthSheet, setShowAuthSheet] = useState(false);

  useEffect(() => {
    const db = getDatabase();
    onValue(ref(db, 'mobileHomepage'), (snapshot) => {
      const data = snapshot.val() || {};
      setConfig(data);
      setSections(data.sections || []);
    });
    onValue(ref(db, 'products'), (snapshot) => {
      const data = snapshot.val() || {};
      setProducts(Object.keys(data).map(id => ({ id, _id: id, ...data[id] })));
      setLoading(false);
    });
    onValue(ref(db, 'categories'), (snapshot) => {
      const data = snapshot.val() || {};
      setCategories(Object.keys(data).map(id => ({ id, ...data[id] })).filter(c => c.enabled).sort((a, b) => (a.order || 0) - (b.order || 0)));
    });
  }, []);

  const handleAddToCart = async (product) => {
    if (!user) { setShowAuthSheet(true); return; }
    await addToCart({ ...product, quantity: 1 });
    toast.success('Added to cart!');
  };

  const getSectionData = (section) => {
    switch (section.type) {
      case 'trending': return RecommendationEngine.getTrendingProducts(products, section.limit || 10);
      case 'deals': return RecommendationEngine.getBestDeals(products, section.limit || 10);
      case 'flashSale': return RecommendationEngine.getFlashSaleProducts(products, section.limit || 6);
      case 'newArrivals': return RecommendationEngine.getNewArrivals(products, section.limit || 10);
      case 'topRated': return RecommendationEngine.getTopRated(products, section.limit || 10);
      case 'bestSellers': return RecommendationEngine.getBestSellers(products, section.limit || 10);
      case 'category': return RecommendationEngine.getCategoryRecommendations(section.categorySlug, products, section.limit || 6);
      case 'personalized':
        const history = JSON.parse(localStorage.getItem('viewedProducts') || '[]');
        return RecommendationEngine.getPersonalizedRecommendations(history, products, section.limit || 10);
      default: return [];
    }
  };

  const renderSection = (section, index) => {
    if (!section.enabled) return null;
    const sectionProducts = getSectionData(section);
    if (sectionProducts.length === 0) return null;
    const isHorizontal = section.layout === 'horizontal';
    return (
      <div key={index} className="bg-white mx-2 mb-2 rounded-3 shadow-sm p-3">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 className="fw-bold mb-0">
            {section.icon && <i className={section.icon + ' me-2'} style={{color: section.iconColor || '#ffc107'}}></i>}
            {section.title}
          </h6>
          {section.viewAllLink && (
            <Link to={section.viewAllLink} className="text-warning fw-bold" style={{fontSize: '0.8rem'}}>
              View All <i className="fas fa-arrow-right ms-1"></i>
            </Link>
          )}
        </div>
        {isHorizontal ? (
          <div className="d-flex gap-2 pb-2" style={{overflowX: 'auto', scrollbarWidth: 'none'}}>
            {sectionProducts.map((product, idx) => (
              <div key={product.id} style={{minWidth: '160px', flex: '0 0 160px'}}>
                <MobileProductCard product={product} onAddToCart={handleAddToCart} index={idx} />
              </div>
            ))}
          </div>
        ) : (
          <div className="row g-2">
            {sectionProducts.map((product, idx) => (
              <div key={product.id} className="col-6">
                <MobileProductCard product={product} onAddToCart={handleAddToCart} index={idx} />
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div style={{paddingTop: '60px', minHeight: '100vh'}} className="d-flex align-items-center justify-content-center">
        <div className="spinner-border text-warning"></div>
      </div>
    );
  }

  return (
    <div style={{paddingTop: '60px', background: '#f1f3f6', minHeight: '100vh'}}>
      <MobileHeader title="Wing Hobbies" onMenuClick={() => setSidebarOpen(true)} isHomePage={true} />
      <MobileSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      {config?.announcement?.enabled && (
        <div className="text-center py-2" style={{background: config.announcement.bgColor || '#ffc107', color: config.announcement.textColor || '#000'}}>
          <small className="fw-bold"><i className="fas fa-bolt me-1"></i>{config.announcement.text}</small>
        </div>
      )}
      {config?.heroBanner?.enabled && (
        <div className="mb-2">
          <Link to={config.heroBanner.link || '/products'}>
            <img src={config.heroBanner.image} className="w-100" alt="Hero" style={{height: '180px', objectFit: 'cover'}} />
          </Link>
        </div>
      )}
      {config?.categoriesSection?.enabled && categories.length > 0 && (
        <div className="bg-white mx-2 mb-2 rounded-3 shadow-sm p-3">
          <h6 className="fw-bold mb-3">Shop by Category</h6>
          <div className="d-flex gap-3 pb-2" style={{overflowX: 'auto', scrollbarWidth: 'none'}}>
            {categories.map(cat => (
              <Link key={cat.id} to={'/products?category=' + cat.slug} className="text-decoration-none text-center" style={{minWidth: '70px'}}>
                <div className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-2 shadow-sm" style={{width: '60px', height: '60px', background: 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)'}}>
                  <i className={(cat.icon || 'fas fa-tag') + ' text-white fs-4'}></i>
                </div>
                <small className="text-dark d-block fw-semibold" style={{fontSize: '0.7rem', lineHeight: '1.1'}}>{cat.name}</small>
              </Link>
            ))}
          </div>
        </div>
      )}
      {sections.filter(s => s.enabled).sort((a, b) => (a.order || 0) - (b.order || 0)).map((section, index) => renderSection(section, index))}
      <Footer />
      <AuthSheet isOpen={showAuthSheet} onClose={() => setShowAuthSheet(false)} />
    </div>
  );
};

export default MobileHomePageV2;
