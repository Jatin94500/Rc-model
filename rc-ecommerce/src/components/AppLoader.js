import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const AppLoader = () => {
  const [dots, setDots] = useState('');
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const interval = setInterval(() => {
      setDots(prev => prev.length >= 3 ? '' : prev + '.');
    }, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: '#fff',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        style={{ textAlign: 'center' }}
      >
        <motion.img
          src="/logo1.svg"
          alt="Wing Hobbies"
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          style={{
            width: '250px',
            height: 'auto',
            marginBottom: '2rem'
          }}
        />
        
        <motion.div
          style={{
            width: '200px',
            height: '4px',
            background: '#f0f0f0',
            borderRadius: '2px',
            overflow: 'hidden',
            margin: '0 auto'
          }}
        >
          <motion.div
            animate={{
              x: ['-100%', '200%']
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            style={{
              width: '50%',
              height: '100%',
              background: 'linear-gradient(90deg, #ffc107, #ff9800)',
              borderRadius: '2px'
            }}
          />
        </motion.div>

        <motion.p
          style={{
            color: '#999',
            fontSize: '0.95rem',
            marginTop: '1.5rem',
            fontWeight: '500'
          }}
        >
          Loading{dots}
        </motion.p>
      </motion.div>
    </motion.div>
  );
};

export default AppLoader;
