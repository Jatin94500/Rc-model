import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiTruck, FiTag, FiShield } from 'react-icons/fi';
import { getDatabase, ref, onValue } from 'firebase/database';

const AnnouncementBanner = () => {
  const [config, setConfig] = useState(null);

  useEffect(() => {
    const db = getDatabase();
    const unsubscribe = onValue(ref(db, 'mobileHomepage/announcement'), (snapshot) => {
      setConfig(snapshot.val());
    });
    return () => unsubscribe();
  }, []);

  if (!config?.enabled) return null;

  const announcements = [
    { icon: <FiTruck />, text: config.text || 'Free Shipping on Orders Over ₹999' },
    { icon: <FiTag />, text: config.text || 'Use Code: WING20 for 20% Off' },
    { icon: <FiShield />, text: config.text || '100% Secure Payments' }
  ];

  return (
    <div style={{
      background: config.bgColor || 'linear-gradient(90deg, #ffc107, #ff9800)',
      color: config.textColor || '#000',
      padding: '8px 0',
      overflow: 'hidden',
      fontSize: '14px',
      fontWeight: '500'
    }}>
      <motion.div
        animate={{ x: [0, -1000] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
        style={{ display: 'flex', gap: '60px', whiteSpace: 'nowrap' }}
      >
        {[...announcements, ...announcements, ...announcements].map((item, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {item.icon}
            <span>{item.text}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
};

export default AnnouncementBanner;
