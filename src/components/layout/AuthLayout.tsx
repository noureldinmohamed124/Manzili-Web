import { Outlet, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ThemeToggle, LanguageToggle } from '../common';
import { useTheme } from '../../providers';
import { useLanguage } from '../../providers';
import { Home, Sparkles } from 'lucide-react';

export const AuthLayout = () => {
  const { resolvedTheme } = useTheme();
  const { language } = useLanguage();
  
  const isDark = resolvedTheme === 'dark';

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 relative overflow-hidden transition-all duration-700 ${
      isDark 
        ? 'bg-gradient-to-br from-surface-900 via-surface-800 to-heading-900' 
        : 'bg-gradient-to-br from-heading-100 via-surface-100 to-primary-50'
    }`}>
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Floating Orbs */}
        <motion.div 
          className="absolute -top-20 -left-20 w-[500px] h-[500px] rounded-full"
          style={{ 
            background: isDark 
              ? 'radial-gradient(circle, rgba(221, 100, 60, 0.15) 0%, transparent 70%)' 
              : 'radial-gradient(circle, rgba(221, 100, 60, 0.2) 0%, transparent 70%)'
          }}
          animate={{
            x: [0, 50, 0],
            y: [0, 30, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div 
          className="absolute -bottom-32 -right-20 w-[600px] h-[600px] rounded-full"
          style={{ 
            background: isDark 
              ? 'radial-gradient(circle, rgba(237, 142, 60, 0.1) 0%, transparent 70%)' 
              : 'radial-gradient(circle, rgba(237, 142, 60, 0.15) 0%, transparent 70%)'
          }}
          animate={{
            x: [0, -40, 0],
            y: [0, -50, 0],
            scale: [1, 1.15, 1],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1
          }}
        />
        <motion.div 
          className="absolute top-1/2 left-1/3 w-[400px] h-[400px] rounded-full"
          style={{ 
            background: isDark 
              ? 'radial-gradient(circle, rgba(118, 158, 102, 0.1) 0%, transparent 70%)' 
              : 'radial-gradient(circle, rgba(118, 158, 102, 0.15) 0%, transparent 70%)'
          }}
          animate={{
            x: [0, 60, 0],
            y: [0, -30, 0],
            scale: [1, 1.05, 1],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2
          }}
        />

        {/* Grid Pattern */}
        <div 
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: isDark 
              ? 'linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)'
              : 'linear-gradient(rgba(0,0,0,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.03) 1px, transparent 1px)',
            backgroundSize: '60px 60px'
          }}
        />
      </div>

      {/* Top Navigation */}
      <motion.div 
        className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between z-20"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <Link 
          to="/home" 
          className="flex items-center gap-2 px-4 py-2 rounded-2xl backdrop-blur-sm transition-all"
          style={{ 
            backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.7)',
          }}
        >
          <Home className={`w-4 h-4 ${isDark ? 'text-white/70' : 'text-surface-600'}`} />
          <span className={`text-sm font-medium ${isDark ? 'text-white/70' : 'text-surface-600'}`}>
            {language === 'ar' ? 'الرئيسية' : 'Home'}
          </span>
        </Link>
        
        <div className="flex items-center gap-2">
          <ThemeToggle size="sm" />
          <LanguageToggle size="sm" />
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="w-full max-w-md relative z-10">
        {/* Logo Section */}
        <motion.div 
          className="text-center mb-8"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, type: "spring" }}
        >
          <Link to="/home" className="inline-flex items-center gap-4 group">
            <motion.div 
              className="relative w-16 h-16 rounded-2xl flex items-center justify-center"
              style={{ 
                background: 'linear-gradient(135deg, #DD643C 0%, #ED8E3C 100%)',
                boxShadow: isDark 
                  ? '0 10px 40px rgba(221, 100, 60, 0.4), 0 0 0 4px rgba(221, 100, 60, 0.1)' 
                  : '0 10px 40px rgba(221, 100, 60, 0.3), 0 0 0 4px rgba(221, 100, 60, 0.05)'
              }}
              whileHover={{ scale: 1.05, rotate: 5 }}
              whileTap={{ scale: 0.95 }}
            >
              {/* Glowing effect */}
              <motion.div
                className="absolute inset-0 rounded-2xl"
                style={{ 
                  background: 'linear-gradient(135deg, #DD643C 0%, #ED8E3C 100%)',
                  filter: 'blur(20px)',
                  opacity: 0.5,
                }}
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <span className="relative z-10 text-white font-bold text-3xl">م</span>
            </motion.div>
            <div className="text-left">
              <motion.span 
                className="block font-bold text-3xl"
                style={{ color: isDark ? '#fff' : '#6B7B8C' }}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                {language === 'ar' ? 'منزلي' : 'Manzili'}
              </motion.span>
              <motion.span 
                className={`block text-sm ${isDark ? 'text-white/50' : 'text-surface-500'}`}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                {language === 'ar' ? 'سوق الخدمات المنزلية' : 'Home Services Marketplace'}
              </motion.span>
            </div>
          </Link>
        </motion.div>

        {/* Auth Card */}
        <motion.div 
          className={`rounded-3xl overflow-hidden backdrop-blur-xl transition-all duration-500 ${
            isDark 
              ? 'bg-surface-800/80 border border-white/10' 
              : 'bg-white/90 border border-white/50'
          }`}
          style={{
            boxShadow: isDark 
              ? '0 25px 80px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.05)' 
              : '0 25px 80px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(255, 255, 255, 0.8)'
          }}
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.2, type: "spring" }}
        >
          {/* Card Header with gradient */}
          <div 
            className="h-2 w-full"
            style={{ background: 'linear-gradient(90deg, #DD643C, #ED8E3C, #769E66, #6B7B8C)' }}
          />
          
          <div className="p-8">
            <Outlet />
          </div>
        </motion.div>

        {/* Footer */}
        <motion.p 
          className={`mt-8 text-center text-sm ${isDark ? 'text-white/30' : 'text-surface-400'}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <Sparkles className="inline-block w-3 h-3 mx-1" />
          {language === 'ar' ? '© 2025 منزلي. جميع الحقوق محفوظة.' : '© 2025 Manzili. All rights reserved.'}
        </motion.p>
      </div>
    </div>
  );
};
