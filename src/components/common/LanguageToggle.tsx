import { useLanguage } from '../../providers';
import { motion } from 'framer-motion';
import { Globe } from 'lucide-react';

export function LanguageToggle({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const { language, toggleLanguage } = useLanguage();
  
  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={toggleLanguage}
      className={`${sizeClasses[size]} rounded-2xl flex items-center justify-center font-bold
        bg-gradient-to-br from-primary to-warm text-white shadow-warm`}
      aria-label="Toggle language"
    >
      <motion.div
        initial={false}
        animate={{ rotate: language === 'ar' ? 0 : 360 }}
        transition={{ duration: 0.3 }}
        className="flex items-center gap-1"
      >
        <Globe className="w-4 h-4" />
        <span>{language === 'ar' ? 'EN' : 'عربي'}</span>
      </motion.div>
    </motion.button>
  );
}
