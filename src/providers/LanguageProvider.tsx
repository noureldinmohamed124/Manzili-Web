import { createContext, useContext, useEffect, useState } from 'react';

type Language = 'ar' | 'en';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  dir: 'rtl' | 'ltr';
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  ar: {
    'app.name': 'منزلي',
    'app.tagline': 'سوق الخدمات المنزلية',
    'nav.home': 'الرئيسية',
    'nav.services': 'الخدمات',
    'nav.orders': 'الطلبات',
    'nav.requests': 'طلباتي',
    'nav.favorites': 'المفضلة',
    'nav.notifications': 'الإشعارات',
    'nav.account': 'حسابي',
    'nav.profile': 'الملف الشخصي',
    'nav.cart': 'السلة',
    'auth.signin': 'تسجيل الدخول',
    'auth.signup': 'إنشاء حساب',
    'auth.email': 'البريد الإلكتروني',
    'auth.password': 'كلمة المرور',
    'auth.fullName': 'الاسم الكامل',
    'auth.forgotPassword': 'نسيت كلمة المرور؟',
    'auth.noAccount': 'ليس لديك حساب؟',
    'auth.hasAccount': 'لديك حساب بالفعل؟',
    'auth.welcomeBack': 'أهلاً بعودتك',
    'auth.createAccount': 'إنشاء حساب جديد',
    'auth.orContinueWith': 'أو أكمل باستخدام',
    'common.search': 'بحث',
    'common.filter': 'فلترة',
    'common.sort': 'ترتيب',
    'common.save': 'حفظ',
    'common.cancel': 'إلغاء',
    'common.delete': 'حذف',
    'common.edit': 'تعديل',
    'common.view': 'عرض',
    'common.loading': 'جاري التحميل...',
    'common.error': 'حدث خطأ',
    'common.success': 'تم بنجاح',
    'common.confirm': 'تأكيد',
    'common.close': 'إغلاق',
    'common.next': 'التالي',
    'common.previous': 'السابق',
    'common.apply': 'تطبيق',
    'common.clear': 'مسح',
    'services.browse': 'تصفح الخدمات',
    'services.popular': 'الأكثر شعبية',
    'services.new': 'جديد',
    'services.discount': 'خصم',
    'orders.myOrders': 'طلباتي',
    'orders.orderDetails': 'تفاصيل الطلب',
    'orders.status.pending': 'قيد الانتظار',
    'orders.status.inProgress': 'جاري التنفيذ',
    'orders.status.completed': 'مكتمل',
    'orders.status.cancelled': 'ملغي',
    'settings.darkMode': 'الوضع المظلم',
    'settings.lightMode': 'الوضع المضيء',
    'settings.language': 'اللغة',
    'settings.theme': 'المظهر',
  },
  en: {
    'app.name': 'Manzili',
    'app.tagline': 'Home Services Marketplace',
    'nav.home': 'Home',
    'nav.services': 'Services',
    'nav.orders': 'Orders',
    'nav.requests': 'My Requests',
    'nav.favorites': 'Favorites',
    'nav.notifications': 'Notifications',
    'nav.account': 'My Account',
    'nav.profile': 'Profile',
    'nav.cart': 'Cart',
    'auth.signin': 'Sign In',
    'auth.signup': 'Sign Up',
    'auth.email': 'Email',
    'auth.password': 'Password',
    'auth.fullName': 'Full Name',
    'auth.forgotPassword': 'Forgot Password?',
    'auth.noAccount': "Don't have an account?",
    'auth.hasAccount': 'Already have an account?',
    'auth.welcomeBack': 'Welcome Back',
    'auth.createAccount': 'Create New Account',
    'auth.orContinueWith': 'Or continue with',
    'common.search': 'Search',
    'common.filter': 'Filter',
    'common.sort': 'Sort',
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.delete': 'Delete',
    'common.edit': 'Edit',
    'common.view': 'View',
    'common.loading': 'Loading...',
    'common.error': 'An error occurred',
    'common.success': 'Success',
    'common.confirm': 'Confirm',
    'common.close': 'Close',
    'common.next': 'Next',
    'common.previous': 'Previous',
    'common.apply': 'Apply',
    'common.clear': 'Clear',
    'services.browse': 'Browse Services',
    'services.popular': 'Popular',
    'services.new': 'New',
    'services.discount': 'Discount',
    'orders.myOrders': 'My Orders',
    'orders.orderDetails': 'Order Details',
    'orders.status.pending': 'Pending',
    'orders.status.inProgress': 'In Progress',
    'orders.status.completed': 'Completed',
    'orders.status.cancelled': 'Cancelled',
    'settings.darkMode': 'Dark Mode',
    'settings.lightMode': 'Light Mode',
    'settings.language': 'Language',
    'settings.theme': 'Theme',
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('language') as Language) || 'ar';
    }
    return 'ar';
  });

  useEffect(() => {
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
    localStorage.setItem('language', language);
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    // Optional: reload to ensure all components pick up the change
    // window.location.reload();
  };

  const toggleLanguage = () => {
    const newLang = language === 'ar' ? 'en' : 'ar';
    setLanguage(newLang);
  };

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider 
      value={{ 
        language, 
        setLanguage, 
        toggleLanguage, 
        dir: language === 'ar' ? 'rtl' : 'ltr',
        t 
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}
