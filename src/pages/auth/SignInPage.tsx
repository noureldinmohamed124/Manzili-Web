import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Mail, Lock, ArrowRight, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { axiosInstance } from '../../api/axiosInstance';
import { useAuthStore } from '../../stores';
import { useTheme } from '../../providers';
import { useLanguage } from '../../providers';
import type { APIRole } from '../../types';

const getSchema = (language: 'ar' | 'en') => z.object({
  email: z.string().email(language === 'ar' ? 'بريد إلكتروني غير صحيح' : 'Invalid email address'),
  password: z.string().min(1, language === 'ar' ? 'كلمة المرور مطلوبة' : 'Password is required'),
});

type FormData = { email: string; password: string; };

const defaultRoutes: Record<string, string> = {
  Buyer: '/home',
  Seller: '/seller/dashboard',
  Admin: '/admin/hub',
  DeliveryAgent: '/delivery',
};

export const SignInPage = () => {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const { resolvedTheme } = useTheme();
  const { language } = useLanguage();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const schema = getSchema(language);
  
  const { register, handleSubmit, formState: { errors }, watch } = useForm<FormData>({
    resolver: zodResolver(schema as any),
  });
  
  const email = watch('email') || '';
  const password = watch('password') || '';
  const isDark = resolvedTheme === 'dark';

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await axiosInstance.post('/auth/login', data);
      const body = res.data?.data || res.data;

      // Check if response indicates failure
      if (!res.data?.success || !body?.accessToken) {
        setError(body?.message || 'البريد الإلكتروني أو كلمة المرور غير صحيحة');
        setIsLoading(false);
        return;
      }

      const { accessToken, refreshToken, role } = body as {
        accessToken: string;
        refreshToken: string;
        role: APIRole;
      };

      setAuth(accessToken, refreshToken, role);

      const payload = JSON.parse(atob(accessToken.split('.')[1]));
      const name = payload.name || payload.fullName || 'مستخدم';
      toast.success(`أهلاً بعودتك، ${name}!`);

      const uiRole = role === 'Provider' ? 'Seller' : role;
      navigate(defaultRoutes[uiRole] || '/home', { replace: true });
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || 'البريد الإلكتروني أو كلمة المرور غير صحيحة';
      setError(errorMessage);
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Header with animated greeting */}
      <div className="text-center">
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.1 }}
          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
          style={{ background: 'linear-gradient(135deg, #DD643C, #ED8E3C)' }}
        >
          <Sparkles className="w-8 h-8 text-white" />
        </motion.div>
        
        <motion.h1 
          className={`text-2xl font-bold mb-2 ${isDark ? 'text-white' : 'text-surface-900'}`}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {language === 'ar' ? 'أهلاً بعودتك! 👋' : 'Welcome Back! 👋'}
        </motion.h1>
        
        <motion.p 
          className={`text-sm ${isDark ? 'text-white/60' : 'text-surface-500'}`}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          {language === 'ar' ? 'سجل دخولك واستمتع بالتجربة' : 'Sign in to continue your journey'}
        </motion.p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Error Animation */}
        <AnimatePresence>
          {error && (
            <motion.div 
              className="p-4 rounded-2xl text-sm flex items-center gap-3"
              style={{ 
                backgroundColor: isDark ? 'rgba(221, 100, 60, 0.2)' : 'rgba(221, 100, 60, 0.1)', 
                border: '1px solid rgba(221, 100, 60, 0.3)', 
                color: '#DD643C' 
              }}
              initial={{ scale: 0.8, opacity: 0, y: -10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: -10 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 0.5 }}
              >
                <Lock className="w-5 h-5 flex-shrink-0" />
              </motion.div>
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Email Field with floating label animation */}
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <div className="relative">
            <motion.label 
              className={`absolute transition-all duration-300 pointer-events-none ${
                focusedField === 'email' || email 
                  ? '-top-2 text-xs bg-white dark:bg-surface-800 px-2' 
                  : 'top-3.5 text-sm'
              } ${
                focusedField === 'email' ? 'text-primary' : isDark ? 'text-white/60' : 'text-surface-400'
              }`}
              style={{ right: '44px' }}
              animate={{
                color: focusedField === 'email' ? '#DD643C' : undefined
              }}
            >
              {language === 'ar' ? 'البريد الإلكتروني' : 'Email Address'}
            </motion.label>
            <div className="relative">
              <div className="absolute right-4 top-1/2 -translate-y-1/2">
                <Mail className={`w-5 h-5 transition-colors ${
                  focusedField === 'email' ? 'text-primary' : isDark ? 'text-white/40' : 'text-surface-400'
                }`} />
              </div>
              <input
                type="email"
                {...register('email')}
                onFocus={() => setFocusedField('email')}
                onBlur={() => setFocusedField(null)}
                className={`w-full px-4 py-3 pr-12 border-[1.5px] rounded-2xl outline-none transition-all duration-300 bg-transparent ${
                  isDark 
                    ? 'text-white border-surface-600 focus:border-primary' 
                    : 'text-surface-900 border-surface-200 focus:border-primary'
                } ${errors.email ? '!border-primary' : ''}`}
                style={{
                  boxShadow: focusedField === 'email' ? '0 0 0 4px rgba(221, 100, 60, 0.1)' : 'none'
                }}
              />
            </div>
          </div>
          <AnimatePresence>
            {errors.email && (
              <motion.p 
                className="mt-1.5 text-xs text-primary flex items-center gap-1"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
              >
                <span className="w-1 h-1 rounded-full bg-primary" />
                {errors.email.message}
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Password Field */}
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <div className="relative">
            <motion.label 
              className={`absolute transition-all duration-300 pointer-events-none ${
                focusedField === 'password' || password 
                  ? '-top-2 text-xs bg-white dark:bg-surface-800 px-2' 
                  : 'top-3.5 text-sm'
              } ${
                focusedField === 'password' ? 'text-primary' : isDark ? 'text-white/60' : 'text-surface-400'
              }`}
              style={{ right: '44px' }}
            >
              {language === 'ar' ? 'كلمة المرور' : 'Password'}
            </motion.label>
            <div className="relative">
              <div className="absolute right-4 top-1/2 -translate-y-1/2">
                <Lock className={`w-5 h-5 transition-colors ${
                  focusedField === 'password' ? 'text-primary' : isDark ? 'text-white/40' : 'text-surface-400'
                }`} />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                {...register('password')}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField(null)}
                className={`w-full px-4 py-3 pr-12 pl-12 border-[1.5px] rounded-2xl outline-none transition-all duration-300 bg-transparent ${
                  isDark 
                    ? 'text-white border-surface-600 focus:border-primary' 
                    : 'text-surface-900 border-surface-200 focus:border-primary'
                } ${errors.password ? '!border-primary' : ''}`}
                style={{
                  boxShadow: focusedField === 'password' ? '0 0 0 4px rgba(221, 100, 60, 0.1)' : 'none'
                }}
              />
              <motion.button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-4 top-1/2 -translate-y-1/2 transition-colors"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                {showPassword ? (
                  <EyeOff className={`w-5 h-5 ${isDark ? 'text-white/60' : 'text-surface-400'}`} />
                ) : (
                  <Eye className={`w-5 h-5 ${isDark ? 'text-white/60' : 'text-surface-400'}`} />
                )}
              </motion.button>
            </div>
          </div>
          <AnimatePresence>
            {errors.password && (
              <motion.p 
                className="mt-1.5 text-xs text-primary flex items-center gap-1"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
              >
                <span className="w-1 h-1 rounded-full bg-primary" />
                {errors.password.message}
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Forgot Password Link */}
        <motion.div 
          className="flex justify-end"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <Link 
            to="/forgot-password" 
            className="text-sm text-primary hover:text-primary-dark transition-colors"
          >
            {language === 'ar' ? 'نسيت كلمة المرور؟' : 'Forgot Password?'}
          </Link>
        </motion.div>

        {/* Submit Button with impressive animation */}
        <motion.button
          type="submit"
          disabled={isLoading}
          className="w-full py-3.5 px-6 font-bold rounded-2xl text-white disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 transition-all relative overflow-hidden group"
          style={{
            background: 'linear-gradient(135deg, #DD643C 0%, #ED8E3C 100%)',
            boxShadow: isDark 
              ? '0 8px 30px rgba(221, 100, 60, 0.4)' 
              : '0 8px 30px rgba(221, 100, 60, 0.3)'
          }}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.7 }}
          whileHover={{ scale: 1.02, boxShadow: isDark 
            ? '0 12px 40px rgba(221, 100, 60, 0.5)' 
            : '0 12px 40px rgba(221, 100, 60, 0.4)'
          }}
          whileTap={{ scale: 0.98 }}
        >
          {/* Button shine effect */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12"
            initial={{ x: '-200%' }}
            whileHover={{ x: '200%' }}
            transition={{ duration: 0.8 }}
          />
          
          {isLoading ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            >
              <Loader2 className="w-5 h-5" />
            </motion.div>
          ) : (
            <>
              <span>{language === 'ar' ? 'تسجيل الدخول' : 'Sign In'}</span>
              <motion.div
                animate={{ x: [0, 4, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <ArrowRight className="w-5 h-5" style={{ transform: language === 'ar' ? 'scaleX(-1)' : 'none' }} />
              </motion.div>
            </>
          )}
        </motion.button>
      </form>

      {/* Sign Up Link */}
      <motion.p 
        className={`text-center text-sm ${isDark ? 'text-white/60' : 'text-surface-500'}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
      >
        {language === 'ar' ? 'ليس لديك حساب؟ ' : "Don't have an account? "}
        <Link 
          to="/signup" 
          className="font-bold text-primary hover:text-primary-dark transition-colors"
        >
          {language === 'ar' ? 'سجل الآن' : 'Sign Up'}
        </Link>
      </motion.p>
    </motion.div>
  );
};
