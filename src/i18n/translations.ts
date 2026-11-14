export type SupportedLanguage = 'en' | 'fr' | 'es' | 'ar';

export const TRANSLATIONS: Record<
  SupportedLanguage,
  {
    nav: {
      countries: string;
      services: string;
      pricing: string;
      androidApp: string;
      buyNumber: string;
      signIn: string;
    };
    hero: {
      kicker1: string;
      kicker2: string;
      headline: string;
      subheadline: string;
      quickBuyTitle: string;
      activateBtn: string;
      smartFinderPlaceholder: string;
    };
  }
> = {
  en: {
    nav: {
      countries: 'Countries',
      services: 'Services',
      pricing: 'Pricing',
      androidApp: 'Android App',
      buyNumber: 'Buy Number',
      signIn: 'Sign In',
    },
    hero: {
      kicker1: 'Direct Carrier Interconnects',
      kicker2: '180+ Sovereign Destinations',
      headline: 'Instant virtual numbers for real-time SMS verification.',
      subheadline:
        'Activate non-VoIP carrier phone numbers in seconds. Receive verification codes in real-time with automatic OTP detection and instant refund guarantees.',
      quickBuyTitle: 'Quick Buy Number',
      activateBtn: 'Proceed to Checkout',
      smartFinderPlaceholder: 'Smart Search: e.g. "cheapest WhatsApp" or "Facebook UK"...',
    },
  },
  fr: {
    nav: {
      countries: 'Pays',
      services: 'Services',
      pricing: 'Tarifs',
      androidApp: 'App Android',
      buyNumber: 'Acheter un numéro',
      signIn: 'Connexion',
    },
    hero: {
      kicker1: 'Interconnexions Opérateurs Directes',
      kicker2: '180+ Destinations Souveraines',
      headline: 'Numéros virtuels instantanés pour la vérification SMS en temps réel.',
      subheadline:
        'Activez des numéros mobiles non-VoIP en quelques secondes. Recevez vos codes OTP instantanément avec remboursement automatique garanti.',
      quickBuyTitle: 'Achat Rapide',
      activateBtn: 'Continuer vers le paiement',
      smartFinderPlaceholder: 'Recherche rapide : ex. "WhatsApp moins cher" ou "Facebook"...',
    },
  },
  es: {
    nav: {
      countries: 'Países',
      services: 'Servicios',
      pricing: 'Precios',
      androidApp: 'App Android',
      buyNumber: 'Comprar Número',
      signIn: 'Iniciar Sesión',
    },
    hero: {
      kicker1: 'Interconexión Directa de Operadores',
      kicker2: '180+ Países Disponibles',
      headline: 'Números virtuales instantáneos para verificación por SMS en tiempo real.',
      subheadline:
        'Activa números móviles reales en segundos. Recibe códigos OTP al instante con detección automática y reembolso garantizado.',
      quickBuyTitle: 'Compra Rápida',
      activateBtn: 'Continuar al pago',
      smartFinderPlaceholder: 'Búsqueda rápida: ej. "WhatsApp barato" o "Telegram Alemania"...',
    },
  },
  ar: {
    nav: {
      countries: 'الدول',
      services: 'الخدمات',
      pricing: 'الأسعار',
      androidApp: 'تطبيق أندرويد',
      buyNumber: 'شراء رقم',
      signIn: 'تسجيل الدخول',
    },
    hero: {
      kicker1: 'ربط مباشر مع شركات الاتصالات',
      kicker2: 'أكثر من 180 دولة مدعومة',
      headline: 'أرقام افتراضية فورية للتحقق عبر الرسائل القصيرة في الوقت الفعلي.',
      subheadline:
        'قم بتفعيل أرقام حقيقية غير VoIP في ثوانٍ. استقبل رموز التحقق OTP فوراً مع استرداد تلقائي 100% ومراقبة فورية للرسائل.',
      quickBuyTitle: 'شراء رقم سريع',
      activateBtn: 'المتابعة للدفع',
      smartFinderPlaceholder: 'بحث سريع: مثلاً "أرخص رقم واتساب" أو "تليجرام"...',
    },
  },
};
