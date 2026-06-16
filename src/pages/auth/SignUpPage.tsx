import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, ShoppingCart, Store, Check, User, Mail, Lock, Sparkles, ArrowRight, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { axiosInstance } from '../../api/axiosInstance';
import { useTheme } from '../../providers';
import { useLanguage } from '../../providers';

const getSchema = (language: 'ar' | 'en') => z.object({
  fullName: z.string().min(2, language === 'ar' ? 'الاسم يجب أن يكون حرفين على الأقل' : 'Name must be at least 2 characters'),
  email: z.string().email(language === 'ar' ? 'بريد إلكتروني غير صحيح' : 'Invalid email address'),
  password: z
    .string()
    .min(8, language === 'ar' ? 'كلمة المرور 8 أحرف على الأقل' : 'Password must be at least 8 characters')
    .regex(/[A-Z]/, language === 'ar' ? 'يجب أن تحتوي على حرف كبير' : 'Must contain uppercase letter')
    .regex(/[a-z]/, language === 'ar' ? 'يجب أن تحتوي على حرف صغير' : 'Must contain lowercase letter')
    .regex(/[0-9]/, language === 'ar' ? 'يجب أن تحتوي على رقم' : 'Must contain a number')
    .regex(/[^A-Za-z0-9]/, language === 'ar' ? 'يجب أن تحتوي على رمز خاص' : 'Must contain special character'),
  role: z.union([z.literal('1'), z.literal('2')]),
});

type FormData = { fullName: string; email: string; password: string; role: '1' | '2'; };

export const SignUpPage = () => {
  const navigate = useNavigate();
  const { resolvedTheme } = useTheme();
  const { language } = useLanguage();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  
  const isDark = resolvedTheme === 'dark';
  const schema = getSchema(language);

  const { register, handleSubmit, formState: { errors }, watch, setValue } = useForm<FormData>({
    resolver: zodResolver(schema as any),
    defaultValues: { role: '1' },
  });

  const fullName = watch('fullName') || '';
  const email = watch('email') || '';
  const password = watch('password', '');
  const selectedRole = watch('role');

  const requirements = [
    { label: language === 'ar' ? '8 أحرف على الأقل' : '8+ characters', met: password.length >= 8 },
    { label: language === 'ar' ? 'حرف كبير' : 'Uppercase', met: /[A-Z]/.test(password) },
    { label: language === 'ar' ? 'حرف صغير' : 'Lowercase', met: /[a-z]/.test(password) },
    { label: language === 'ar' ? 'رقم واحد' : 'Number', met: /[0-9]/.test(password) },
    { label: language === 'ar' ? 'رمز خاص' : 'Special char', met: /[^A-Za-z0-9]/.test(password) },
  ];
  const metCount = requirements.filter((r) => r.met).length;

  const strengthColor =
    metCount <= 1 ? '#DD643C' : metCount <= 2 ? '#ED8E3C' : metCount <= 3 ? '#9BA8B4' : '#769E66';
  
  const strengthText = metCount <= 1 ? (language === 'ar' ? 'ضعيفة' : 'Weak') : 
                       metCount <= 3 ? (language === 'ar' ? 'متوسطة' : 'Medium') : 
                       (language === 'ar' ? 'قوية' : 'Strong');

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setEmailError(null);
    try {
      const res = await axiosInstance.post('/auth/register', {
        fullName: data.fullName,
        email: data.email,
        password: data.password,
        role: parseInt(data.role),
      });
      
      if (res.data?.success) {
        toast.success(language === 'ar' ? 'تم إنشاء الحساب! سجّل دخولك الآن.' : 'Account created! Please sign in.');
        navigate('/signin', { replace: true });
      } else {
        throw new Error(res.data?.message || 'Registration failed');
      }
    } catch (err: any) {
      const status = err?.response?.status;
      const msg = err?.response?.data?.message || '';
      if (status === 409 || msg.toLowerCase().includes('exist') || msg.toLowerCase().includes('already')) {
        setEmailError(language === 'ar' ? 'هذا البريد الإلكتروني مسجّل بالفعل' : 'This email is already registered');
      } else {
        toast.error(language === 'ar' ? 'فشل إنشاء الحساب. حاول مجدداً.' : 'Failed to create account. Please try again.');
      }
    } finally {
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
          style={{ background: 'linear-gradient(135deg, #769E66, #6B7B8C)' }}
        >
          <Sparkles className="w-8 h-8 text-white" />
        </motion.div>
        
        <motion.h1 
          className={`text-2xl font-bold mb-2 ${isDark ? 'text-white' : 'text-surface-900'}`}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          {language === 'ar' ? 'إنشاء حساب جديد! ✨' : 'Create Account! ✨'}
        </motion.h1>
        
        <motion.p 
          className={`text-sm ${isDark ? 'text-white/60' : 'text-surface-500'}`}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          {language === 'ar' ? 'انضم إلى مجتمع منزلي اليوم' : 'Join the Manzili community today'}
        </motion.p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {/* Role Selector */}
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <label className={`block text-sm font-medium mb-3 ${isDark ? 'text-white/80' : 'text-heading-700'}`}>
            {language === 'ar' ? 'أريد...' : 'I want to...'}
          </label>
          <div className="grid grid-cols-2 gap-3">
            {[
              { value: '1', icon: ShoppingCart, title: language === 'ar' ? 'طلب خدمات' : 'Order Services', sub: language === 'ar' ? 'تصفّح خدمات منزلية' : 'Browse home services', color: '#DD643C' },
              { value: '2', icon: Store, title: language === 'ar' ? 'تقديم خدمات' : 'Offer Services', sub: language === 'ar' ? 'اعرض خدماتك' : 'Showcase your skills', color: '#769E66' },
            ].map(({ value, icon: Icon, title, sub, color }) => (
              <motion.button
                key={value}
                type="button"
                onClick={() => setValue('role', value as '1' | '2')}
                className={`relative flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${
                  selectedRole === value
                    ? 'border-primary shadow-lg'
                    : isDark ? 'border-surface-600 hover:border-primary/50' : 'border-surface-200 hover:border-primary/50'
                }`}
                style={selectedRole === value ? { 
                  borderColor: color,
                  backgroundColor: isDark ? `${color}15` : `${color}08`
                } : {}}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <motion.div 
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: selectedRole === value ? color : isDark ? 'rgba(255,255,255,0.1)' : '#f1f5f9' }}
                  animate={{ 
                    backgroundColor: selectedRole === value ? color : isDark ? 'rgba(255,255,255,0.1)' : '#f1f5f9'
                  }}
                >
                  <Icon className={`w-5 h-5 ${selectedRole === value ? 'text-white' : isDark ? 'text-white/60' : 'text-surface-500'}`} />
                </motion.div>
                <div className="text-center">
                  <p className={`text-sm font-semibold ${selectedRole === value ? '' : isDark ? 'text-white/80' : 'text-surface-700'}`} style={{ color: selectedRole === value ? color : undefined }}>{title}</p>
                  <p className={`text-xs mt-0.5 ${isDark ? 'text-white/50' : 'text-surface-400'}`}>{sub}</p>
                </div>
                <AnimatePresence>
                  {selectedRole === value && (
                    <motion.div 
                      className="absolute top-2 left-2 w-5 h-5 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: color }}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                    >
                      <Check className="w-3 h-3 text-white" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Full Name Field */}
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <div className="relative">
            <motion.label 
              className={`absolute transition-all duration-300 pointer-events-none ${
                focusedField === 'fullName' || fullName 
                  ? '-top-2 text-xs bg-white dark:bg-surface-800 px-2' 
                  : 'top-3.5 text-sm'
              } ${
                focusedField === 'fullName' ? 'text-primary' : isDark ? 'text-white/60' : 'text-surface-400'
              }`}
              style={{ right: '44px' }}
              animate={{ color: focusedField === 'fullName' ? '#DD643C' : undefined }}
            >
              {language === 'ar' ? 'الاسم الكامل' : 'Full Name'}
            </motion.label>
            <div className="relative">
              <div className="absolute right-4 top-1/2 -translate-y-1/2">
                <User className={`w-5 h-5 transition-colors ${
                  focusedField === 'fullName' ? 'text-primary' : isDark ? 'text-white/40' : 'text-surface-400'
                }`} />
              </div>
              <input
                type="text"
                {...register('fullName')}
                onFocus={() => setFocusedField('fullName')}
                onBlur={() => setFocusedField(null)}
                className={`w-full px-4 py-3 pr-12 border-[1.5px] rounded-2xl outline-none transition-all duration-300 bg-transparent ${
                  isDark 
                    ? 'text-white border-surface-600 focus:border-primary' 
                    : 'text-surface-900 border-surface-200 focus:border-primary'
                } ${errors.fullName ? '!border-primary' : ''}`}
                style={{
                  boxShadow: focusedField === 'fullName' ? '0 0 0 4px rgba(221, 100, 60, 0.1)' : 'none'
                }}
              />
            </div>
          </div>
          <AnimatePresence>
            {errors.fullName && (
              <motion.p 
                className="mt-1.5 text-xs text-primary flex items-center gap-1"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
              >
                <span className="w-1 h-1 rounded-full bg-primary" />
                {errors.fullName.message}
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Email Field */}
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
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
              animate={{ color: focusedField === 'email' ? '#DD643C' : undefined }}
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
                } ${(errors.email || emailError) ? '!border-primary' : ''}`}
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
          <AnimatePresence>
            {emailError && (
              <motion.div 
                className="mt-2 p-3 rounded-xl text-sm flex items-center gap-2"
                style={{ backgroundColor: 'rgba(221, 100, 60, 0.1)', border: '1px solid rgba(221, 100, 60, 0.2)', color: '#DD643C' }}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <Shield className="w-4 h-4" />
                {emailError}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Password Field */}
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.7 }}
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
              animate={{ color: focusedField === 'password' ? '#DD643C' : undefined }}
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
            {password.length > 0 && (
              <motion.div 
                className="mt-3 space-y-2"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                {/* Strength bar */}
                <div className="flex items-center gap-2">
                  <div className="flex-1 flex gap-1">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <motion.div 
                        key={i} 
                        className="h-1.5 flex-1 rounded-full transition-all"
                        style={{ backgroundColor: i < metCount ? strengthColor : isDark ? 'rgba(255,255,255,0.1)' : '#e2e8f0' }}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ delay: i * 0.05 }}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-medium" style={{ color: strengthColor }}>{strengthText}</span>
                </div>
                
                {/* Requirements */}
                <div className="grid grid-cols-2 gap-1.5">
                  {requirements.map((req, i) => (
                    <motion.div 
                      key={req.label} 
                      className="flex items-center gap-1.5 text-xs"
                      style={{ color: req.met ? '#769E66' : isDark ? 'rgba(255,255,255,0.4)' : '#94a3b8' }}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <motion.div
                        className="w-4 h-4 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: req.met ? 'rgba(118, 158, 102, 0.2)' : isDark ? 'rgba(255,255,255,0.05)' : '#f1f5f9' }}
                        animate={{ scale: req.met ? 1 : 0.9 }}
                      >
                        <Check className={`w-3 h-3 ${req.met ? 'opacity-100' : 'opacity-0'}`} />
                      </motion.div>
                      <span className={req.met ? '' : 'line-through opacity-50'}>{req.label}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Submit Button with impressive animation */}
        <motion.button
          type="submit"
          disabled={isLoading}
          className="w-full py-3.5 px-6 font-bold rounded-2xl text-white disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 transition-all relative overflow-hidden group"
          style={{
            background: 'linear-gradient(135deg, #769E66 0%, #6B7B8C 100%)',
            boxShadow: isDark 
              ? '0 8px 30px rgba(118, 158, 102, 0.4)' 
              : '0 8px 30px rgba(118, 158, 102, 0.3)'
          }}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.8 }}
          whileHover={{ scale: 1.02, boxShadow: isDark 
            ? '0 12px 40px rgba(118, 158, 102, 0.5)' 
            : '0 12px 40px rgba(118, 158, 102, 0.4)'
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
              <span>{language === 'ar' ? 'إنشاء الحساب' : 'Create Account'}</span>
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

      {/* Sign In Link */}
      <motion.p 
        className={`text-center text-sm ${isDark ? 'text-white/60' : 'text-surface-500'}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9 }}
      >
        {language === 'ar' ? 'لديك حساب بالفعل؟ ' : 'Already have an account? '}
        <Link 
          to="/signin" 
          className="font-bold hover:text-primary-dark transition-colors"
          style={{ color: '#769E66' }}
        >
          {language === 'ar' ? 'تسجيل الدخول' : 'Sign In'}
        </Link>
      </motion.p>
    </motion.div>
  );
};
