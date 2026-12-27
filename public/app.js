(() => {
  if (typeof window !== 'undefined') {
  const VOICE_STORAGE_KEY = 'arven_syno_voice_key';
  const SESSION_STORAGE_KEY = 'arven_syno_session';
  const ACCOUNTS_STORAGE_KEY = 'arven_syno_accounts';
  const ORDERS_STORAGE_KEY = 'arven_syno_orders';
  const WAITLIST_STORAGE_KEY = 'arven_syno_hardware_waitlist';
  const ALERT_PREFS_STORAGE_KEY = 'arven_syno_alert_preferences';
  const CART_STORAGE_KEY = 'arven_syno_cart';
  const PLAN_UPDATE_STORAGE_KEY = 'arven_syno_plan_updated';

  const {
    validateIndianMobile,
    validateEmail,
    validatePersonOrShopName,
    validateLocation,
    validateMobileOrEmail,
  } = window.ArvenValidators;

  const VOICE_LABELS = {
    pro: 'SYNO Pro',
    tara: 'SYNO Tara',
    kabir: 'SYNO Kabir',
    ananya: 'SYNO Ananya',
  };

  const PRICING_TABLE = {
    monthly: {
      starter: { amount: '₹99', period: '/mo', numeric: 99, label: 'Monthly' },
      pro: { amount: '₹499', period: '/mo', numeric: 499, label: 'Monthly' },
      vip: { amount: '₹1,499', period: '/mo', numeric: 1499, label: 'Monthly' },
    },
    yearly: {
      starter: { amount: '₹899', period: '/yr', numeric: 899, label: 'Yearly (Save 25%)' },
      pro: { amount: '₹4,499', period: '/yr', numeric: 4499, label: 'Yearly (Save 25%)' },
      vip: { amount: '₹13,499', period: '/yr', numeric: 13499, label: 'Yearly (Save 25%)' },
    },
    lifetime: {
      starter: { amount: '₹1,499', period: 'Lifetime', numeric: 1499, label: 'Lifetime Founder Deal' },
      pro: { amount: '₹7,999', period: 'Lifetime', numeric: 7999, label: 'Lifetime Founder Deal' },
      vip: { amount: '₹24,999', period: 'Lifetime', numeric: 24999, label: 'Lifetime Founder Deal' },
    },
  };

  const UI_TRANSLATIONS = {
    en: {
      'landing.pricing.lead': 'Start with 10 free prompts. Choose a tier below to add it to your cart and review before payment.',
      'nav.home': 'Home', 'nav.studio': 'Studio', 'nav.analytics': 'Analytics', 'nav.shop': 'Shop', 'nav.cart': 'Cart', 'nav.signIn': 'Sign in',
      'prefs.language': 'Language', 'prefs.currency': 'Display currency',
      'hero.title': 'Your business, clearly understood.', 'studio.eyebrow': 'VOICE INTELLIGENCE STUDIO', 'analytics.title': 'Business Brief & Activity', 'landing.steps': 'From business context to a useful brief.', 'landing.capabilities': 'A focused workspace for business thinking.', 'landing.pricing': 'Simple tiers. Clear limits.', 'landing.trust': 'Know what runs live. Know what doesn’t.', 'landing.faq': 'Questions, answered plainly.', 'hardware.eyebrow': 'HARDWARE (UPCOMING)', 'hardware.title': 'SYNO Hardware — Coming Soon',
      'pricing.eyebrow': 'TRANSPARENT BHARAT PRICING', 'pricing.title': 'Simple plans built for every shop counter.', 'pricing.subtitle': 'Start free with 10 voice prompts. Select a plan below to complete verified onboarding & checkout.', 'pricing.compare': 'Compare plans & hardware', 'pricing.popular': 'Most Popular',
      'billing.monthly': 'Monthly', 'billing.yearly': 'Yearly', 'billing.lifetime': 'Lifetime Founder Deal', 'billing.save25': 'Save 25%',
      'plan.starter.name': 'Starter / Solo', 'plan.starter.kicker': 'LOWER TIER', 'plan.starter.description': 'For solo kirana owners & freelancers starting with voice commands.', 'plan.starter.button': 'Choose Starter',
      'plan.pro.name': 'Shop Pro', 'plan.pro.kicker': 'MOST POPULAR', 'plan.pro.description': 'For growing shops that need voice, analytics and control.', 'plan.pro.button': 'Choose Pro',
      'plan.vip.name': 'Business VIP', 'plan.vip.kicker': 'TOP TIER', 'plan.vip.description': 'For multi-counter teams and high-volume businesses.', 'plan.vip.button': 'Choose Business VIP',
      'auth.title': 'Welcome to your voice desk', 'auth.intro': 'Sign in or create an account to unlock live testing. You can also explore the app in demo preview.', 'auth.login': 'Login', 'auth.signUp': 'Sign Up', 'auth.emailOrPhone': 'Email or 10-Digit Mobile', 'auth.password': 'Password', 'auth.signInAction': 'Sign In to ARVEN', 'auth.owner': 'Owner / Full Name', 'auth.shopName': 'Shop / Business Name', 'auth.mobile': '10-Digit Indian Mobile', 'auth.createAccount': 'Create Shop Account', 'auth.guest': 'Continue as Guest (Demo Preview)',
      'legal.terms': 'Terms & Conditions', 'legal.privacy': 'Privacy Policy', 'legal.plans': 'Plans & Billing',
      'checkout.header': 'Checkout', 'checkout.stepShop': '1. Shop Details', 'checkout.stepSummary': '2. Order Summary', 'checkout.stepSetup': '3. WhatsApp Setup', 'checkout.planBilling': 'Plan & Billing', 'checkout.included': 'Included with this tier', 'checkout.orderTier': 'Order tier', 'checkout.ownerShop': 'Owner & Shop', 'checkout.verifiedWhatsapp': 'Verified WhatsApp', 'checkout.categoryLocation': 'Category & Location', 'checkout.voiceLanguage': 'SYNO Voice & Language', 'checkout.promptLimit': 'Prompt Limit', 'checkout.optionalPuck': 'Optional: Reserve SYNO Counter Voice Puck', 'checkout.puckDeposit': 'Priority pre-launch hardware deposit (applied toward ₹2,499 unit)', 'checkout.total': 'Checkout Total', 'checkout.paymentInstructions': 'PAYMENT INSTRUCTIONS',
      'currency.inr': 'Prices and settlement are in INR.', 'currency.loading': 'Loading reference rates…', 'currency.live': 'Approximate display only; final settlement is in INR.', 'currency.cached': 'Using a saved reference rate from {date}; estimate only. Final settlement is in INR.', 'currency.unavailable': 'Live rate unavailable. Prices are shown in INR; final settlement is in INR.',
    },
    hi: {
      'landing.pricing.lead': '10 मुफ़्त प्रॉम्प्ट से शुरू करें। कार्ट में जोड़ने और भुगतान से पहले समीक्षा के लिए नीचे की योजना चुनें।',
      'nav.home': 'होम', 'nav.studio': 'स्टूडियो', 'nav.analytics': 'विश्लेषण', 'nav.shop': 'दुकान', 'nav.cart': 'कार्ट', 'nav.signIn': 'साइन इन',
      'prefs.language': 'भाषा', 'prefs.currency': 'दिखाई जाने वाली मुद्रा',
      'hero.title': 'आपका व्यवसाय, अब साफ़ समझ में।', 'studio.eyebrow': 'वॉइस इंटेलिजेंस स्टूडियो', 'analytics.title': 'व्यवसाय सारांश और गतिविधि', 'landing.steps': 'व्यवसाय की जानकारी से उपयोगी सारांश तक।', 'landing.capabilities': 'व्यवसाय पर सोचने के लिए केंद्रित कार्यक्षेत्र।', 'landing.pricing': 'सरल योजनाएँ। स्पष्ट सीमाएँ।', 'landing.trust': 'जानें क्या सक्रिय है और क्या नहीं।', 'landing.faq': 'सीधे और स्पष्ट जवाब।', 'hardware.eyebrow': 'हार्डवेयर (जल्द आ रहा है)', 'hardware.title': 'SYNO हार्डवेयर — जल्द आ रहा है',
      'pricing.eyebrow': 'पारदर्शी भारत मूल्य', 'pricing.title': 'हर दुकान के लिए सरल योजनाएँ।', 'pricing.subtitle': '10 वॉइस प्रॉम्प्ट मुफ़्त से शुरू करें। सत्यापित सेटअप और चेकआउट के लिए नीचे योजना चुनें।', 'pricing.compare': 'योजनाएँ और हार्डवेयर देखें', 'pricing.popular': 'सबसे लोकप्रिय',
      'billing.monthly': 'मासिक', 'billing.yearly': 'वार्षिक', 'billing.lifetime': 'लाइफ़टाइम फ़ाउंडर ऑफ़र', 'billing.save25': '25% बचत',
      'plan.starter.name': 'स्टार्टर / सोलो', 'plan.starter.kicker': 'शुरुआती योजना', 'plan.starter.description': 'वॉइस कमांड शुरू करने वाले छोटे दुकानदारों और फ़्रीलांसरों के लिए।', 'plan.starter.button': 'स्टार्टर चुनें',
      'plan.pro.name': 'शॉप प्रो', 'plan.pro.kicker': 'सबसे लोकप्रिय', 'plan.pro.description': 'वॉइस, विश्लेषण और नियंत्रण चाहने वाली बढ़ती दुकानों के लिए।', 'plan.pro.button': 'प्रो चुनें',
      'plan.vip.name': 'बिज़नेस वीआईपी', 'plan.vip.kicker': 'उन्नत योजना', 'plan.vip.description': 'कई काउंटर और अधिक काम वाले व्यवसायों के लिए।', 'plan.vip.button': 'बिज़नेस वीआईपी चुनें',
      'auth.title': 'आपकी वॉइस डेस्क में स्वागत है', 'auth.intro': 'लाइव परीक्षण के लिए साइन इन करें या खाता बनाएँ। आप डेमो भी देख सकते हैं।', 'auth.login': 'लॉगिन', 'auth.signUp': 'साइन अप', 'auth.emailOrPhone': 'ईमेल या 10 अंकों का मोबाइल', 'auth.password': 'पासवर्ड', 'auth.signInAction': 'ARVEN में साइन इन करें', 'auth.owner': 'मालिक / पूरा नाम', 'auth.shopName': 'दुकान / व्यवसाय का नाम', 'auth.mobile': '10 अंकों का भारतीय मोबाइल', 'auth.createAccount': 'दुकान का खाता बनाएँ', 'auth.guest': 'अतिथि के रूप में जारी रखें (डेमो)',
      'legal.terms': 'नियम और शर्तें', 'legal.privacy': 'गोपनीयता नीति', 'legal.plans': 'योजनाएँ और बिलिंग',
      'checkout.header': 'चेकआउट', 'checkout.stepShop': '1. दुकान की जानकारी', 'checkout.stepSummary': '2. ऑर्डर सारांश', 'checkout.stepSetup': '3. WhatsApp सेटअप', 'checkout.planBilling': 'योजना और बिलिंग', 'checkout.included': 'इस योजना में शामिल', 'checkout.orderTier': 'ऑर्डर योजना', 'checkout.ownerShop': 'मालिक और दुकान', 'checkout.verifiedWhatsapp': 'सत्यापित WhatsApp', 'checkout.categoryLocation': 'श्रेणी और स्थान', 'checkout.voiceLanguage': 'SYNO आवाज़ और भाषा', 'checkout.promptLimit': 'प्रॉम्प्ट सीमा', 'checkout.optionalPuck': 'वैकल्पिक: SYNO काउंटर वॉइस पक आरक्षित करें', 'checkout.puckDeposit': 'हार्डवेयर जमा (₹2,499 यूनिट में समायोजित)', 'checkout.total': 'चेकआउट कुल', 'checkout.paymentInstructions': 'भुगतान निर्देश',
      'currency.inr': 'कीमत और भुगतान INR में हैं।', 'currency.loading': 'संदर्भ दरें लोड हो रही हैं…', 'currency.live': 'केवल अनुमानित प्रदर्शन; अंतिम भुगतान INR में होगा।', 'currency.cached': '{date} की सहेजी दर से अनुमान; अंतिम भुगतान INR में होगा।', 'currency.unavailable': 'लाइव दर उपलब्ध नहीं। कीमत INR में दिखाई गई है और भुगतान INR में होगा।',
    },
    es: {
      'landing.pricing.lead': 'Empieza con 10 consultas gratis. Elige un plan para añadirlo al carrito y revisarlo antes de pagar.',
      'nav.home': 'Inicio', 'nav.studio': 'Estudio', 'nav.analytics': 'Análisis', 'nav.shop': 'Tienda', 'nav.cart': 'Carrito', 'nav.signIn': 'Iniciar sesión',
      'prefs.language': 'Idioma', 'prefs.currency': 'Moneda de visualización',
      'hero.title': 'Tu negocio, con claridad.', 'studio.eyebrow': 'ESTUDIO DE INTELIGENCIA DE VOZ', 'analytics.title': 'Resumen y actividad del negocio', 'landing.steps': 'Del contexto del negocio a un resumen útil.', 'landing.capabilities': 'Un espacio centrado en pensar en tu negocio.', 'landing.pricing': 'Planes sencillos. Límites claros.', 'landing.trust': 'Qué está activo y qué no.', 'landing.faq': 'Respuestas claras a tus preguntas.', 'hardware.eyebrow': 'HARDWARE (PRÓXIMAMENTE)', 'hardware.title': 'Hardware SYNO — Próximamente',
      'pricing.eyebrow': 'PRECIOS CLAROS', 'pricing.title': 'Planes sencillos para cada tienda.', 'pricing.subtitle': 'Empieza gratis con 10 indicaciones de voz. Elige un plan para completar el registro y el pago verificados.', 'pricing.compare': 'Comparar planes y hardware', 'pricing.popular': 'Más popular',
      'billing.monthly': 'Mensual', 'billing.yearly': 'Anual', 'billing.lifetime': 'Oferta Fundador de por vida', 'billing.save25': 'Ahorra 25%',
      'plan.starter.name': 'Inicial / Solo', 'plan.starter.kicker': 'PLAN INICIAL', 'plan.starter.description': 'Para tiendas pequeñas y autónomos que empiezan con comandos de voz.', 'plan.starter.button': 'Elegir Inicial',
      'plan.pro.name': 'Tienda Pro', 'plan.pro.kicker': 'MÁS POPULAR', 'plan.pro.description': 'Para tiendas en crecimiento que necesitan voz, análisis y control.', 'plan.pro.button': 'Elegir Pro',
      'plan.vip.name': 'Empresa VIP', 'plan.vip.kicker': 'PLAN AVANZADO', 'plan.vip.description': 'Para equipos con varios mostradores y negocios de gran volumen.', 'plan.vip.button': 'Elegir Empresa VIP',
      'auth.title': 'Bienvenido a tu escritorio de voz', 'auth.intro': 'Inicia sesión o crea una cuenta para activar las pruebas. También puedes explorar la vista de demostración.', 'auth.login': 'Iniciar sesión', 'auth.signUp': 'Registrarse', 'auth.emailOrPhone': 'Correo o móvil de 10 dígitos', 'auth.password': 'Contraseña', 'auth.signInAction': 'Entrar en ARVEN', 'auth.owner': 'Propietario / Nombre completo', 'auth.shopName': 'Nombre de la tienda / negocio', 'auth.mobile': 'Móvil indio de 10 dígitos', 'auth.createAccount': 'Crear cuenta de tienda', 'auth.guest': 'Continuar como invitado (demo)',
      'legal.terms': 'Términos y condiciones', 'legal.privacy': 'Política de privacidad', 'legal.plans': 'Planes y facturación',
      'checkout.header': 'Pago', 'checkout.stepShop': '1. Datos de la tienda', 'checkout.stepSummary': '2. Resumen del pedido', 'checkout.stepSetup': '3. Configuración de WhatsApp', 'checkout.planBilling': 'Plan y facturación', 'checkout.included': 'Incluido en este plan', 'checkout.orderTier': 'Plan del pedido', 'checkout.ownerShop': 'Propietario y tienda', 'checkout.verifiedWhatsapp': 'WhatsApp verificado', 'checkout.categoryLocation': 'Categoría y ubicación', 'checkout.voiceLanguage': 'Voz e idioma de SYNO', 'checkout.promptLimit': 'Límite de indicaciones', 'checkout.optionalPuck': 'Opcional: reservar SYNO Counter Voice Puck', 'checkout.puckDeposit': 'Depósito prioritario de hardware (se descuenta de la unidad de ₹2.499)', 'checkout.total': 'Total del pedido', 'checkout.paymentInstructions': 'INSTRUCCIONES DE PAGO',
      'currency.inr': 'Los precios y el pago final son en INR.', 'currency.loading': 'Cargando tasas de referencia…', 'currency.live': 'Importe aproximado; el pago final será en INR.', 'currency.cached': 'Estimación con una tasa guardada del {date}; el pago final será en INR.', 'currency.unavailable': 'Tasa en vivo no disponible. Se muestran INR y el pago final será en INR.',
    },
    fr: {
      'landing.pricing.lead': 'Commencez avec 10 requêtes gratuites. Choisissez une offre, ajoutez-la au panier et vérifiez-la avant le paiement.',
      'nav.home': 'Accueil', 'nav.studio': 'Studio', 'nav.analytics': 'Analyses', 'nav.shop': 'Boutique', 'nav.cart': 'Panier', 'nav.signIn': 'Connexion',
      'prefs.language': 'Langue', 'prefs.currency': 'Devise affichée',
      'hero.title': 'Votre activité, en toute clarté.', 'studio.eyebrow': 'STUDIO D’INTELLIGENCE VOCALE', 'analytics.title': 'Résumé et activité du commerce', 'landing.steps': 'Du contexte commercial à un résumé utile.', 'landing.capabilities': 'Un espace dédié à la réflexion sur votre activité.', 'landing.pricing': 'Des offres simples. Des limites claires.', 'landing.trust': 'Ce qui est actif, et ce qui ne l’est pas.', 'landing.faq': 'Des réponses claires à vos questions.', 'hardware.eyebrow': 'MATÉRIEL (À VENIR)', 'hardware.title': 'Matériel SYNO — Bientôt disponible',
      'pricing.eyebrow': 'TARIFS TRANSPARENTS', 'pricing.title': 'Des offres simples pour chaque commerce.', 'pricing.subtitle': 'Commencez gratuitement avec 10 requêtes vocales. Choisissez une offre pour terminer la configuration et le paiement vérifiés.', 'pricing.compare': 'Comparer les offres et le matériel', 'pricing.popular': 'Le plus populaire',
      'billing.monthly': 'Mensuel', 'billing.yearly': 'Annuel', 'billing.lifetime': 'Offre Fondateur à vie', 'billing.save25': 'Économisez 25 %',
      'plan.starter.name': 'Starter / Solo', 'plan.starter.kicker': 'OFFRE DE BASE', 'plan.starter.description': 'Pour les petits commerces et indépendants qui débutent avec la voix.', 'plan.starter.button': 'Choisir Starter',
      'plan.pro.name': 'Shop Pro', 'plan.pro.kicker': 'LE PLUS POPULAIRE', 'plan.pro.description': 'Pour les commerces en croissance qui veulent voix, analyses et contrôle.', 'plan.pro.button': 'Choisir Pro',
      'plan.vip.name': 'Business VIP', 'plan.vip.kicker': 'OFFRE AVANCÉE', 'plan.vip.description': 'Pour les équipes multi-comptoirs et les entreprises à fort volume.', 'plan.vip.button': 'Choisir Business VIP',
      'auth.title': 'Bienvenue sur votre bureau vocal', 'auth.intro': 'Connectez-vous ou créez un compte pour activer les essais. Vous pouvez aussi découvrir la démo.', 'auth.login': 'Connexion', 'auth.signUp': 'Créer un compte', 'auth.emailOrPhone': 'E-mail ou mobile à 10 chiffres', 'auth.password': 'Mot de passe', 'auth.signInAction': 'Se connecter à ARVEN', 'auth.owner': 'Responsable / Nom complet', 'auth.shopName': 'Nom du commerce', 'auth.mobile': 'Mobile indien à 10 chiffres', 'auth.createAccount': 'Créer le compte commerce', 'auth.guest': 'Continuer en invité (démo)',
      'legal.terms': 'Conditions générales', 'legal.privacy': 'Politique de confidentialité', 'legal.plans': 'Offres et facturation',
      'checkout.header': 'Paiement', 'checkout.stepShop': '1. Détails du commerce', 'checkout.stepSummary': '2. Récapitulatif', 'checkout.stepSetup': '3. Configuration WhatsApp', 'checkout.planBilling': 'Offre et facturation', 'checkout.included': 'Inclus dans cette offre', 'checkout.orderTier': 'Offre commandée', 'checkout.ownerShop': 'Responsable et commerce', 'checkout.verifiedWhatsapp': 'WhatsApp vérifié', 'checkout.categoryLocation': 'Catégorie et lieu', 'checkout.voiceLanguage': 'Voix et langue SYNO', 'checkout.promptLimit': 'Limite de requêtes', 'checkout.optionalPuck': 'En option : réserver le SYNO Counter Voice Puck', 'checkout.puckDeposit': 'Dépôt matériel prioritaire (déduit de l’unité à ₹2 499)', 'checkout.total': 'Total de la commande', 'checkout.paymentInstructions': 'INSTRUCTIONS DE PAIEMENT',
      'currency.inr': 'Prix et règlement en INR.', 'currency.loading': 'Chargement des taux de référence…', 'currency.live': 'Affichage indicatif ; le règlement final est en INR.', 'currency.cached': 'Estimation basée sur un taux enregistré le {date} ; règlement final en INR.', 'currency.unavailable': 'Taux en direct indisponible. Prix affichés en INR ; règlement final en INR.',
    },
    ja: {
      'landing.pricing.lead': '無料プロンプト10件から開始。プランを選んでカートに追加し、お支払い前に確認できます。',
      'nav.home': 'ホーム', 'nav.studio': 'スタジオ', 'nav.analytics': '分析', 'nav.shop': 'ショップ', 'nav.cart': 'カート', 'nav.signIn': 'ログイン',
      'prefs.language': '言語', 'prefs.currency': '表示通貨',
      'hero.title': 'ビジネスを、明確に理解。', 'studio.eyebrow': '音声インテリジェンススタジオ', 'analytics.title': 'ビジネス概要と利用状況', 'landing.steps': 'ビジネス情報から役立つ概要へ。', 'landing.capabilities': 'ビジネスを考えるための専用ワークスペース。', 'landing.pricing': 'シンプルなプラン。明確な上限。', 'landing.trust': '稼働中の機能を明確に。', 'landing.faq': 'よくある質問に明快に回答。', 'hardware.eyebrow': 'ハードウェア（近日公開）', 'hardware.title': 'SYNOハードウェア — 近日公開',
      'pricing.eyebrow': '明瞭な料金', 'pricing.title': '店舗ごとに選べるシンプルなプラン。', 'pricing.subtitle': '音声プロンプト10回を無料で開始。プランを選んで確認済みの設定とチェックアウトへ進みます。', 'pricing.compare': 'プランとハードウェアを比較', 'pricing.popular': '人気',
      'billing.monthly': '月額', 'billing.yearly': '年額', 'billing.lifetime': '創業者向け買い切りプラン', 'billing.save25': '25%割引',
      'plan.starter.name': 'スターター / ソロ', 'plan.starter.kicker': '基本プラン', 'plan.starter.description': '音声コマンドを始める小規模店舗や個人事業主向け。', 'plan.starter.button': 'スターターを選択',
      'plan.pro.name': 'ショップ プロ', 'plan.pro.kicker': '人気プラン', 'plan.pro.description': '音声、分析、管理機能が必要な成長中の店舗向け。', 'plan.pro.button': 'プロを選択',
      'plan.vip.name': 'ビジネス VIP', 'plan.vip.kicker': '上位プラン', 'plan.vip.description': '複数カウンターや大規模な事業向け。', 'plan.vip.button': 'ビジネス VIPを選択',
      'auth.title': 'ボイスデスクへようこそ', 'auth.intro': 'ログインまたはアカウントを作成してライブテストを利用できます。デモもお試しいただけます。', 'auth.login': 'ログイン', 'auth.signUp': '新規登録', 'auth.emailOrPhone': 'メールまたは10桁の携帯番号', 'auth.password': 'パスワード', 'auth.signInAction': 'ARVENにログイン', 'auth.owner': 'オーナー／氏名', 'auth.shopName': '店舗／事業名', 'auth.mobile': 'インドの10桁携帯番号', 'auth.createAccount': '店舗アカウントを作成', 'auth.guest': 'ゲストとして続ける（デモ）',
      'legal.terms': '利用規約', 'legal.privacy': 'プライバシーポリシー', 'legal.plans': 'プランと請求',
      'checkout.header': 'チェックアウト', 'checkout.stepShop': '1. 店舗情報', 'checkout.stepSummary': '2. 注文内容', 'checkout.stepSetup': '3. WhatsApp設定', 'checkout.planBilling': 'プランと請求', 'checkout.included': 'プランに含まれる内容', 'checkout.orderTier': '注文プラン', 'checkout.ownerShop': 'オーナーと店舗', 'checkout.verifiedWhatsapp': '確認済みWhatsApp', 'checkout.categoryLocation': '業種と場所', 'checkout.voiceLanguage': 'SYNOの音声と言語', 'checkout.promptLimit': 'プロンプト上限', 'checkout.optionalPuck': 'オプション：SYNO Counter Voice Puckを予約', 'checkout.puckDeposit': '優先ハードウェア予約金（₹2,499の本体価格に充当）', 'checkout.total': '注文合計', 'checkout.paymentInstructions': 'お支払い方法',
      'currency.inr': '価格と決済はINRです。', 'currency.loading': '参考レートを読み込み中…', 'currency.live': '参考表示です。最終決済はINRです。', 'currency.cached': '{date}時点の保存レートによる概算です。最終決済はINRです。', 'currency.unavailable': '現在レートを取得できません。INRで表示し、最終決済もINRです。',
    },
  };

  const PRICING_COPY_TRANSLATIONS = {
    en: {
      'plan.starter.feature.1': 'Basic “Hey Syno” voice & text commands', 'plan.starter.feature.2': 'English, Hindi & Hinglish reply drafts', 'plan.starter.feature.3': 'Daily morning task & order summary',
      'plan.pro.feature.1': 'Missed-call WhatsApp auto-replies (24×7)', 'plan.pro.feature.2': 'Hinglish order-to-bill parser from voice notes', 'plan.pro.feature.3': 'Automated 9 PM Daily Hisab & udhaar log',
      'plan.vip.feature.1': 'Priority support (WhatsApp, Gmail, SMS & calling: Phase 2)', 'plan.vip.feature.2': 'Leak Analytics & 1-click deal recovery', 'plan.vip.feature.3': 'Dedicated 1-on-1 onboarding support',
      'landing.plan.starter.description': 'For solo shop owners and freelancers beginning with voice prompts.', 'landing.plan.pro.description': 'For busy retail counters, clinics, coaching desks, and operators.', 'landing.plan.vip.description': 'For multi-counter teams, wholesalers, and active founders.',
      'landing.plan.starter.feature.1': '100 prompts included', 'landing.plan.starter.feature.2': 'English, Hindi & Hinglish voice/text', 'landing.plan.starter.feature.3': '4 ElevenLabs studio voices',
      'landing.plan.pro.feature.1': '500 prompts included', 'landing.plan.pro.feature.2': 'Voice alerts & preference controls', 'landing.plan.pro.feature.3': 'Guided onboarding (WhatsApp automation: Phase 2)',
      'landing.plan.vip.feature.1': 'Unlimited prompts', 'landing.plan.vip.feature.2': 'Priority support (WhatsApp, Gmail, SMS & calling: Phase 2)', 'landing.plan.vip.feature.3': '1-on-1 onboarding setup support',
    },
    hi: {
      'plan.starter.feature.1': 'बुनियादी “Hey Syno” वॉइस और टेक्स्ट कमांड', 'plan.starter.feature.2': 'अंग्रेज़ी, हिंदी और हिंग्लिश जवाब के ड्राफ़्ट', 'plan.starter.feature.3': 'सुबह के काम और ऑर्डर का दैनिक सारांश',
      'plan.pro.feature.1': 'मिस्ड कॉल पर WhatsApp के ऑटो-जवाब (24×7)', 'plan.pro.feature.2': 'वॉइस नोट से हिंग्लिश ऑर्डर-बिल पार्सर', 'plan.pro.feature.3': 'रात 9 बजे का दैनिक हिसाब और उधार लॉग',
      'plan.vip.feature.1': 'प्राथमिकता सहायता (WhatsApp, Gmail, SMS और कॉल: चरण 2)', 'plan.vip.feature.2': 'लीक एनालिटिक्स और एक-क्लिक डील रिकवरी', 'plan.vip.feature.3': 'समर्पित व्यक्तिगत ऑनबोर्डिंग सहायता',
      'landing.plan.starter.description': 'वॉइस प्रॉम्प्ट शुरू करने वाले दुकानदारों और फ्रीलांसरों के लिए।', 'landing.plan.pro.description': 'व्यस्त दुकानों, क्लिनिक और कोचिंग डेस्क के लिए।', 'landing.plan.vip.description': 'कई काउंटर वाली टीमों, थोक विक्रेताओं और संस्थापकों के लिए।',
      'landing.plan.starter.feature.1': '100 प्रॉम्प्ट शामिल', 'landing.plan.starter.feature.2': 'अंग्रेज़ी, हिंदी और हिंग्लिश वॉइस/टेक्स्ट', 'landing.plan.starter.feature.3': '4 ElevenLabs स्टूडियो आवाज़ें',
      'landing.plan.pro.feature.1': '500 प्रॉम्प्ट शामिल', 'landing.plan.pro.feature.2': 'वॉइस अलर्ट और पसंद के नियंत्रण', 'landing.plan.pro.feature.3': 'गाइडेड ऑनबोर्डिंग (WhatsApp ऑटोमेशन: चरण 2)',
      'landing.plan.vip.feature.1': 'असीमित प्रॉम्प्ट', 'landing.plan.vip.feature.2': 'प्राथमिकता सहायता (WhatsApp, Gmail, SMS और कॉल: चरण 2)', 'landing.plan.vip.feature.3': 'व्यक्तिगत ऑनबोर्डिंग सेटअप सहायता',
    },
    es: {
      'plan.starter.feature.1': 'Comandos básicos de voz y texto “Hey Syno”', 'plan.starter.feature.2': 'Borradores de respuesta en inglés, hindi e hinglish', 'plan.starter.feature.3': 'Resumen diario de tareas y pedidos por la mañana',
      'plan.pro.feature.1': 'Respuestas automáticas de WhatsApp a llamadas perdidas (24×7)', 'plan.pro.feature.2': 'Conversión de notas de voz hinglish a pedidos y facturas', 'plan.pro.feature.3': 'Registro diario de cuentas y crédito a las 21:00',
      'plan.vip.feature.1': 'Soporte prioritario (WhatsApp, Gmail, SMS y llamadas: fase 2)', 'plan.vip.feature.2': 'Analítica de fugas y recuperación de ofertas con un clic', 'plan.vip.feature.3': 'Acompañamiento de incorporación individual',
      'landing.plan.starter.description': 'Para tiendas pequeñas y profesionales independientes que empiezan con voz.', 'landing.plan.pro.description': 'Para comercios, clínicas y centros de formación con mucho movimiento.', 'landing.plan.vip.description': 'Para equipos con varios mostradores, mayoristas y fundadores.',
      'landing.plan.starter.feature.1': 'Incluye 100 consultas', 'landing.plan.starter.feature.2': 'Voz y texto en inglés, hindi e hinglish', 'landing.plan.starter.feature.3': '4 voces de estudio ElevenLabs',
      'landing.plan.pro.feature.1': 'Incluye 500 consultas', 'landing.plan.pro.feature.2': 'Alertas de voz y controles de preferencias', 'landing.plan.pro.feature.3': 'Incorporación guiada (automatización WhatsApp: fase 2)',
      'landing.plan.vip.feature.1': 'Consultas ilimitadas', 'landing.plan.vip.feature.2': 'Soporte prioritario (WhatsApp, Gmail, SMS y llamadas: fase 2)', 'landing.plan.vip.feature.3': 'Ayuda individual para la configuración inicial',
    },
    fr: {
      'plan.starter.feature.1': 'Commandes vocales et texte « Hey Syno » de base', 'plan.starter.feature.2': 'Brouillons de réponse en anglais, hindi et hinglish', 'plan.starter.feature.3': 'Résumé quotidien des tâches et commandes du matin',
      'plan.pro.feature.1': 'Réponses WhatsApp automatiques aux appels manqués (24 h/24)', 'plan.pro.feature.2': 'Conversion des notes vocales hinglish en commandes et factures', 'plan.pro.feature.3': 'Journal quotidien des comptes et crédits à 21 h',
      'plan.vip.feature.1': 'Assistance prioritaire (WhatsApp, Gmail, SMS et appels : phase 2)', 'plan.vip.feature.2': 'Analyse des pertes et récupération des offres en un clic', 'plan.vip.feature.3': 'Accompagnement individuel dédié',
      'landing.plan.starter.description': 'Pour les petits commerces et indépendants qui débutent avec la voix.', 'landing.plan.pro.description': 'Pour les commerces, cliniques et centres de formation très actifs.', 'landing.plan.vip.description': 'Pour les équipes à plusieurs comptoirs, grossistes et fondateurs.',
      'landing.plan.starter.feature.1': '100 requêtes incluses', 'landing.plan.starter.feature.2': 'Voix et texte en anglais, hindi et hinglish', 'landing.plan.starter.feature.3': '4 voix de studio ElevenLabs',
      'landing.plan.pro.feature.1': '500 requêtes incluses', 'landing.plan.pro.feature.2': 'Alertes vocales et réglages des préférences', 'landing.plan.pro.feature.3': 'Accompagnement guidé (automatisation WhatsApp : phase 2)',
      'landing.plan.vip.feature.1': 'Requêtes illimitées', 'landing.plan.vip.feature.2': 'Assistance prioritaire (WhatsApp, Gmail, SMS et appels : phase 2)', 'landing.plan.vip.feature.3': 'Aide individuelle à la configuration',
    },
    ja: {
      'plan.starter.feature.1': '基本的な「Hey Syno」音声・テキスト操作', 'plan.starter.feature.2': '英語、ヒンディー語、ヒングリッシュの返信案', 'plan.starter.feature.3': '毎朝のタスクと注文の概要',
      'plan.pro.feature.1': '不在着信へのWhatsApp自動返信（24時間）', 'plan.pro.feature.2': '音声メモから注文・請求書への変換', 'plan.pro.feature.3': '毎日21時の売上・掛売り記録',
      'plan.vip.feature.1': '優先サポート（WhatsApp、Gmail、SMS、通話：フェーズ2）', 'plan.vip.feature.2': '漏れ分析とワンクリック案件回収', 'plan.vip.feature.3': '専任の個別導入サポート',
      'landing.plan.starter.description': '音声プロンプトを始める個人店やフリーランス向け。', 'landing.plan.pro.description': '忙しい小売店、クリニック、スクール向け。', 'landing.plan.vip.description': '複数カウンターのチーム、卸売業者、創業者向け。',
      'landing.plan.starter.feature.1': '100件のプロンプトを含む', 'landing.plan.starter.feature.2': '英語、ヒンディー語、ヒングリッシュの音声・テキスト', 'landing.plan.starter.feature.3': 'ElevenLabsスタジオ音声4種類',
      'landing.plan.pro.feature.1': '500件のプロンプトを含む', 'landing.plan.pro.feature.2': '音声通知と設定管理', 'landing.plan.pro.feature.3': '導入ガイド（WhatsApp自動化：フェーズ2）',
      'landing.plan.vip.feature.1': 'プロンプト無制限', 'landing.plan.vip.feature.2': '優先サポート（WhatsApp、Gmail、SMS、通話：フェーズ2）', 'landing.plan.vip.feature.3': '個別の導入設定サポート',
    },
  };

  Object.entries(PRICING_COPY_TRANSLATIONS).forEach(([language, entries]) => {
    Object.assign(UI_TRANSLATIONS[language], entries);
  });

  const LAUNCH_COPY_TRANSLATIONS = {
    en: {
      'launch.offer': 'Launch Offer: First 50 users get Shop Pro Yearly FREE · First 150 customers get 50% OFF all Monthly & Yearly plans (Lifetime excluded).',
      'launch.discount': '50% Launch Off (First 150)',
    },
    hi: {
      'launch.offer': 'लॉन्च ऑफ़र: पहले 50 यूज़र्स को Shop Pro Yearly मुफ़्त · पहले 150 ग्राहकों को Monthly और Yearly प्लान पर 50% छूट (Lifetime शामिल नहीं)।',
      'launch.discount': '50% लॉन्च छूट (पहले 150)',
    },
    es: {
      'launch.offer': 'Oferta de lanzamiento: los primeros 50 usuarios reciben Shop Pro anual GRATIS · los primeros 150 clientes obtienen 50% de descuento en planes mensuales y anuales (Lifetime excluido).',
      'launch.discount': '50% de descuento (primeros 150)',
    },
    fr: {
      'launch.offer': 'Offre de lancement : les 50 premiers utilisateurs reçoivent Shop Pro annuel GRATUITEMENT · les 150 premiers clients ont 50 % de réduction sur les offres mensuelles et annuelles (Lifetime exclu).',
      'launch.discount': '50 % de réduction (150 premiers)',
    },
    ja: {
      'launch.offer': '開始特典：先着50名様はShop Pro年間プラン無料 · 先着150名様は月間・年間プランが50%割引（Lifetimeは対象外）。',
      'launch.discount': '50%割引（先着150名）',
    },
  };

  Object.entries(LAUNCH_COPY_TRANSLATIONS).forEach(([language, entries]) => {
    Object.assign(UI_TRANSLATIONS[language], entries);
  });

  Object.values(UI_TRANSLATIONS).forEach((dictionary) => {
    dictionary['hardware.eyebrow'] = 'Planned · Hardware Incoming';
    dictionary['hardware.title'] = 'SYNO Hardware';
  });

  UI_TRANSLATIONS.hinglish = {
    ...UI_TRANSLATIONS.en,
    'landing.pricing.lead': '10 free prompts se start karein. Plan choose karke cart mein add karein aur payment se pehle review karein.',
    'nav.home': 'Home', 'nav.analytics': 'Analytics', 'nav.shop': 'Shop', 'nav.cart': 'Cart', 'nav.signIn': 'Sign in',
    'prefs.language': 'Language', 'prefs.currency': 'Display currency',
    'hero.title': 'Aapka business, ab clearly samjha gaya.',
    'analytics.title': 'Business Brief aur Activity',
    'landing.steps': 'Business context se useful brief tak.',
    'landing.capabilities': 'Business thinking ke liye focused workspace.',
    'landing.pricing': 'Simple plans. Clear limits.',
    'landing.trust': 'Kya live hai aur kya nahi, clearly jaanein.',
    'landing.faq': 'Aapke sawaal, seedhe jawaab.',
    'pricing.eyebrow': 'CLEAR BHARAT PRICING',
    'pricing.title': 'Har shop counter ke liye simple plans.',
    'pricing.subtitle': '10 free voice prompts se start karein. Verified onboarding aur checkout ke liye plan select karein.',
    'pricing.compare': 'Plans aur hardware compare karein', 'pricing.popular': 'Sabse popular',
    'billing.monthly': 'Monthly', 'billing.yearly': 'Yearly', 'billing.lifetime': 'Lifetime Founder Deal', 'billing.save25': '25% bachat',
    'plan.starter.kicker': 'STARTER PLAN', 'plan.starter.description': 'Solo shop owners aur freelancers ke liye jo voice prompts se shuru kar rahe hain.', 'plan.starter.button': 'Starter chunein',
    'plan.pro.kicker': 'MOST POPULAR', 'plan.pro.description': 'Growing shops ke liye jinhe voice, analytics aur control chahiye.', 'plan.pro.button': 'Pro chunein',
    'plan.vip.kicker': 'TOP TIER', 'plan.vip.description': 'Multi-counter teams aur high-volume businesses ke liye.', 'plan.vip.button': 'Business VIP chunein',
    'plan.starter.feature.1': '100 prompts included', 'plan.starter.feature.2': 'English, Hindi aur Hinglish voice/text', 'plan.starter.feature.3': '4 ElevenLabs studio voices',
    'plan.pro.feature.1': '500 prompts included', 'plan.pro.feature.2': 'Voice alerts aur preference controls', 'plan.pro.feature.3': 'Guided onboarding (WhatsApp automation: Phase 2)',
    'plan.vip.feature.1': 'Unlimited prompts', 'plan.vip.feature.2': 'Priority support (WhatsApp, Gmail, SMS aur calling: Phase 2)', 'plan.vip.feature.3': '1-on-1 onboarding setup support',
    'landing.plan.starter.description': 'Solo shop owners aur freelancers ke liye jo voice prompts se shuru kar rahe hain.',
    'landing.plan.pro.description': 'Growing shops ke liye jinhe voice, analytics aur control chahiye.',
    'landing.plan.vip.description': 'Multi-counter teams aur high-volume businesses ke liye.',
    'landing.plan.starter.feature.1': '100 prompts included', 'landing.plan.starter.feature.2': 'English, Hindi aur Hinglish voice/text', 'landing.plan.starter.feature.3': '4 ElevenLabs studio voices',
    'landing.plan.pro.feature.1': '500 prompts included', 'landing.plan.pro.feature.2': 'Voice alerts aur preference controls', 'landing.plan.pro.feature.3': 'Guided onboarding (WhatsApp automation: Phase 2)',
    'landing.plan.vip.feature.1': 'Unlimited prompts', 'landing.plan.vip.feature.2': 'Priority support (WhatsApp, Gmail, SMS aur calling: Phase 2)', 'landing.plan.vip.feature.3': '1-on-1 onboarding setup support',
    'auth.title': 'Aapke voice desk mein welcome', 'auth.intro': 'Live access ke liye sign in karein ya account banayein. Demo preview bhi explore kar sakte hain.',
    'auth.login': 'Login', 'auth.signUp': 'Sign Up', 'auth.emailOrPhone': 'Email ya 10-digit mobile', 'auth.password': 'Password',
    'auth.signInAction': 'ARVEN mein sign in karein', 'auth.owner': 'Owner ka naam', 'auth.shopName': 'Shop / business ka naam',
    'auth.mobile': '10-digit Indian mobile', 'auth.createAccount': 'Shop account banayein', 'auth.guest': 'Guest demo ke roop mein continue karein',
    'checkout.header': 'Checkout', 'checkout.stepShop': '1. Shop details', 'checkout.stepSummary': '2. Order summary',
    'checkout.stepSetup': '3. WhatsApp setup', 'checkout.planBilling': 'Plan aur billing', 'checkout.included': 'Is tier mein included',
    'checkout.orderTier': 'Order tier', 'checkout.ownerShop': 'Owner aur shop', 'checkout.verifiedWhatsapp': 'Verified WhatsApp',
    'checkout.categoryLocation': 'Category aur location', 'checkout.voiceLanguage': 'SYNO voice aur language',
    'checkout.promptLimit': 'Prompt limit', 'checkout.total': 'Checkout total', 'checkout.paymentInstructions': 'PAYMENT INSTRUCTIONS',
    'launch.offer': 'Launch Offer: Pehle 50 users ko Shop Pro Yearly FREE · Pehle 150 customers ko Monthly aur Yearly plans par 50% OFF (Lifetime excluded).',
    'launch.discount': '50% Launch Off (First 150)',
  };
  Object.assign(UI_TRANSLATIONS.en, {
    'checkout.copyOrderId': 'Copy order ID', 'checkout.copyUtr': 'Copy UTR',
    'checkout.copyWhatsappSummary': 'Copy WhatsApp summary', 'checkout.copied': 'Copied',
  });
  Object.assign(UI_TRANSLATIONS.hi, {
    'checkout.copyOrderId': 'ऑर्डर आईडी कॉपी करें', 'checkout.copyUtr': 'UTR कॉपी करें',
    'checkout.copyWhatsappSummary': 'WhatsApp सारांश कॉपी करें', 'checkout.copied': 'कॉपी हुआ',
  });
  Object.assign(UI_TRANSLATIONS.hinglish, {
    'checkout.copyOrderId': 'Order ID copy karein', 'checkout.copyUtr': 'UTR copy karein',
    'checkout.copyWhatsappSummary': 'WhatsApp summary copy karein', 'checkout.copied': 'Copied',
  });

  const LANGUAGE_STORAGE_KEY = window.ArvenLocale?.key || 'arven_lang';
  const CURRENCY_STORAGE_KEY = 'arven_currency';
  const RATE_STORAGE_KEY = 'arven_currency_rates';
  const CURRENCIES = ['INR', 'USD', 'JPY', 'EUR', 'GBP'];
  const currencySymbols = { INR: '₹', USD: '$', JPY: '¥', EUR: '€', GBP: '£' };
  function readPreference(key, fallback) {
    try { return localStorage.getItem(key) || fallback; } catch { return fallback; }
  }
  let uiLanguage = window.ArvenLocale?.get() || readPreference(LANGUAGE_STORAGE_KEY, 'en');
  if (!UI_TRANSLATIONS[uiLanguage]) uiLanguage = 'en';
  let displayCurrency = readPreference(CURRENCY_STORAGE_KEY, 'INR');
  if (!CURRENCIES.includes(displayCurrency)) displayCurrency = 'INR';
  let exchangeRates = {};
  let exchangeRateDate = '';
  let exchangeRateMode = 'loading';

  function translatePage() {
    const dictionary = UI_TRANSLATIONS[uiLanguage] || UI_TRANSLATIONS.en;
    document.documentElement.lang = uiLanguage === 'hinglish' ? 'hi-Latn' : uiLanguage;
    document.querySelectorAll('[data-i18n]').forEach((element) => {
      const key = element.dataset.i18n;
      const value = dictionary[key] || UI_TRANSLATIONS.en[key];
      if (!dictionary[key]) {
        element.dataset.i18nMissing = uiLanguage;
        if (element.dataset.i18nMissingLogged !== uiLanguage) {
          console.warn(`[i18n] Missing ${uiLanguage} translation for "${key}"; showing English fallback.`);
          element.dataset.i18nMissingLogged = uiLanguage;
        }
      } else {
        delete element.dataset.i18nMissing;
      }
      if (value && element.textContent !== value) element.textContent = value;
    });
    document.querySelectorAll('[data-language-select]').forEach((select) => {
      select.value = uiLanguage;
    });
  }

  function currencyNoteText() {
    const dictionary = UI_TRANSLATIONS[uiLanguage] || UI_TRANSLATIONS.en;
    if (displayCurrency === 'INR') return dictionary['currency.inr'];
    if (exchangeRateMode === 'loading' && !Number(exchangeRates[displayCurrency])) return dictionary['currency.loading'];
    if (exchangeRateMode === 'live' && Number(exchangeRates[displayCurrency]) > 0) {
      return dictionary['currency.live'];
    }
    if (exchangeRateMode === 'cached' && Number(exchangeRates[displayCurrency]) > 0) {
      const formattedDate = exchangeRateDate
        ? new Date(exchangeRateDate).toLocaleDateString(uiLanguage === 'hinglish' ? 'hi-IN' : uiLanguage)
        : '';
      return dictionary['currency.cached'].replace('{date}', formattedDate);
    }
    return dictionary['currency.unavailable'];
  }

  function formatDisplayCurrency(amount) {
    const rate = Number(exchangeRates[displayCurrency]);
    if (!Number.isFinite(rate) || rate <= 0 || displayCurrency === 'INR') return '';
    const fractionDigits = 0;
    try {
      return new Intl.NumberFormat(uiLanguage === 'hinglish' ? 'hi-IN' : uiLanguage, {
        style: 'currency',
        currency: displayCurrency,
        minimumFractionDigits: fractionDigits,
        maximumFractionDigits: fractionDigits,
      }).format(Number(amount) * rate);
    } catch {
      return `${currencySymbols[displayCurrency] || ''}${(Number(amount) * rate).toFixed(fractionDigits)} ${displayCurrency}`;
    }
  }

  function formatCurrencyAmount(amount) {
    const converted = displayCurrency === 'INR' ? '' : formatDisplayCurrency(amount);
    if (converted) return converted;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0);
  }

  function formatPlanPrice(amount, cycle) {
    const period = cycle === 'monthly' ? '/mo' : cycle === 'yearly' ? '/yr' : '';
    return `${formatCurrencyAmount(amount)}${period}`;
  }

  function updateCurrencyPresentation() {
    document.querySelectorAll('[data-currency-select]').forEach((select) => {
      select.value = displayCurrency;
    });
    const note = currencyNoteText();
    ['pricingCurrencyNote', 'checkoutCurrencyNote'].forEach((id) => {
      const element = document.getElementById(id);
      if (element) element.textContent = note;
    });

    ['starter', 'pro', 'vip'].forEach((tier) => {
      const estimate = document.querySelector(`[data-price-converted-tier="${tier}"]`);
      const amount = PRICING_TABLE[currentBilling]?.[tier]?.numeric;
      const converted = formatCurrencyAmount(amount);
      const price = document.querySelector(`[data-price-tier="${tier}"]`);
      if (price && Number.isFinite(amount)) price.textContent = converted;
      if (estimate) {
        estimate.textContent = '';
        estimate.hidden = true;
      }

      const landingEstimate = document.querySelector(`[data-landing-price-converted="${tier}"]`);
      const landingPrice = document.querySelector(`[data-landing-price="${tier}"]`);
      if (landingPrice && Number.isFinite(amount)) landingPrice.textContent = converted;
      const modalPrice = document.querySelector(`[data-modal-price-tier="${tier}"]`);
      if (modalPrice && Number.isFinite(amount)) modalPrice.textContent = formatPlanPrice(amount, currentBilling);
      if (landingEstimate) {
        landingEstimate.textContent = '';
        landingEstimate.hidden = true;
      }
    });

    document.querySelectorAll('[data-comparison-price]').forEach((estimate) => {
      const [tier, cycle] = String(estimate.dataset.comparisonPrice || '').split(':');
      const amount = tier === 'free' ? 0 : PRICING_TABLE[cycle]?.[tier]?.numeric;
      if (!Number.isFinite(amount)) return;
      const cell = estimate.closest('td');
      if (!cell) return;
      const baseText = Array.from(cell.childNodes).find((node) => node.nodeType === Node.TEXT_NODE);
      if (baseText) {
        baseText.nodeValue = `${formatPlanPrice(amount, cycle)} `;
      } else {
        estimate.textContent = formatCurrencyAmount(amount);
        estimate.hidden = false;
      }
    });

    const checkoutEstimate = document.getElementById('checkoutConvertedAmount');
    if (checkoutEstimate) {
      const dictionary = UI_TRANSLATIONS[uiLanguage] || UI_TRANSLATIONS.en;
      const depositLabel = document.querySelector('[data-i18n="checkout.puckDeposit"]');
      if (depositLabel) {
        depositLabel.textContent = dictionary['checkout.puckDeposit'].replace(/₹\s*[\d.,\s]+/u, formatCurrencyAmount(2499));
      }
      const cycle = checkoutBillingSelect.value || currentBilling;
      const planName = normalizePlanName(shopPlanSelect.value);
      const selectedPlan = getPlanDetails(planName, cycle);
      const { planKey, pricing } = selectedPlan;
      const price = pricing.numeric;
      const total = price + (hardwareAddonToggle.checked ? 499 : 0);
      const addonPrice = document.querySelector('.addon-price');
      if (addonPrice) addonPrice.textContent = `+${formatCurrencyAmount(499)}`;
      checkoutEstimate.textContent = '';
      checkoutEstimate.hidden = true;
      checkoutTotalAmount.textContent = formatCurrencyAmount(total);
      const translatedPlanName = (UI_TRANSLATIONS[uiLanguage] || UI_TRANSLATIONS.en)[`plan.${planKey}.name`] || planName;
      const translatedCheckout = (UI_TRANSLATIONS[uiLanguage] || UI_TRANSLATIONS.en)['checkout.header'];
      const cycleLabel = selectedPlan.billingCycle === 'lifetime'
        ? ` ${dictionary['billing.lifetime']}`
        : '';
      summaryPlanLabel.textContent = `${translatedPlanName} (${formatPlanPrice(price, selectedPlan.billingCycle)}${cycleLabel})`;
      summaryPromptLimit.textContent = getLocalizedPromptLimit(selectedPlan, dictionary);
      const featureList = document.getElementById('summaryPlanFeatures');
      if (featureList) {
        featureList.replaceChildren(...selectedPlan.features.map((feature, index) => {
          const item = document.createElement('li');
          const featureKey = `landing.plan.${planKey}.feature.${index + 1}`;
          item.textContent = dictionary[featureKey] || feature;
          return item;
        }));
      }
      const orderPlan = document.getElementById('checkoutOrderPlan');
      if (orderPlan) {
        const suffix = selectedPlan.billingCycle === 'lifetime'
          ? ` ${dictionary['billing.lifetime']}`
          : selectedPlan.billingCycle === 'monthly' ? '/mo' : '/yr';
        orderPlan.textContent = `${translatedPlanName} · ${formatCurrencyAmount(price)}${suffix}`;
      }
    }
  }

  function restoreExchangeRates() {
    try {
      const stored = JSON.parse(localStorage.getItem(RATE_STORAGE_KEY) || 'null');
      if (stored && stored.rates && typeof stored.rates === 'object') {
        const validRates = {};
        for (const code of CURRENCIES) {
          if (code === 'INR') continue;
          const rate = Number(stored.rates[code]);
          if (Number.isFinite(rate) && rate > 0) validRates[code] = rate;
        }
        if (Object.keys(validRates).length) {
          exchangeRates = validRates;
          exchangeRateDate = String(stored.date || '');
          exchangeRateMode = 'cached';
        }
      }
    } catch {
      exchangeRates = {};
    }
  }

  async function refreshExchangeRates() {
    restoreExchangeRates();
    updateCurrencyPresentation();
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 7000);
    try {
      const response = await fetch(
        'https://api.frankfurter.dev/v1/latest?base=INR&symbols=USD,JPY,EUR,GBP',
        { cache: 'no-store', signal: controller.signal }
      );
      if (!response.ok) throw new Error(`Exchange rate request failed (${response.status}).`);
      const result = await response.json();
      const rates = {};
      for (const code of CURRENCIES) {
        if (code === 'INR') continue;
        const value = Number(result.rates && result.rates[code]);
        if (!Number.isFinite(value) || value <= 0) throw new Error(`Missing ${code} exchange rate.`);
        rates[code] = value;
      }
      exchangeRates = rates;
      exchangeRateDate = String(result.date || new Date().toISOString().slice(0, 10));
      exchangeRateMode = 'live';
      try {
        localStorage.setItem(RATE_STORAGE_KEY, JSON.stringify({ date: exchangeRateDate, rates }));
      } catch {
        // Conversion remains available for this session when storage is disabled.
      }
    } catch {
      if (!Object.keys(exchangeRates).length) exchangeRateMode = 'unavailable';
    } finally {
      window.clearTimeout(timeout);
      updateCurrencyPresentation();
    }
  }

  window.addEventListener('arven:language-change', (event) => {
    const nextLanguage = window.ArvenLocale?.normalize(event.detail?.language || '') || event.detail?.language || 'en';
    uiLanguage = UI_TRANSLATIONS[nextLanguage] ? nextLanguage : 'en';
    translatePage();
    updateCurrencyPresentation();
  });
  document.querySelectorAll('[data-currency-select]').forEach((select) => {
    select.addEventListener('change', () => {
      displayCurrency = CURRENCIES.includes(select.value) ? select.value : 'INR';
      try { localStorage.setItem(CURRENCY_STORAGE_KEY, displayCurrency); } catch { /* Currency stays active for this page. */ }
      updateCurrencyPresentation();
    });
  });
  translatePage();
  if (document.body && typeof MutationObserver === 'function') {
    new MutationObserver(() => translatePage()).observe(document.body, {
      childList: true,
      subtree: true,
    });
  }

  const PLAN_KEY_BY_NAME = {
    'Starter / Solo': 'starter',
    'Shop Pro': 'pro',
    'Business VIP': 'vip',
  };
  const PLAN_ALIASES = {
    starter: 'Starter / Solo',
    solo: 'Starter / Solo',
    pro: 'Shop Pro',
    vip: 'Business VIP',
    enterprise: 'Business VIP',
    business: 'Business VIP',
    'business-vip': 'Business VIP',
  };
  const PLAN_FEATURES = {
    monthly: {
      starter: ['100 prompts per month', 'English, Hindi & Hinglish voice and text', 'Four SYNO studio voices'],
      pro: ['500 prompts per month', 'Voice alerts and preference controls', 'Priority onboarding review'],
      vip: ['Unlimited prompts per month', 'Team and multi-counter plan tier', 'Onboarding setup support'],
    },
    yearly: {
      starter: ['100 prompts per year', 'English, Hindi & Hinglish voice and text', 'Four SYNO studio voices'],
      pro: ['500 prompts per year', 'Voice alerts and preference controls', 'Priority onboarding review'],
      vip: ['Unlimited prompts per year', 'Team and multi-counter plan tier', 'Onboarding setup support'],
    },
    lifetime: {
      starter: ['Lifetime plan access', '100 prompts total', 'English, Hindi & Hinglish voice and text', 'Four SYNO studio voices'],
      pro: ['Lifetime plan access', '500 prompts total', 'Voice alerts and preference controls', 'Priority onboarding review'],
      vip: ['Lifetime plan access', 'Unlimited prompts', 'Team and multi-counter plan tier', 'Onboarding setup support'],
    },
  };

  function normalizePlanName(value) {
    const input = String(value || '').trim();
    if (PLAN_KEY_BY_NAME[input]) return input;
    return PLAN_ALIASES[input.toLowerCase().replace(/\s+/g, '-')] || 'Shop Pro';
  }

  const PLAN_RANK_BY_KEY = {
    starter: 1,
    pro: 2,
    vip: 3,
  };

  const PLAN_PROMPT_LIMITS = {
    starter: 100,
    pro: 500,
    vip: -1,
  };

  function getPlanDetails(planName, cycle = currentBilling) {
    const planKey = PLAN_KEY_BY_NAME[planName] || 'pro';
    const billingCycle = PRICING_TABLE[cycle] ? cycle : 'monthly';
    const pricing = PRICING_TABLE[billingCycle][planKey];
    const promptLimit = PLAN_PROMPT_LIMITS[planKey];
    return {
      planKey,
      planName: PLAN_KEY_BY_NAME[planName] ? planName : 'Shop Pro',
      billingCycle,
      pricing,
      features: PLAN_FEATURES[billingCycle][planKey],
      promptLimit,
      promptLimitLabel: billingCycle === 'lifetime'
        ? promptLimit < 0 ? 'Unlimited prompts' : `${promptLimit.toLocaleString('en-IN')} prompts total (Lifetime)`
        : `${formatPromptLimit(promptLimit)} ${billingCycle === 'yearly' ? 'per year' : 'per month'}`,
    };
  }

  function getLocalizedPromptLimit(plan, dictionary = UI_TRANSLATIONS[uiLanguage] || UI_TRANSLATIONS.en) {
    if (plan.promptLimit < 0) return uiLanguage === 'hi' ? 'असीमित प्रॉम्प्ट' : 'Unlimited prompts';
    const count = plan.promptLimit.toLocaleString(uiLanguage === 'hinglish' ? 'hi-IN' : uiLanguage === 'hi' ? 'hi-IN' : 'en-IN');
    if (plan.billingCycle === 'lifetime') {
      const totalLabel = uiLanguage === 'hi' ? '{count} प्रॉम्प्ट कुल (लाइफटाइम)' : '{count} prompts total (Lifetime)';
      return totalLabel.replace('{count}', count);
    }
    const period = plan.billingCycle === 'yearly'
      ? (uiLanguage === 'hi' ? 'प्रति वर्ष' : 'per year')
      : (uiLanguage === 'hi' ? 'प्रति माह' : 'per month');
    return `${count} ${uiLanguage === 'hi' ? 'प्रॉम्प्ट' : 'prompts'} ${period}`;
  }

  async function initializeSupabaseAuth(signal) {
    if (supabaseAuthClient) return supabaseAuthClient;
    if (!window.SupabaseAuth || typeof window.SupabaseAuth.createClient !== 'function') {
      throw new Error('Supabase Auth could not be loaded. Refresh the page and try again.');
    }
    let response;
    try {
      response = await fetch('/api/auth-config', { cache: 'no-store', signal });
    } catch {
      throw new Error('Unable to reach the authentication service. Check your connection and try again.');
    }
    let config;
    try {
      config = await response.json();
    } catch {
      throw new Error('Authentication configuration returned an invalid response.');
    }
    if (!response.ok || !config.ok) {
      throw new Error(config.error || 'Authentication is not configured on this server.');
    }
    if (!config.url || !config.anonKey) {
      throw new Error('Authentication configuration is incomplete on this server.');
    }
    supabaseAuthClient = window.SupabaseAuth.createClient(
      config.url,
      config.anonKey,
      {
        auth: {
          flowType: 'pkce',
          detectSessionInUrl: false,
          persistSession: true,
        },
      }
    );
    return supabaseAuthClient;
  }

  const AUTH_ACTION_TIMEOUT_MS = 12000;
  let authActionInFlight = false;
  let authActionTimer = null;
  let authActionController = null;
  let authActionGeneration = 0;

  function setAuthActionLoading(value) {
    if (window.motionApp) window.motionApp.setAuthLoading(value);
  }

  function setAuthActionError(message) {
    const errorEl = document.getElementById('socialAuthError');
    if (!errorEl) return;
    errorEl.textContent = message;
    errorEl.hidden = !message;
  }

  function authErrorMessage(error) {
    if (error && error.name === 'AuthActionTimeoutError') {
      return 'Authentication took longer than 12 seconds. Check your connection and try again.';
    }
    const message = String(error && error.message || '').trim();
    if (/provider.*(disabled|not enabled)|unsupported provider/i.test(message)) {
      return `${message} Enable this provider in the Supabase Dashboard under Authentication → Providers.`;
    }
    return message || 'Authentication could not be completed. Please try again.';
  }

  async function runAuthAction(action, operation) {
    if (authActionInFlight) return false;
    authActionInFlight = true;
    const generation = ++authActionGeneration;
    const controller = new AbortController();
    authActionController = controller;
    setAuthActionError('');
    setAuthActionLoading(action);
    try {
      const result = await Promise.race([
        Promise.resolve().then(() => operation(controller.signal)),
        new Promise((_, reject) => {
          authActionTimer = window.setTimeout(() => {
            controller.abort();
            const error = new Error('Authentication request timed out.');
            error.name = 'AuthActionTimeoutError';
            reject(error);
          }, AUTH_ACTION_TIMEOUT_MS);
        }),
      ]);
      return result;
    } catch (error) {
      if (generation === authActionGeneration) setAuthActionError(authErrorMessage(error));
      return false;
    } finally {
      if (generation === authActionGeneration) {
        if (authActionTimer) window.clearTimeout(authActionTimer);
        authActionTimer = null;
        authActionController = null;
        authActionInFlight = false;
        setAuthActionLoading('');
      }
    }
  }

  async function startSocialAuth(provider) {
    return runAuthAction(provider, async (signal) => {
      const client = await initializeSupabaseAuth(signal);
      const { error } = await client.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) throw error;
    });
  }

  window.addEventListener('motion:social-auth', (event) => {
    const provider = String(event.detail && event.detail.provider || '').toLowerCase();
    if (['google', 'apple', 'github'].includes(provider)) startSocialAuth(provider);
  });
  window.addEventListener('pageshow', () => {
    authActionGeneration += 1;
    if (authActionController) authActionController.abort();
    if (authActionTimer) window.clearTimeout(authActionTimer);
    authActionTimer = null;
    authActionController = null;
    authActionInFlight = false;
    setAuthActionLoading('');
  });

  async function runHeroPreview(prompt) {
    const cleanPrompt = String(prompt || '').trim();
    if (!cleanPrompt) {
      heroPreviewInput.focus();
      return;
    }

    heroPreviewOutput.classList.remove('is-ready');
    heroPreviewOutput.classList.add('is-processing');
    heroPreviewStatus.textContent = 'Connecting to SYNO AI...';
    heroPreviewOutput.querySelector('p').textContent = 'Sending your question to Gemini...';

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: cleanPrompt, history: [] }),
      });
      let result;
      try {
        result = await response.json();
      } catch {
        throw new Error(`SYNO returned an invalid response (${response.status}).`);
      }
      if (!response.ok || !result.ok) {
        throw new Error(result.error || `SYNO request failed (${response.status}).`);
      }
      heroPreviewOutput.classList.remove('is-processing');
      heroPreviewOutput.classList.add('is-ready');
      heroPreviewStatus.textContent = `${result.model || 'SYNO AI'} reply`;
      heroPreviewOutput.querySelector('p').textContent =
        result.reply || result.spokenSummary || 'SYNO returned an empty reply.';
    } catch (error) {
      heroPreviewOutput.classList.remove('is-processing');
      heroPreviewOutput.classList.add('is-ready');
      heroPreviewStatus.textContent = 'SYNO AI error';
      heroPreviewOutput.querySelector('p').textContent =
        error.message || 'Unable to reach the SYNO chat service.';
    }
  }

  function formatPromptLimit(limit) {
    return limit < 0 ? 'Unlimited prompts' : `${limit.toLocaleString('en-IN')} prompts`;
  }

  const BOOT_SPLASH_DURATION_MS = 2000;

  const INITIAL_PREVIEW = {
    transcript: 'Welcome to A.R.V.E.N · SYNO AI',
    reply: 'Use the SYNO AI Studio to ask a business or hisab question in English, Hindi, or Hinglish.',
    spokenSummary:
      'Namaste! SYNO AI is ready. Ask any business, hisab, or general question by voice or text.',
    languageDetected: 'English',
    cardType: 'chat',
    cardData: null,
  };

  // DOM References
  const bootSplash = document.getElementById('bootSplash');
  const studioOrbWrap = document.getElementById('studioOrbWrap');
  const studioVoiceLabel = document.getElementById('studioVoiceLabel');
  const studioActivityLabel = document.getElementById('studioActivityLabel');
  const studioDemoLock = document.getElementById('studioDemoLock');
  const alertPrefsFields = document.getElementById('alertPrefsFields');
  const automationAuthPrompt = document.getElementById('automationAuthPrompt');
  const alertPrefsStorageBadge = document.getElementById('alertPrefsStorageBadge');
  const alertPrefsStatus = document.getElementById('alertPrefsStatus');
  const alertWhatsappToggle = document.getElementById('alertWhatsappToggle');
  const alertEmailToggle = document.getElementById('alertEmailToggle');
  const alertWhatsappPhone = document.getElementById('alertWhatsappPhone');
  const alertEmailAddress = document.getElementById('alertEmailAddress');
  const alertEventAccount = document.getElementById('alertEventAccount');
  const alertEventPurchase = document.getElementById('alertEventPurchase');
  const alertEventAbandoned = document.getElementById('alertEventAbandoned');
  const saveAlertPrefsBtn = document.getElementById('saveAlertPrefs');
  const studioPromptForm = document.getElementById('studioPromptForm');
  const studioPromptInput = document.getElementById('studioPromptInput');
  const studioMicBtn = document.getElementById('studioMicBtn');
  const studioStarterChips = Array.from(document.querySelectorAll('.studio-starter-chip'));
  const heroPreviewChips = Array.from(document.querySelectorAll('[data-hero-preview]'));
  const heroPreviewForm = document.getElementById('heroPreviewForm');
  const heroPreviewInput = document.getElementById('heroPreviewInput');
  const heroPreviewOutput = document.getElementById('heroPreviewOutput');
  const heroPreviewStatus = document.getElementById('heroPreviewStatus');
  const appToastRegion = document.getElementById('appToastRegion');
  const handsFreeToggle = document.getElementById('handsFreeToggle');
  const liveTranscriptText = document.getElementById('liveTranscriptText');
  const speechSupportNote = document.getElementById('speechSupportNote');
  const demoChips = Array.from(document.querySelectorAll('.demo-chip'));

  const voiceSelect = document.getElementById('voiceSelect');
  const voiceReplyToggle = document.getElementById('voiceReplyToggle');
  const voiceReplyDot = document.getElementById('voiceReplyDot');
  const voiceReplyState = document.getElementById('voiceReplyState');
  const railToggleBtn = document.getElementById('railToggleBtn');
  const mobileRailTrigger = document.getElementById('mobileRailTrigger');
  const railBackdrop = document.getElementById('railBackdrop');
  const railMobileQuery = window.matchMedia('(max-width: 760px)');
  const waveBars = document.getElementById('waveBars');
  const metaModelBadge = document.getElementById('metaModelBadge');
  const metaVoiceBadge = document.getElementById('metaVoiceBadge');
  const metaLangBadge = document.getElementById('metaLangBadge');
  const spokenConfirmationText = document.getElementById('spokenConfirmationText');
  const replaySpeechBtn = document.getElementById('replaySpeechBtn');
  const outputCardStage = document.getElementById('outputCardStage');

  const billingTabs = Array.from(document.querySelectorAll('.billing-tab'));
  const promptsRemainingTop = document.getElementById('promptsRemainingTop');
  const tryTenPromptsLink = document.getElementById('tryTenPromptsLink');
  const freePromptsBadge = document.getElementById('freePromptsBadge');
  const whatsappOnboardingBtn = document.getElementById('whatsappOnboardingBtn');
  const planCardArticles = Array.from(document.querySelectorAll('[data-plan-card]'));
  const activePlanStatusCard = document.getElementById('activePlanStatusCard');
  const activePlanName = document.getElementById('activePlanName');
  const activePlanStateBadge = document.getElementById('activePlanStateBadge');
  const activePlanPendingNotice = document.getElementById('activePlanPendingNotice');
  const activePlanLimitLeft = document.getElementById('activePlanLimitLeft');
  const activePlanProgress = document.getElementById('activePlanProgress');
  const activePlanProgressFill = document.getElementById('activePlanProgressFill');
  const activePlanRenewal = document.getElementById('activePlanRenewal');
  const cancelPlanBtn = document.getElementById('cancelPlanBtn');

  // Auth DOM References
  const authTriggerBtn = document.getElementById('authTriggerBtn');
  const authStatusDot = document.getElementById('authStatusDot');
  const authBadgeLabel = document.getElementById('authBadgeLabel');
  const accountPopover = document.getElementById('accountPopover');
  const accountModeTag = document.getElementById('accountModeTag');
  const accountPopoverName = document.getElementById('accountPopoverName');
  const accountPopoverSub = document.getElementById('accountPopoverSub');
  const switchAccountBtn = document.getElementById('switchAccountBtn');
  const signOutBtn = document.getElementById('signOutBtn');
  const railLogoutBtn = document.getElementById('railLogoutBtn');
  const footerAuthLink = document.getElementById('footerAuthLink');

  const authModal = document.getElementById('authModal');
  const closeAuthModalBtn = document.getElementById('closeAuthModalBtn');
  const authTabs = Array.from(document.querySelectorAll('[data-auth-tab]'));
  const loginForm = document.getElementById('loginForm');
  const loginIdentifierInput = document.getElementById('loginIdentifierInput');
  const loginPasswordInput = document.getElementById('loginPasswordInput');
  const loginErrorMsg = document.getElementById('loginErrorMsg');
  const signupForm = document.getElementById('signupForm');
  const signupNameInput = document.getElementById('signupNameInput');
  const signupShopInput = document.getElementById('signupShopInput');
  const signupPhoneInput = document.getElementById('signupPhoneInput');
  const signupPasswordInput = document.getElementById('signupPasswordInput');
  const signupConsentInput = document.getElementById('signupConsentInput');
  const signupErrorMsg = document.getElementById('signupErrorMsg');
  const continueGuestBtn = document.getElementById('continueGuestBtn');
  const signupFeedbackModal = document.getElementById('signupFeedbackModal');
  const signupFeedbackForm = document.getElementById('signupFeedbackForm');
  const signupFeedbackComment = document.getElementById('signupFeedbackComment');
  const signupFeedbackStatus = document.getElementById('signupFeedbackStatus');
  const submitSignupFeedbackBtn = document.getElementById('submitSignupFeedbackBtn');
  const feedbackRatingButtons = Array.from(document.querySelectorAll('[data-feedback-rating]'));
  const themePreferencesModal = document.getElementById('themePreferencesModal');
  const arvenThemeSelect = document.getElementById('arvenThemeSelect');
  const arvenContrastSelect = document.getElementById('arvenContrastSelect');
  const themePromptedInMemory = new Set();
  let pendingFeedbackAfterTheme = null;
  const synoPreviewCta = document.getElementById('synoPreviewCta');
  let feedbackRating = 0;
  let feedbackUserId = '';
  const feedbackPromptedInMemory = new Set();
  const authGateNotice = document.getElementById('authGateNotice');
  const authIntro = document.getElementById('authIntro');
  const socialAuthRoot = document.getElementById('motionSocialAuthRoot');
  if (socialAuthRoot) {
    const markOAuthUnavailable = () => {
      socialAuthRoot.querySelectorAll('.social-auth-btn').forEach((button) => {
        button.disabled = true;
        const label = button.querySelector('span:not(.social-auth-mark)');
        if (label && !label.textContent.includes('Coming soon')) {
          label.textContent = `${label.textContent} · Coming soon`;
        }
        button.setAttribute('aria-label', `${button.textContent.trim()} — coming soon`);
      });
    };
    new MutationObserver(markOAuthUnavailable).observe(socialAuthRoot, { childList: true, subtree: true });
    markOAuthUnavailable();
  }
  const analyticsShopOverview = document.getElementById('analyticsShopOverview');
  const analyticsModeBadge = document.getElementById('analyticsModeBadge');
  const analyticsDemoCta = document.getElementById('analyticsDemoCta');
  const analyticsStorageNotice = document.getElementById('analyticsStorageNotice');
  const analyticsQueryCount = document.getElementById('analyticsQueryCount');
  const analyticsVoiceCount = document.getElementById('analyticsVoiceCount');
  const analyticsTopVoice = document.getElementById('analyticsTopVoice');
  const analyticsTopVoiceFoot = document.getElementById('analyticsTopVoiceFoot');
  const analyticsTimeSaved = document.getElementById('analyticsTimeSaved');
  const analyticsVoiceChart = document.getElementById('analyticsVoiceChart');
  const analyticsSearch = document.getElementById('analyticsSearch');
  const analyticsActivityRows = document.getElementById('analyticsActivityRows');
  const analyticsEmptyState = document.getElementById('analyticsEmptyState');
  const analyticsActivityCount = document.getElementById('analyticsActivityCount');
  const analyticsFilterButtons = Array.from(document.querySelectorAll('[data-activity-filter]'));
  const analyticsSortButtons = Array.from(document.querySelectorAll('[data-activity-sort]'));
  const analyticsCounterFrames = new WeakMap();

  // Onboarding & Checkout DOM References
  const onboardingModal = document.getElementById('onboardingModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const checkoutStepKicker = document.getElementById('checkoutStepKicker');
  const stepPills = Array.from(document.querySelectorAll('[data-step-pill]'));
  const checkoutAuthStatusText = document.getElementById('checkoutAuthStatusText');
  const checkoutGuestQuickBtn = document.getElementById('checkoutGuestQuickBtn');
  const checkoutLoginQuickBtn = document.getElementById('checkoutLoginQuickBtn');

  const onboardingForm = document.getElementById('onboardingForm');
  const ownerNameInput = document.getElementById('ownerNameInput');
  const shopNameInput = document.getElementById('shopNameInput');
  const shopPhoneInput = document.getElementById('shopPhoneInput');
  const phoneNormalizedBadge = document.getElementById('phoneNormalizedBadge');
  const shopCategorySelect = document.getElementById('shopCategorySelect');
  const shopLocationInput = document.getElementById('shopLocationInput');
  const shopPlanSelect = document.getElementById('shopPlanSelect');
  const onboardingVoiceSelect = document.getElementById('onboardingVoiceSelect');
  const onboardingLangSelect = document.getElementById('onboardingLangSelect');
  const onboardingErrorMsg = document.getElementById('onboardingErrorMsg');

  const checkoutStepView = document.getElementById('checkoutStepView');
  const summaryPlanLabel = document.getElementById('summaryPlanLabel');
  const checkoutBillingSelect = document.getElementById('checkoutBillingSelect');
  const summaryOwnerShop = document.getElementById('summaryOwnerShop');
  const summaryPhone = document.getElementById('summaryPhone');
  const summaryCatLoc = document.getElementById('summaryCatLoc');
  const summaryVoiceLang = document.getElementById('summaryVoiceLang');
  const hardwareAddonToggle = document.getElementById('hardwareAddonToggle');
  const checkoutTotalAmount = document.getElementById('checkoutTotalAmount');
  const summaryPromptLimit = document.getElementById('summaryPromptLimit');
  const paymentUtrInput = document.getElementById('paymentUtrInput');
  const paymentPhoneInput = document.getElementById('paymentPhoneInput');
  const backToStep1Btn = document.getElementById('backToStep1Btn');
  const confirmCheckoutBtn = document.getElementById('confirmCheckoutBtn');

  const checkoutSuccessView = document.getElementById('checkoutSuccessView');
  const onboardingNotifyStatus = document.getElementById('onboardingNotifyStatus');
  const checkoutNotifyStatus = document.getElementById('checkoutNotifyStatus');
  const confirmedOrderId = document.getElementById('confirmedOrderId');
  const confirmedOrderSummary = document.getElementById('confirmedOrderSummary');
  const unlockedWhatsappLink = document.getElementById('unlockedWhatsappLink');
  const finishModalBtn = document.getElementById('finishModalBtn');
  const mobileCartBtn = document.getElementById('mobileCartBtn');
  const landingCartBtn = document.getElementById('landingCartBtn');
  const landingCartBadge = document.getElementById('landingCartBadge');
  const landingAuthBtn = document.getElementById('landingAuthBtn');
  const landingMenuToggle = document.getElementById('landingMenuToggle');
  const landingMobileMenu = document.getElementById('landingMobileMenu');
  const landingMenuLinks = Array.from(document.querySelectorAll('[data-landing-menu-link]'));
  const landingBillingBtns = Array.from(document.querySelectorAll('[data-landing-billing]'));
  const landingPlanBtns = Array.from(document.querySelectorAll('[data-landing-select-plan]'));

  // Hardware Waitlist DOM References
  const hwWaitlistTriggers = Array.from(document.querySelectorAll('.hw-waitlist-trigger'));
  const waitlistPanel = document.getElementById('waitlistPanel');
  const waitlistCountBadge = document.getElementById('waitlistCountBadge');
  const hardwareWaitlistForm = document.getElementById('hardwareWaitlistForm');
  const hwProductSelect = document.getElementById('hwProductSelect');
  const hwNameInput = document.getElementById('hwNameInput');
  const hwContactInput = document.getElementById('hwContactInput');
  const hwFormError = document.getElementById('hwFormError');
  const hwFormSuccess = document.getElementById('hwFormSuccess');

  // App State
  let selectedVoiceKey = loadSavedVoiceKey();
  let voiceRepliesEnabled = true;
  let isSpeaking = false;
  let isSubmitting = false;
  let currentSpokenText = INITIAL_PREVIEW.spokenSummary;
  let currentResponse = INITIAL_PREVIEW;
  let chatHistory = [];
  let freePromptsRemaining = 10;
  let currentBilling = 'monthly';
  let currentSession = loadSession();
  let currentVerifiedPlan = null;
  let pendingPlanOrders = [];
  let pendingPlanUserId = '';
  let alertPreferencesAccountKey = '';
  let alertPreferences = {
    whatsappEnabled: true,
    emailEnabled: false,
    onAccount: true,
    onPurchase: true,
    onAbandonedCart: true,
    whatsappPhone: '',
    emailAddress: '',
  };
  let analyticsFilter = 'all';
  let analyticsSort = { key: 'timestamp', direction: -1 };
  let pendingCheckoutOpen = false;
  let pendingCheckoutPlan = 'Shop Pro';
  let cartPlan = null;
  let cartHardwarePrebook = false;
  let verifiedOnboardingDraft = null;
  const ABANDONED_CART_DELAY_MS = Math.max(
    1000,
    Number(document.documentElement.dataset.abandonedCartDelayMs) || 20_000
  );
  const ABANDONED_CART_COOLDOWN_MS = 30 * 60 * 1000;

  let abandonedCartTimer = null;
  let abandonedCartAttempt = null;
  const abandonedCartCooldowns = new Map();
  let toastSequence = 0;
  let supabaseAuthClient = null;

  // Audio playback state
  let currentAudioEl = null;
  let currentAudioUrl = null;
  let speakAbortController = null;
  let primedAudioEl = document.getElementById('synoSharedAudio');
  let silentAudioUrl = null;
  let audioUnlockPromise = null;

  // Brave-compatible MediaRecorder state
  let isRecordingSingle = false;
  let isHandsFreeActive = false;
  let activeStream = null;
  let mediaRecorder = null;
  let recordedChunks = [];
  let recordingStartedAt = 0;
  let recordingTimerId = null;

  // Hands-Free VAD state
  let vadAudioCtx = null;
  let vadAnalyser = null;
  let vadRafId = null;
  let vadSpeechStartedAt = 0;
  let vadLastLoudAt = 0;
  let vadRecordingActive = false;

  function loadSavedVoiceKey() {
    try {
      const saved = localStorage.getItem(VOICE_STORAGE_KEY);
      if (saved && VOICE_LABELS[saved]) return saved;
    } catch {
      // ignore storage errors
    }
    return 'pro';
  }

  function saveVoiceKey(key) {
    selectedVoiceKey = VOICE_LABELS[key] ? key : 'pro';
    try {
      localStorage.setItem(VOICE_STORAGE_KEY, selectedVoiceKey);
    } catch {
      // ignore storage errors
    }
    if (voiceSelect) voiceSelect.value = selectedVoiceKey;
    if (metaVoiceBadge) metaVoiceBadge.textContent = VOICE_LABELS[selectedVoiceKey];
    if (studioVoiceLabel) studioVoiceLabel.textContent = `SYNO ${selectedVoiceKey.toUpperCase()}`;
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatReplyHtml(text) {
    const paragraphs = String(text || '')
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);
    if (!paragraphs.length) return `<p>${escapeHtml(text)}</p>`;
    return paragraphs.map((p) => `<p>${escapeHtml(p).replace(/\n/g, '<br />')}</p>`).join('');
  }

  function decrementFreePrompt(promptUsage = null) {
    if (promptUsage && Number.isFinite(Number(promptUsage.promptsRemaining))) {
      freePromptsRemaining = Number(promptUsage.promptsRemaining);
    } else if (freePromptsRemaining > 0) {
      freePromptsRemaining -= 1;
    }
    promptsRemainingTop.textContent =
      freePromptsRemaining < 0 ? '∞' : String(freePromptsRemaining);
  }

  function stopAudioPlayback() {
    if (speakAbortController) {
      speakAbortController.abort();
      speakAbortController = null;
    }
    if (currentAudioEl) {
      try {
        currentAudioEl.pause();
        currentAudioEl.src = '';
        currentAudioEl.load();
      } catch {
        // ignore
      }
      currentAudioEl = null;
    }
    if (currentAudioUrl) {
      URL.revokeObjectURL(currentAudioUrl);
      currentAudioUrl = null;
    }
    isSpeaking = false;
    waveBars.classList.remove('is-speaking');
    studioOrbWrap?.classList.remove('is-speaking');
  }

  function getSilentAudioUrl() {
    if (silentAudioUrl) return silentAudioUrl;
    const sampleRate = 8000;
    const dataLength = 800;
    const bytes = new Uint8Array(44 + dataLength);
    const view = new DataView(bytes.buffer);
    const writeAscii = (offset, value) => {
      for (let index = 0; index < value.length; index += 1) {
        bytes[offset + index] = value.charCodeAt(index);
      }
    };
    writeAscii(0, 'RIFF');
    view.setUint32(4, 36 + dataLength, true);
    writeAscii(8, 'WAVEfmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate, true);
    view.setUint16(32, 1, true);
    view.setUint16(34, 8, true);
    writeAscii(36, 'data');
    view.setUint32(40, dataLength, true);
    bytes.fill(128, 44);
    silentAudioUrl = URL.createObjectURL(new Blob([bytes], { type: 'audio/wav' }));
    return silentAudioUrl;
  }

  function primeAudioPlaybackFromGesture() {
    if (!voiceRepliesEnabled || !primedAudioEl) return;
    try {
      primedAudioEl.pause();
      primedAudioEl.src = getSilentAudioUrl();
      primedAudioEl.volume = 0;
      const playResult = primedAudioEl.play();
      if (!playResult || typeof playResult.then !== 'function') {
        primedAudioEl.pause();
        primedAudioEl.volume = 1;
        audioUnlockPromise = Promise.resolve();
        return;
      }
      audioUnlockPromise = playResult
        .then(() => {
          primedAudioEl.pause();
          primedAudioEl.currentTime = 0;
          primedAudioEl.volume = 1;
        })
        .catch(() => {
          primedAudioEl.volume = 1;
        });
    } catch {
      audioUnlockPromise = null;
    }
  }

  // ElevenLabs /api/speak playback
  async function speakWithElevenLabs(text, analyticsOwnerKey = getAnalyticsOwnerKey()) {
    if (!hasLiveAccess()) return;
    const cleanText = String(text || '').trim();
    currentSpokenText = cleanText;
    spokenConfirmationText.textContent = cleanText;

    stopAudioPlayback();

    if (!voiceRepliesEnabled || !cleanText) {
      if (studioActivityLabel) studioActivityLabel.textContent = 'Reply playback off';
      return;
    }

    const controller = new AbortController();
    speakAbortController = controller;
    let playbackErrorNotified = false;
    const reportPlaybackError = (message) => {
      if (playbackErrorNotified) return;
      playbackErrorNotified = true;
      const detail = message || 'This browser could not play the audio.';
      if (studioActivityLabel) studioActivityLabel.textContent = 'Voice playback failed';
      if (speechSupportNote) speechSupportNote.textContent = `Voice playback failed: ${detail}`;
      showAppToast(`Voice playback failed: ${detail}`, '', 'warning');
    };

    try {
      waveBars.classList.add('is-speaking');
      if (studioActivityLabel) studioActivityLabel.textContent = 'Preparing voice reply';
      const res = await fetch('/api/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: cleanText,
          voiceKey: selectedVoiceKey,
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        let errMessage = `Speech synthesis failed (${res.status})`;
        try {
          const errJson = await res.json();
          if (errJson && errJson.error) errMessage = errJson.error;
        } catch {
          // ignore
        }
        throw new Error(errMessage);
      }

      const audioBlob = await res.blob();
      if (controller.signal.aborted) return;
      if (audioUnlockPromise) await audioUnlockPromise;

      const objectUrl = URL.createObjectURL(audioBlob);
      currentAudioUrl = objectUrl;
      const audio = primedAudioEl;
      if (!audio) throw new Error('Audio playback is unavailable in this browser.');
      audio.volume = 1;
      audio.src = objectUrl;
      currentAudioEl = audio;
      let playbackCounted = false;

      audio.onplay = () => {
        isSpeaking = true;
        waveBars.classList.add('is-speaking');
        studioOrbWrap?.classList.add('is-speaking');
        if (studioActivityLabel) studioActivityLabel.textContent = 'Speaking now';
        if (!playbackCounted) {
          playbackCounted = true;
          recordAnalyticsVoiceReply(analyticsOwnerKey, selectedVoiceKey);
        }
      };

      const finish = () => {
        isSpeaking = false;
        waveBars.classList.remove('is-speaking');
        studioOrbWrap?.classList.remove('is-speaking');
        if (studioActivityLabel) studioActivityLabel.textContent = 'Ready to listen';
        if (currentAudioUrl === objectUrl) {
          URL.revokeObjectURL(objectUrl);
          currentAudioUrl = null;
        }
      };

      audio.onended = finish;
      audio.onerror = () => {
        finish();
        reportPlaybackError('The audio response could not be decoded or played.');
      };

      await audio.play();
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      isSpeaking = false;
      waveBars.classList.remove('is-speaking');
      studioOrbWrap?.classList.remove('is-speaking');
      reportPlaybackError(err && err.message);
    }
  }

  // Output Card Renderers
  function renderChatCard(res) {
    const recentTurns = chatHistory.slice(-6);
    const historyHtml =
      recentTurns.length > 2
        ? `
        <div class="chat-history-wrap">
          <div class="chat-history-header">
            <span class="card-kicker" style="margin:0;">RECENT CONVERSATION (${Math.floor(
              chatHistory.length / 2
            )} TURNS)</span>
            <button type="button" id="clearHistoryBtn" class="ghost-sm-btn">Clear Thread</button>
          </div>
          <div class="chat-history-list">
            ${recentTurns
              .slice(0, -2)
              .map(
                (item) => `
              <div class="chat-history-item">
                <strong>${item.role === 'user' ? 'YOU' : 'SYNO'}</strong>
                <span>${escapeHtml(item.text.slice(0, 180))}${item.text.length > 180 ? '…' : ''}</span>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      `
        : '';

    outputCardStage.innerHTML = `
      <article class="output-card" data-view="chat">
        <div class="card-header">
          <div>
            <span class="card-kicker">SYNO AI · LIVE RESPONSE</span>
            <h2 class="card-title">Direct Answer &amp; Business Assistant</h2>
            <p class="card-sub">Context-aware across English, Hindi, and Hinglish</p>
          </div>
          <span class="event-badge">${escapeHtml(res.languageDetected || 'English')}</span>
        </div>

        <div class="chat-body">
          ${
            res.transcript
              ? `
            <div class="chat-query-box">
              <span class="chat-query-label">YOU ASKED</span>
              <p class="chat-query-text">${escapeHtml(res.transcript)}</p>
            </div>
          `
              : ''
          }
          <div class="chat-answer-box">
            <span class="msg-outgoing-label">SYNO AI REPLY</span>
            <div class="chat-answer-text">${formatReplyHtml(res.reply)}</div>
          </div>
          ${historyHtml}
        </div>
      </article>
    `;

    const clearBtn = document.getElementById('clearHistoryBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        chatHistory = [];
        renderChatCard(res);
      });
    }
  }

  function renderAutomationCard(res) {
    const data = res.cardData || {};
    const isActive = data.status !== 'PAUSED';
    const channelsHtml = (data.channels || [])
      .map((ch) => `<span class="channel-tag">${escapeHtml(ch)}</span>`)
      .join('');
    const thread = data.simulatedThread || {};

    outputCardStage.innerHTML = `
      <article class="output-card" data-view="automation">
        <div class="card-header">
          <div>
            <span class="card-kicker">ACTIVE AUTOMATION WORKFLOW</span>
            <h2 class="card-title">${escapeHtml(data.cardTitle)}</h2>
            <p class="card-sub">${escapeHtml(data.triggerCondition)}</p>
          </div>
          <button
            type="button"
            id="automationStatusBtn"
            class="status-toggle-btn ${isActive ? 'is-active' : ''}"
            aria-pressed="${isActive ? 'true' : 'false'}"
          >
            <span class="status-dot" aria-hidden="true"></span>
            <span id="automationStatusText">${isActive ? 'ACTIVE' : 'PAUSED'}</span>
          </button>
        </div>

        <div class="automation-body">
          <div class="chat-answer-box">
            <span class="msg-outgoing-label">SYNO AI EXPLANATION</span>
            <div class="chat-answer-text">${formatReplyHtml(res.reply)}</div>
          </div>

          <div class="rule-box">
            <div class="rule-box-top">
              <span class="card-kicker" style="margin:0;">PLAIN-LANGUAGE RULE SUMMARY</span>
              <div class="channel-tags">${channelsHtml}</div>
            </div>
            <p class="rule-summary">${escapeHtml(data.ruleSummary)}</p>
          </div>

          <div class="sim-thread">
            <div class="sim-thread-header">
              <div>
                <span class="customer-id">${escapeHtml(thread.customerName)}</span>
                <span class="customer-phone">${escapeHtml(thread.customerPhone)}</span>
              </div>
              <span class="event-badge">${escapeHtml(thread.eventBadge)}</span>
            </div>

            <div class="msg-stack">
              <div class="msg-incoming">${escapeHtml(thread.incomingContext)}</div>
              <div class="msg-outgoing">
                <span class="msg-outgoing-label">SYNO AI AUTO-REPLY · SENT AUTOMATICALLY</span>
                <p class="msg-outgoing-text">${escapeHtml(thread.autoReply)}</p>
                <span class="msg-timestamp">${escapeHtml(thread.replyTimestamp)}</span>
              </div>
            </div>
          </div>
        </div>
      </article>
    `;

    const statusBtn = document.getElementById('automationStatusBtn');
    const statusText = document.getElementById('automationStatusText');
    if (statusBtn) {
      statusBtn.addEventListener('click', () => {
        const nextActive = !statusBtn.classList.contains('is-active');
        statusBtn.classList.toggle('is-active', nextActive);
        statusBtn.setAttribute('aria-pressed', String(nextActive));
        statusText.textContent = nextActive ? 'ACTIVE' : 'PAUSED';
        data.status = nextActive ? 'ACTIVE' : 'PAUSED';
        primeAudioPlaybackFromGesture();
        speakWithElevenLabs(
          nextActive ? `${data.cardTitle} is now active.` : `${data.cardTitle} has been paused.`
        );
      });
    }
  }

  function renderLeakDetectorCard(res) {
    const data = res.cardData || {};
    const leaksHtml = (data.leaks || [])
      .map(
        (leak) => `
        <div class="leak-row">
          <div class="leak-row-main">
            <div class="leak-row-title">${escapeHtml(leak.title)}</div>
            <p class="leak-row-detail">${escapeHtml(leak.detail)}</p>
          </div>
          <div class="leak-row-meta">
            <span class="channel-tag">${escapeHtml(leak.channel)} · ${escapeHtml(leak.timeWindow)}</span>
            <span class="leak-amount">${escapeHtml(leak.amount)}</span>
          </div>
        </div>
      `
      )
      .join('');

    outputCardStage.innerHTML = `
      <article class="output-card" data-view="leak_detector">
        <div class="card-header">
          <div>
            <span class="card-kicker">REVENUE LEAK DETECTOR</span>
            <h2 class="card-title">${escapeHtml(data.cardTitle)}</h2>
            <p class="card-sub">${escapeHtml(data.windowLabel)}</p>
          </div>
          <span class="event-badge">Est. Loss: ${escapeHtml(data.estimatedLoss)}</span>
        </div>

        <div class="leak-banner">
          <div>
            <p class="leak-headline">${escapeHtml(data.headlineStat)}</p>
            <p class="leak-window">Detected across WhatsApp, Calls &amp; Gmail inquiries</p>
          </div>
          <button type="button" id="fixLeakBtn" class="fix-btn">
            ${escapeHtml(data.fixActionLabel || 'Fix with SYNO AI')}
          </button>
        </div>

        <div id="fixResultBanner" class="fix-result-banner" hidden></div>

        <div class="chat-answer-box" style="margin-top: 16px;">
          <span class="msg-outgoing-label">SYNO AI ANALYSIS</span>
          <div class="chat-answer-text">${formatReplyHtml(res.reply)}</div>
        </div>

        <div class="leak-list">
          ${leaksHtml}
        </div>
      </article>
    `;

    const fixBtn = document.getElementById('fixLeakBtn');
    const fixResultBanner = document.getElementById('fixResultBanner');
    if (fixBtn && fixResultBanner) {
      fixBtn.addEventListener('click', () => {
        if (fixBtn.classList.contains('is-fixed')) return;
        primeAudioPlaybackFromGesture();
        fixBtn.disabled = true;
        fixBtn.textContent = 'Sending Follow-Ups...';

        setTimeout(() => {
          fixBtn.disabled = false;
          fixBtn.classList.add('is-fixed');
          fixBtn.textContent = 'Fixed · Follow-Ups Sent';
          fixResultBanner.hidden = false;
          fixResultBanner.innerHTML = `<strong>SYNO AI Recovery Active:</strong> ${escapeHtml(
            data.fixSummary
          )} <strong>Estimated recovery: ${escapeHtml(data.recoveredEstimate || '₹9,800')}</strong>.`;
          speakWithElevenLabs(`Follow-ups sent. ${data.fixSummary}`);
        }, 450);
      });
    }
  }

  function renderAnalyticsCard(res) {
    const data = res.cardData || {};
    const metricsHtml = (data.metrics || [])
      .map(
        (m) => `
        <div class="metric-tile">
          <span class="metric-label">${escapeHtml(m.label)}</span>
          <span class="metric-value">${escapeHtml(m.value)}</span>
          <span class="metric-delta">${escapeHtml(m.delta)}</span>
        </div>
      `
      )
      .join('');

    const chart = data.chartData || [];
    const maxPct = Math.max(...chart.map((c) => Number(c.percent) || 0), 1);

    const barsHtml = chart
      .map((bar, idx) => {
        const isPeak = Number(bar.percent) === maxPct;
        return `
          <div
            class="bar-col ${isPeak ? 'is-peak' : ''}"
            data-bar-idx="${idx}"
            tabindex="0"
            role="button"
            aria-label="${escapeHtml(bar.label)}: ${escapeHtml(bar.amount)}, ${escapeHtml(bar.orders)} orders"
          >
            <span class="bar-value-top">${escapeHtml(bar.amount)}</span>
            <div class="bar-track">
              <div class="bar-fill" style="height: ${Math.max(10, Number(bar.percent) || 20)}%;"></div>
            </div>
          </div>
        `;
      })
      .join('');

    const axisHtml = chart
      .map((bar) => `<span class="bar-axis-label">${escapeHtml(bar.label)}</span>`)
      .join('');

    const highlightsHtml = (data.dailyHighlights || [])
      .map((line) => `<li>${escapeHtml(line)}</li>`)
      .join('');

    outputCardStage.innerHTML = `
      <article class="output-card" data-view="analytics">
        <div class="card-header">
          <div>
            <span class="card-kicker">LIVE BUSINESS ANALYTICS</span>
            <h2 class="card-title">${escapeHtml(data.cardTitle)}</h2>
            <p class="card-sub">${escapeHtml(data.periodLabel)}</p>
          </div>
          <span class="event-badge">9 PM Hisab Synced</span>
        </div>

        <div class="metrics-grid">
          ${metricsHtml}
        </div>

        <div class="chart-panel">
          <div class="chart-panel-header">
            <span class="chart-title">${escapeHtml(data.chartTitle)}</span>
            <span class="chart-hover-readout" id="chartReadout">Hover a bar to inspect orders</span>
          </div>
          <div class="mono-bar-chart" id="monoBarChart">
            ${barsHtml}
          </div>
          <div class="bar-axis-labels">
            ${axisHtml}
          </div>
        </div>

        <div class="chat-answer-box" style="margin-top: 16px;">
          <span class="msg-outgoing-label">SYNO AI SUMMARY</span>
          <div class="chat-answer-text">${formatReplyHtml(res.reply)}</div>
        </div>

        ${highlightsHtml ? `<ul class="highlights-list">${highlightsHtml}</ul>` : ''}
      </article>
    `;

    const chartReadout = document.getElementById('chartReadout');
    const barCols = Array.from(outputCardStage.querySelectorAll('.bar-col'));
    barCols.forEach((col) => {
      const idx = Number(col.dataset.barIdx);
      const item = chart[idx];
      if (!item || !chartReadout) return;
      const updateReadout = () => {
        chartReadout.textContent = `${item.label} · ${item.amount} (${item.orders} orders)`;
      };
      col.addEventListener('mouseenter', updateReadout);
      col.addEventListener('focus', updateReadout);
      col.addEventListener('click', updateReadout);
    });
  }

  function renderResponseView(res) {
    currentResponse = res;
    if (res.cardType === 'automation' && res.cardData) {
      renderAutomationCard(res);
    } else if (res.cardType === 'leak_detector' && res.cardData) {
      renderLeakDetectorCard(res);
    } else if (res.cardType === 'analytics' && res.cardData) {
      renderAnalyticsCard(res);
    } else {
      renderChatCard(res);
    }
  }

  function hasLiveAccess() {
    return Boolean(currentSession && currentSession.mode === 'user');
  }

  function getCurrentUserId() {
    if (!hasLiveAccess()) return '';
    return String(
      currentSession.userId || currentSession.phone || currentSession.email || ''
    ).trim();
  }

  function getLocalPendingOrders(userId) {
    if (!userId) return [];
    try {
      const orders = JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) || '[]');
      return (Array.isArray(orders) ? orders : [])
        .filter((order) => order.userId === userId && ['pending', 'pending_verification'].includes(String(order.status || '').toLowerCase()))
        .map((order) => ({
          id: String(order.purchaseId || order.orderId || ''),
          planName: String(order.plan || 'Shop Pro'),
          billingCycle: String(order.billingCycle || ''),
          status: String(order.status || 'pending'),
          createdAt: String(order.createdAt || ''),
        }));
    } catch {
      return [];
    }
  }

  function reconcileLocalPendingOrders(userId, pendingOrders) {
    if (!userId) return;
    const pendingIds = new Set(pendingOrders.map((order) => String(order.id || '')).filter(Boolean));
    try {
      const orders = JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) || '[]');
      if (!Array.isArray(orders)) return;
      const reconciled = orders.map((order) => {
        const isPending = order.userId === userId && ['pending', 'pending_verification'].includes(String(order.status || '').toLowerCase());
        if (isPending && order.purchaseId && !pendingIds.has(String(order.purchaseId))) {
          return { ...order, status: 'resolved' };
        }
        return order;
      });
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(reconciled));
    } catch { /* Supabase remains authoritative if local reconciliation is unavailable. */ }
  }

  async function loadUserPlan(sessionObj = currentSession, syncBillingCycle = true) {
    const userId = sessionObj?.mode === 'user'
      ? String(sessionObj.userId || sessionObj.phone || sessionObj.email || '').trim()
      : '';
    if (!userId) return null;

    if (pendingPlanUserId !== userId) {
      currentVerifiedPlan = null;
      pendingPlanUserId = userId;
      pendingPlanOrders = getLocalPendingOrders(userId);
      renderActivePlan(null, false, pendingPlanOrders);
    }

    try {
      const response = await fetch('/api/user-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({
          user_id: userId,
          email: sessionObj.email || '',
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error || 'Unable to load plan');
      if (getCurrentUserId() !== userId) return null;
      freePromptsRemaining = Number(result.promptsRemaining);
      promptsRemainingTop.textContent =
        freePromptsRemaining < 0 ? '∞' : String(freePromptsRemaining);
      freePromptsBadge.title =
        result.plan === 'free'
          ? `${freePromptsRemaining} free prompts left`
          : `${result.plan} · ${formatPromptLimit(result.promptLimit)}`;
      currentVerifiedPlan = result;
      if (result.pendingOrdersAvailable === true && Array.isArray(result.pendingOrders)) {
        pendingPlanOrders = result.pendingOrders;
        pendingPlanUserId = userId;
        reconcileLocalPendingOrders(userId, pendingPlanOrders);
      } else {
        pendingPlanOrders = getLocalPendingOrders(userId);
      }
      renderActivePlan(result, syncBillingCycle, pendingPlanOrders);
      return result;
    } catch (error) {
      if (speechSupportNote) speechSupportNote.textContent =
        `Plan sync note: ${error.message || 'Unable to load plan limit.'}`;
      if (!currentVerifiedPlan) renderActivePlan(null, false, pendingPlanOrders, true);
      return null;
    }

    window.addEventListener('storage', (event) => {
      if (event.key !== PLAN_UPDATE_STORAGE_KEY || !hasLiveAccess()) return;
      try {
        const update = JSON.parse(event.newValue || 'null');
        const currentUserId = getCurrentUserId();
        if (!update || (update.userId && update.userId !== currentUserId)) return;
        loadUserPlan();
      } catch {
        loadUserPlan();
      }
    });

    window.setInterval(() => {
      if (hasLiveAccess()) loadUserPlan(currentSession, false);
    }, 15_000);

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && hasLiveAccess()) loadUserPlan(currentSession, false);
    });

  }

  async function cancelActivePlan() {
    if (!hasLiveAccess()) return;
    const planName = activePlanName.textContent.trim();
    if (!window.confirm(
      `Cancel ${planName}? Your account will return to the free 10-prompt plan.`
    )) return;

    cancelPlanBtn.disabled = true;
    try {
      const userId = getCurrentUserId();
      const response = await fetch('/api/cancel-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({
          user_id: userId,
          email: currentSession.email || '',
          customer_name: currentSession.name || '',
          customer_phone: currentSession.phone || '',
          plan: planName,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        throw new Error(result.error || `Plan cancellation failed (${response.status})`);
      }

      currentVerifiedPlan = result.plan;
      renderActivePlan(currentVerifiedPlan, false, pendingPlanOrders);
      freePromptsRemaining = 10;
      promptsRemainingTop.textContent = '10';
      freePromptsBadge.title = '10 free prompts left';
      showAppToast(
        result.eventStorage?.ok === false
          ? 'Plan cancelled, but cancellation event sync failed.'
          : `${planName} cancelled. Your account is now on the free plan.`,
        '',
        result.eventStorage?.ok === false ? 'warning' : 'success'
      );
      loadUserPlan(currentSession, false);
    } catch (error) {
      showAppToast(
        `Plan could not be cancelled: ${error.message || 'Backend unavailable.'}`,
        '',
        'warning'
      );
    } finally {
      cancelPlanBtn.disabled = false;
    }
  }

  cancelPlanBtn.addEventListener('click', cancelActivePlan);

  function renderActivePlan(planResult, syncBillingCycle = true, pendingOrders = pendingPlanOrders, planSyncFailed = false) {
    const planKey = PLAN_KEY_BY_NAME[planResult?.plan] || '';
    const paidPlan = planKey && planResult.plan !== 'free';
    const pendingOrder = pendingOrders[0] || null;
    activePlanStatusCard.hidden = !paidPlan && !pendingOrder;
    cancelPlanBtn.hidden = !paidPlan;
    activePlanStateBadge.textContent = pendingOrder ? 'Pending UTR Verification' : paidPlan ? 'Active' : 'Free plan';
    activePlanStateBadge.classList.toggle('is-pending', Boolean(pendingOrder));
    activePlanPendingNotice.hidden = !pendingOrder;
    if (pendingOrder) {
      const pendingPlanName = normalizePlanName(pendingOrder.planName || 'Shop Pro');
      const cycleLabel = String(pendingOrder.billingCycle || 'selected billing cycle');
      activePlanPendingNotice.textContent = `${pendingPlanName} (${cycleLabel}) is awaiting UTR verification and admin approval; it is not active.`;
    }

    planCardArticles.forEach((card) => {
      const cardPlanKey = card.dataset.planCard;
      const button = card.querySelector('[data-select-plan]');
      if (!button.dataset.originalLabel) {
        button.dataset.originalLabel = button.textContent;
      }
      const current = paidPlan && cardPlanKey === planKey;
      const higher = paidPlan && PLAN_RANK_BY_KEY[cardPlanKey] > PLAN_RANK_BY_KEY[planKey];
      card.classList.toggle('is-current-plan', current);
      button.disabled = Boolean(paidPlan && (current || !higher));
      button.classList.toggle('is-active-plan', current);
      button.textContent = current
        ? 'Active'
        : higher
          ? 'Upgrade'
          : paidPlan
            ? 'Lower tier'
            : button.dataset.originalLabel;
    });

    if (!planResult) {
      activePlanName.textContent = planSyncFailed ? 'Verified plan unavailable' : 'Checking verified plan';
      activePlanLimitLeft.textContent = planSyncFailed ? 'Plan sync failed' : 'Loading verified limit';
      activePlanRenewal.textContent = planSyncFailed ? 'Try again after reconnecting' : 'Loading renewal status';
      activePlanProgress.setAttribute('aria-valuenow', '0');
      activePlanProgressFill.style.width = '0%';
      return;
    }

    if (paidPlan && syncBillingCycle) {
      const billingCycle = ['monthly', 'yearly', 'lifetime'].includes(planResult.billingCycle)
        ? planResult.billingCycle
        : planResult.renewsAt
          ? 'monthly'
          : 'lifetime';
      applyBillingCycle(billingCycle);
    }
    const limit = Number(planResult.promptLimit ?? planResult.prompt_limit ?? 10);
    const used = Number(planResult.promptsUsed) || 0;
    const serverRemaining = Number(planResult.promptsRemaining);
    const remaining = Number.isFinite(serverRemaining)
      ? serverRemaining
      : limit < 0 ? -1 : Math.max(0, limit - used);
    const percentRemaining = limit < 0
      ? 100
      : limit > 0
        ? Math.max(0, Math.min(100, (remaining / limit) * 100))
        : 0;

    activePlanName.textContent = paidPlan ? planResult.plan : 'Free';
    activePlanLimitLeft.textContent =
      remaining < 0 ? 'Unlimited prompts' : `${remaining.toLocaleString('en-IN')} prompts`;
    activePlanProgress.setAttribute('aria-valuenow', String(Math.round(percentRemaining)));
    activePlanProgressFill.style.width = `${percentRemaining}%`;
    activePlanRenewal.textContent = !paidPlan
      ? 'No renewal'
      : planResult.billingCycle === 'lifetime' || !planResult.renewsAt
        ? 'Lifetime access - No renewal'
        : formatRenewalDate(planResult.renewsAt);
  }

  function formatRenewalDate(renewsAt) {
    const date = new Date(renewsAt || '');
    if (!renewsAt || Number.isNaN(date.getTime())) return 'Renewal date pending';
    return `Renews ${date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })}`;
  }

  function getAnalyticsOwnerKey() {
    if (!hasLiveAccess()) return '';
    const identity = currentSession.phone || currentSession.email || currentSession.name;
    return `arven_syno_analytics_${encodeURIComponent(identity.toLowerCase())}`;
  }

  function emptyAnalyticsData() {
    return { totalQueries: 0, voiceReplies: 0, voiceCounts: {}, activity: [] };
  }

  function loadAnalyticsData(storageKey) {
    try {
      const parsed = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (!parsed || typeof parsed !== 'object') return emptyAnalyticsData();
      const voiceCounts = {};
      ['pro', 'tara', 'kabir', 'ananya'].forEach((voice) => {
        const count = Number(parsed.voiceCounts && parsed.voiceCounts[voice]);
        voiceCounts[voice] = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
      });
      return {
        totalQueries: Number.isFinite(parsed.totalQueries) ? Math.max(0, Math.floor(parsed.totalQueries)) : 0,
        voiceReplies: Number.isFinite(parsed.voiceReplies) ? Math.max(0, Math.floor(parsed.voiceReplies)) : 0,
        voiceCounts,
        activity: Array.isArray(parsed.activity)
          ? parsed.activity.filter((entry) => entry && typeof entry === 'object' && typeof entry.timestamp === 'string')
          : [],
      };
    } catch {
      analyticsStorageNotice.textContent = 'Analytics data could not be read from this browser.';
      analyticsStorageNotice.hidden = false;
      return emptyAnalyticsData();
    }
  }

  function saveAnalyticsData(storageKey, data) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
      analyticsStorageNotice.hidden = true;
      analyticsStorageNotice.textContent = '';
      return true;
    } catch {
      analyticsStorageNotice.textContent = 'Analytics could not be saved. Check available browser storage.';
      analyticsStorageNotice.hidden = false;
      return false;
    }
  }

  function sampleAnalyticsData() {
    const now = Date.now();
    const makeEntry = (minutesAgo, query, language, voice, type) => ({
      timestamp: new Date(now - minutesAgo * 60_000).toISOString(),
      query,
      language,
      voice,
      type,
      status: 'Success',
    });
    return {
      totalQueries: 128,
      voiceReplies: 96,
      voiceCounts: { pro: 42, tara: 25, kabir: 18, ananya: 11 },
      activity: [
        makeEntry(4, 'Aaj ka total hisaab aur pending payments', 'Hinglish', 'pro', 'voice'),
        makeEntry(26, 'Draft a polite follow-up for missed calls', 'EN', 'tara', 'text'),
        makeEntry(73, 'Pichle hafte ke top-selling items batao', 'HI', 'pro', 'voice'),
        makeEntry(145, 'Calculate GST on today’s counter sales', 'EN', 'kabir', 'text'),
        makeEntry(228, 'Customer ko order confirmation bhejo', 'Hinglish', 'ananya', 'voice'),
      ],
    };
  }

  function animateAnalyticsNumber(element, target, formatter = (value) => String(value)) {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const previousFrame = analyticsCounterFrames.get(element);
    if (previousFrame) cancelAnimationFrame(previousFrame);
    if (reducedMotion) {
      element.textContent = formatter(target);
      analyticsCounterFrames.delete(element);
      return;
    }
    const startedAt = performance.now();
    const duration = 620;
    const tick = (now) => {
      const progress = Math.min((now - startedAt) / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      element.textContent = formatter(Math.round(target * eased));
      if (progress < 1) {
        analyticsCounterFrames.set(element, requestAnimationFrame(tick));
      } else {
        analyticsCounterFrames.delete(element);
      }
    };
    element.textContent = formatter(0);
    analyticsCounterFrames.set(element, requestAnimationFrame(tick));
  }

  function voiceDisplayName(key) {
    const labels = { pro: 'SYNO PRO', tara: 'SYNO TARA', kabir: 'SYNO KABIR', ananya: 'SYNO ANANYA' };
    return labels[key] || 'SYNO PRO';
  }

  function renderAnalyticsChart(data) {
    analyticsVoiceChart.replaceChildren();
    const voices = ['pro', 'tara', 'kabir', 'ananya'];
    const maxCount = Math.max(1, ...voices.map((voice) => Number(data.voiceCounts[voice]) || 0));
    voices.forEach((voice, index) => {
      const count = Number(data.voiceCounts[voice]) || 0;
      const item = document.createElement('div');
      item.className = 'analytics-voice-item';
      item.style.setProperty('--voice-index', String(index));

      const label = document.createElement('div');
      label.className = 'analytics-voice-label';
      const name = document.createElement('span');
      name.textContent = voiceDisplayName(voice);
      const value = document.createElement('strong');
      value.textContent = String(count);
      label.append(name, value);

      const track = document.createElement('div');
      track.className = 'analytics-voice-track';
      track.setAttribute('role', 'img');
      track.setAttribute('aria-label', `${voiceDisplayName(voice)}: ${count} replies`);
      const bar = document.createElement('span');
      bar.className = 'analytics-voice-bar';
      bar.style.setProperty('--bar-width', `${count ? Math.max(4, (count / maxCount) * 100) : 0}%`);
      track.append(bar);
      item.append(label, track);
      analyticsVoiceChart.append(item);
    });
  }

  function renderAnalyticsActivity(data) {
    const searchTerm = analyticsSearch.value.trim().toLowerCase();
    const filtered = data.activity
      .filter((entry) => analyticsFilter === 'all' || entry.type === analyticsFilter)
      .filter((entry) => {
        if (!searchTerm) return true;
        return [entry.query, entry.language, voiceDisplayName(entry.voice), entry.status]
          .some((value) => String(value || '').toLowerCase().includes(searchTerm));
      })
      .sort((a, b) => {
        const left = a[analyticsSort.key] || '';
        const right = b[analyticsSort.key] || '';
        const comparison = analyticsSort.key === 'timestamp'
          ? new Date(left).getTime() - new Date(right).getTime()
          : String(left).localeCompare(String(right), undefined, { sensitivity: 'base' });
        return comparison * analyticsSort.direction;
      });

    analyticsActivityRows.replaceChildren();
    filtered.forEach((entry) => {
      const row = document.createElement('tr');
      const timestamp = new Date(entry.timestamp);
      const values = [
        Number.isNaN(timestamp.getTime()) ? '—' : timestamp.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }),
        entry.query || '—',
        entry.language || 'EN',
        voiceDisplayName(entry.voice),
        entry.status || 'Success',
      ];
      values.forEach((value, index) => {
        const cell = document.createElement('td');
        cell.textContent = value;
        if (index === 4) {
          const status = document.createElement('span');
          status.className = `analytics-status is-${String(value).toLowerCase()}`;
          status.textContent = value;
          cell.replaceChildren(status);
        }
        row.append(cell);
      });
      analyticsActivityRows.append(row);
    });
    analyticsActivityCount.textContent = `${filtered.length} ${filtered.length === 1 ? 'entry' : 'entries'}`;
    analyticsEmptyState.hidden = filtered.length > 0;
    analyticsSortButtons.forEach((button) => {
      const active = button.dataset.activitySort === analyticsSort.key;
      button.closest('th').setAttribute(
      'aria-sort',
      active ? (analyticsSort.direction > 0 ? 'ascending' : 'descending') : 'none'
      );
      button.querySelector('.sort-indicator').textContent = active ? (analyticsSort.direction > 0 ? '↑' : '↓') : '';
    });
  }

  function renderAnalyticsDashboard() {
    const isDemo = !hasLiveAccess();
    const ownerKey = getAnalyticsOwnerKey();
    const data = isDemo ? sampleAnalyticsData() : loadAnalyticsData(ownerKey);
    const activeKeys = Object.keys(data.voiceCounts);
    const topVoice = activeKeys.reduce((top, key) =>
      (Number(data.voiceCounts[key]) || 0) > (Number(data.voiceCounts[top]) || 0) ? key : top, '');
    const savedMinutes = data.totalQueries * 3;

    analyticsModeBadge.textContent = isDemo ? 'Demo Data' : 'Live Session Metrics';
    analyticsModeBadge.classList.toggle('is-demo', isDemo);
    analyticsDemoCta.hidden = !isDemo;
    analyticsShopOverview.textContent = isDemo
      ? 'A sample shop overview · Metrics below are illustrative and do not reflect a real account.'
      : `${currentSession.shopName || 'Your shop'} · ${currentSession.name}${currentSession.phone ? ` · ${currentSession.phone}` : ''}`;
    analyticsTopVoice.textContent = topVoice ? voiceDisplayName(topVoice) : '—';
    analyticsTopVoiceFoot.textContent = topVoice
      ? `${Number(data.voiceCounts[topVoice]) || 0} replies played`
      : 'No voice replies played yet';
    animateAnalyticsNumber(analyticsQueryCount, data.totalQueries);
    animateAnalyticsNumber(analyticsVoiceCount, data.voiceReplies);
    animateAnalyticsNumber(analyticsTimeSaved, savedMinutes, (value) =>
      value >= 60 ? `${(value / 60).toFixed(value % 60 === 0 ? 0 : 1)} hrs` : `${value} min`
    );
    renderAnalyticsChart(data);
    renderAnalyticsActivity(data);
  }

  function recordAnalyticsQuery(ownerKey, query, language, voice, type) {
    if (!ownerKey) return '';
    const data = loadAnalyticsData(ownerKey);
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    data.totalQueries += 1;
    data.activity.unshift({
      id,
      timestamp: new Date().toISOString(),
      query: String(query || '[Voice query]').slice(0, 180),
      language: normalizeAnalyticsLanguage(language),
      voice,
      type,
      status: 'Processing',
    });
    data.activity = data.activity.slice(0, 150);
    saveAnalyticsData(ownerKey, data);
    renderAnalyticsDashboard();
    return id;
  }

  function updateAnalyticsQuery(ownerKey, id, updates) {
    if (!ownerKey || !id) return;
    const data = loadAnalyticsData(ownerKey);
    const entry = data.activity.find((item) => item.id === id);
    if (!entry) return;
    Object.assign(entry, updates);
    saveAnalyticsData(ownerKey, data);
    renderAnalyticsDashboard();
  }

  function normalizeAnalyticsLanguage(language) {
    const value = String(language || '').toLowerCase();
    if (value.includes('hinglish')) return 'Hinglish';
    if (value === 'hi' || value.includes('hindi')) return 'HI';
    return 'EN';
  }

  function recordAnalyticsVoiceReply(ownerKey, voice) {
    if (!ownerKey) return;
    const data = loadAnalyticsData(ownerKey);
    data.voiceReplies += 1;
    data.voiceCounts[voice] = (Number(data.voiceCounts[voice]) || 0) + 1;
    saveAnalyticsData(ownerKey, data);
    renderAnalyticsDashboard();
  }

  analyticsSearch.addEventListener('input', renderAnalyticsDashboard);
  analyticsFilterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      analyticsFilter = button.dataset.activityFilter;
      analyticsFilterButtons.forEach((filterButton) => {
        const active = filterButton === button;
        filterButton.classList.toggle('is-active', active);
        filterButton.setAttribute('aria-pressed', String(active));
      });
      renderAnalyticsDashboard();
    });
  });
  analyticsSortButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const key = button.dataset.activitySort;
      analyticsSort.direction = analyticsSort.key === key ? -analyticsSort.direction : (key === 'timestamp' ? -1 : 1);
      analyticsSort.key = key;
      renderAnalyticsDashboard();
    });
  });
  document.querySelectorAll('[data-analytics-auth]').forEach((button) => {
    button.addEventListener('click', () => openAuthModal('login'));
  });
  document.querySelectorAll('[data-studio-auth]').forEach((button) => {
    button.addEventListener('click', () => openAuthModal('login'));
  });

  function requireLiveAccess(action) {
    if (hasLiveAccess()) return true;
    const message = currentSession && currentSession.mode === 'guest'
      ? `Sign in or create an account to unlock ${action}. Guest Demo Preview keeps live testing disabled.`
      : `Sign in or create an account to unlock ${action}, or continue as a guest to preview the app.`;
    openAuthModal('login', message);
    return false;
  }

  // Send text or recorded audio to /api/chat
  async function submitToChat({ message = '', audioBlob = null, silent = false } = {}) {
    if (!requireLiveAccess('live AI prompts and voice tests')) return;
    if (!silent) primeAudioPlaybackFromGesture();
    const cleanText = String(message || '').trim();
    if (!cleanText && !audioBlob) return;
    if (isSubmitting) return;
    const analyticsOwnerKey = getAnalyticsOwnerKey();
    let analyticsEntryId = '';

    isSubmitting = true;
    stopAudioPlayback();
    if (speechSupportNote) speechSupportNote.textContent = '';

    if (cleanText) {
      demoChips.forEach((chip) => {
        const matches = chip.dataset.command?.toLowerCase() === cleanText.toLowerCase();
        chip.classList.toggle('is-selected', Boolean(matches));
      });
    } else {
      demoChips.forEach((chip) => chip.classList.remove('is-selected'));
    }

    outputCardStage.innerHTML = `
      <div class="output-card loading-card">
        ${
          audioBlob
            ? 'Listening to your voice clip & thinking with Gemini...'
            : `SYNO AI is thinking on “${escapeHtml(cleanText)}”...`
        }
      </div>
    `;

    try {
      let fetchOptions;
      if (audioBlob) {
        const formData = new FormData();
        const ext = (audioBlob.type || '').includes('mp4')
          ? 'mp4'
          : (audioBlob.type || '').includes('ogg')
            ? 'ogg'
            : 'webm';
        formData.append('audio', audioBlob, `syno-voice.${ext}`);
        formData.append('history', JSON.stringify(chatHistory.slice(-12)));
        formData.append('language', uiLanguage);
        const userId = getCurrentUserId();
        if (userId) formData.append('user_id', userId);
        if (cleanText) formData.append('message', cleanText);
        fetchOptions = {
          method: 'POST',
          body: formData,
        };
      } else {
        fetchOptions = {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: cleanText,
            history: chatHistory.slice(-12),
            user_id: getCurrentUserId(),
            language: uiLanguage,
          }),
        };
      }

      analyticsEntryId = recordAnalyticsQuery(
        analyticsOwnerKey,
        cleanText || '[Voice query]',
        uiLanguage.toUpperCase(),
        selectedVoiceKey,
        audioBlob ? 'voice' : 'text'
      );
      const res = await fetch('/api/chat', fetchOptions);
      const body = await res.json();
      if (!res.ok || !body.ok) {
        throw new Error(body.error || `Chat request failed (${res.status})`);
      }

      const userTurnText = body.transcript || cleanText || '[Voice query]';
      updateAnalyticsQuery(
        analyticsOwnerKey,
        analyticsEntryId,
        {
          query: String(userTurnText).slice(0, 180),
          language: normalizeAnalyticsLanguage(body.languageDetected),
          status: 'Success',
        }
      );
      decrementFreePrompt(body.promptUsage);

      if (audioBlob && body.transcript) {
        if (liveTranscriptText) liveTranscriptText.hidden = false;
        if (liveTranscriptText) liveTranscriptText.textContent = `“${body.transcript}”`;
      }

      chatHistory.push({ role: 'user', text: userTurnText });
      chatHistory.push({ role: 'model', text: body.reply });
      if (chatHistory.length > 24) {
        chatHistory = chatHistory.slice(-24);
      }

      metaModelBadge.textContent = body.model || 'gemini-3.5-flash-lite';
      metaVoiceBadge.textContent = VOICE_LABELS[selectedVoiceKey] || 'SYNO Pro';
      metaLangBadge.textContent = body.languageDetected || 'English';

      renderResponseView(body);

      const speechText = body.spokenSummary || body.reply;
      if (!silent) {
        await speakWithElevenLabs(speechText, analyticsOwnerKey);
      } else {
        currentSpokenText = speechText;
        spokenConfirmationText.textContent = speechText;
      }
    } catch (err) {
      updateAnalyticsQuery(analyticsOwnerKey, analyticsEntryId, { status: 'Failed' });
      outputCardStage.innerHTML = `
        <div class="output-card loading-card">
          ${escapeHtml(err.message || 'Unable to reach SYNO AI.')}
        </div>
      `;
      spokenConfirmationText.textContent = err.message || 'Request failed.';
    } finally {
      isSubmitting = false;
    }
  }

  // Brave-Compatible MediaRecorder Microphone Helpers
  function pickSupportedAudioMimeType() {
    if (typeof MediaRecorder === 'undefined') return '';
    const candidates = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/ogg;codecs=opus',
      'audio/mp4',
    ];
    for (const mime of candidates) {
      if (typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(mime)) {
        return mime;
      }
    }
    return '';
  }

  function updateMicVisuals() {
    const active = isRecordingSingle || isHandsFreeActive;
    studioOrbWrap?.classList.toggle('is-listening', active);
    studioMicBtn?.setAttribute('aria-pressed', String(active));
    studioMicBtn?.setAttribute('aria-label', active ? 'Stop voice recording' : 'Start voice recording');
    if (isHandsFreeActive) {
      if (studioActivityLabel) studioActivityLabel.textContent = vadRecordingActive ? 'Capturing voice' : 'Hands-Free listening';
    } else if (isRecordingSingle) {
      if (studioActivityLabel) studioActivityLabel.textContent = 'Listening to your voice';
    } else if (!isSpeaking) {
      if (studioActivityLabel) studioActivityLabel.textContent = hasLiveAccess() ? 'Ready to listen' : 'Demo preview · locked';
    }
  }

  function releaseActiveStream() {
    if (recordingTimerId) {
      clearInterval(recordingTimerId);
      recordingTimerId = null;
    }
    if (vadRafId) {
      cancelAnimationFrame(vadRafId);
      vadRafId = null;
    }
    if (vadAudioCtx) {
      vadAudioCtx.close().catch(() => {});
      vadAudioCtx = null;
      vadAnalyser = null;
    }
    if (activeStream) {
      activeStream.getTracks().forEach((track) => track.stop());
      activeStream = null;
    }
    mediaRecorder = null;
  }

  async function startSingleRecording() {
    if (!requireLiveAccess('microphone recording and live voice tests')) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
      if (speechSupportNote) speechSupportNote.textContent =
        'Microphone recording is not supported in this browser context. Type your prompt below.';
      return;
    }

    if (isHandsFreeActive) {
      handsFreeToggle.checked = false;
      stopHandsFreeMode();
    }

    primeAudioPlaybackFromGesture();
    stopAudioPlayback();
    if (speechSupportNote) speechSupportNote.textContent = '';

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      activeStream = stream;
      recordedChunks = [];
      const mimeType = pickSupportedAudioMimeType();
      mediaRecorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          recordedChunks.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const chunks = recordedChunks.slice();
        const recMime = (mediaRecorder && mediaRecorder.mimeType) || mimeType || 'audio/webm';
        const elapsedMs = Date.now() - recordingStartedAt;
        isRecordingSingle = false;
        releaseActiveStream();
        updateMicVisuals();

        if (!chunks.length || elapsedMs < 350) {
          if (liveTranscriptText) liveTranscriptText.hidden = true;
          if (speechSupportNote) speechSupportNote.textContent = 'Recording was too short. Hold/speak a bit longer and tap again.';
          return;
        }

        const audioBlob = new Blob(chunks, { type: recMime });
        if (liveTranscriptText) liveTranscriptText.hidden = false;
        if (liveTranscriptText) liveTranscriptText.textContent = 'Sending voice clip to SYNO AI...';
        submitToChat({ audioBlob });
      };

      recordingStartedAt = Date.now();
      isRecordingSingle = true;
      if (liveTranscriptText) liveTranscriptText.hidden = false;
      if (liveTranscriptText) liveTranscriptText.textContent = 'Recording 0:00 · Tap microphone when done';
      updateMicVisuals();

      mediaRecorder.start(250);

      recordingTimerId = setInterval(() => {
        const secs = Math.floor((Date.now() - recordingStartedAt) / 1000);
        const mm = Math.floor(secs / 60);
        const ss = String(secs % 60).padStart(2, '0');
        if (liveTranscriptText) liveTranscriptText.textContent = `Recording ${mm}:${ss} · Tap microphone to send`;
        if (secs >= 30 && mediaRecorder && mediaRecorder.state === 'recording') {
          mediaRecorder.stop();
        }
      }, 250);
    } catch (err) {
      isRecordingSingle = false;
      releaseActiveStream();
      updateMicVisuals();
      if (speechSupportNote) speechSupportNote.textContent =
        err && err.name === 'NotAllowedError'
          ? 'Microphone permission denied. Allow mic access in Brave/browser settings to speak.'
          : `Microphone error: ${err && err.message ? err.message : 'Unable to start recording'}`;
    }
  }

  function stopSingleRecording() {
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.stop();
    } else {
      isRecordingSingle = false;
      releaseActiveStream();
      updateMicVisuals();
    }
  }

  // Brave-compatible Hands-Free Shop Mode (AudioContext VAD + MediaRecorder)
  async function startHandsFreeMode() {
    if (!requireLiveAccess('Hands-Free live voice testing')) {
      handsFreeToggle.checked = false;
      return;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
      handsFreeToggle.checked = false;
      if (speechSupportNote) speechSupportNote.textContent = 'Hands-Free audio mode requires microphone & MediaRecorder support.';
      return;
    }

    primeAudioPlaybackFromGesture();
    if (isRecordingSingle) {
      stopSingleRecording();
    }

    stopAudioPlayback();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      activeStream = stream;
      isHandsFreeActive = true;
      vadRecordingActive = false;
      if (liveTranscriptText) liveTranscriptText.hidden = false;
      if (liveTranscriptText) liveTranscriptText.textContent = 'Hands-Free ready · Speak naturally';
      if (speechSupportNote) speechSupportNote.textContent =
        'Hands-Free Shop Mode active (Brave-compatible audio capture). Pause 1.2s after speaking to send.';
      updateMicVisuals();

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      vadAudioCtx = new AudioCtx();
      const source = vadAudioCtx.createMediaStreamSource(stream);
      vadAnalyser = vadAudioCtx.createAnalyser();
      vadAnalyser.fftSize = 1024;
      source.connect(vadAnalyser);

      const dataArray = new Uint8Array(vadAnalyser.fftSize);
      const mimeType = pickSupportedAudioMimeType();

      const beginClip = () => {
        if (!isHandsFreeActive || !activeStream || vadRecordingActive) return;
        recordedChunks = [];
        vadRecordingActive = true;
        vadSpeechStartedAt = Date.now();
        vadLastLoudAt = Date.now();

        mediaRecorder = mimeType ? new MediaRecorder(activeStream, { mimeType }) : new MediaRecorder(activeStream);
        mediaRecorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) recordedChunks.push(ev.data);
        };
        mediaRecorder.onstop = () => {
          const chunks = recordedChunks.slice();
          const recMime = (mediaRecorder && mediaRecorder.mimeType) || mimeType || 'audio/webm';
          const dur = Date.now() - vadSpeechStartedAt;
          vadRecordingActive = false;
          updateMicVisuals();

          if (!isHandsFreeActive || !chunks.length || dur < 650) {
            return;
          }

          const audioBlob = new Blob(chunks, { type: recMime });
          if (liveTranscriptText) liveTranscriptText.textContent = 'Processing voice clip...';
          submitToChat({ audioBlob });
        };

        mediaRecorder.start(200);
        updateMicVisuals();
      };

      const monitorLoop = () => {
        if (!isHandsFreeActive || !vadAnalyser) return;
        vadAnalyser.getByteTimeDomainData(dataArray);

        let sumSq = 0;
        for (let i = 0; i < dataArray.length; i += 1) {
          const v = (dataArray[i] - 128) / 128;
          sumSq += v * v;
        }
        const rms = Math.sqrt(sumSq / dataArray.length);
        const now = Date.now();

        // Pause detection while SYNO is speaking or waiting for Gemini
        if (!isSpeaking && !isSubmitting) {
          if (rms > 0.028) {
            vadLastLoudAt = now;
            if (!vadRecordingActive) {
              beginClip();
            }
          } else if (vadRecordingActive) {
            const silentMs = now - vadLastLoudAt;
            const clipMs = now - vadSpeechStartedAt;
            if (silentMs > 1250 || clipMs > 15000) {
              if (mediaRecorder && mediaRecorder.state === 'recording') {
                mediaRecorder.stop();
              }
            }
          }
        } else if (vadRecordingActive && mediaRecorder && mediaRecorder.state === 'recording') {
          vadRecordingActive = false;
          recordedChunks = [];
          mediaRecorder.stop();
        }

        vadRafId = requestAnimationFrame(monitorLoop);
      };

      vadRafId = requestAnimationFrame(monitorLoop);
    } catch (err) {
      isHandsFreeActive = false;
      handsFreeToggle.checked = false;
      releaseActiveStream();
      updateMicVisuals();
      if (speechSupportNote) speechSupportNote.textContent =
        err && err.name === 'NotAllowedError'
          ? 'Microphone permission denied. Allow mic access to enable Hands-Free Shop Mode.'
          : `Hands-Free error: ${err && err.message ? err.message : 'Unable to access mic'}`;
    }
  }

  function stopHandsFreeMode() {
    isHandsFreeActive = false;
    vadRecordingActive = false;
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      try {
        mediaRecorder.stop();
      } catch {
        // ignore
      }
    }
    releaseActiveStream();
    if (liveTranscriptText) liveTranscriptText.hidden = true;
    if (speechSupportNote) speechSupportNote.textContent = '';
    updateMicVisuals();
  }

  // Event Wiring
  const ROUTE_PATHS = {
    home: '/',
    analytics: '/analytics',
    shop: '/shop',
    cart: '/cart',
    checkout: '/checkout',
  };
  const routeLinks = Array.from(document.querySelectorAll('a[data-route-link]'));
  let routeTransitionTimer = null;

  function getRouteForPath(pathname) {
    return Object.keys(ROUTE_PATHS).find((route) => ROUTE_PATHS[route] === pathname) || 'home';
  }

  function renderRoute(pathname) {
    const route = getRouteForPath(pathname);
    const viewRoute = ['cart', 'checkout'].includes(route) ? 'shop' : route;
    const previousViewRoute = document.body.dataset.route;
    document.body.dataset.route = viewRoute;
    document.querySelectorAll('[data-page]').forEach((page) => {
      if (page.dataset.page === viewRoute || page.dataset.page === 'shared') page.classList.add('is-visible');
      else page.classList.remove('is-visible');
    });
    document.querySelectorAll('.rail-link[data-route]').forEach((link) => {
      const active = link.dataset.route === route;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    const titles = {
      home: 'A.R.V.E.N — Powered by SYNO AI | Voice-First Business Manager',
      synoai: 'SYNO AI Studio — A.R.V.E.N',
      analytics: 'Analytics & Dashboard — A.R.V.E.N SYNO AI',
      shop: 'Pricing & Hardware Shop — A.R.V.E.N SYNO AI',
      checkout: 'Checkout — A.R.V.E.N SYNO AI',
    };
    document.title = titles[route] || titles[viewRoute];
    if (previousViewRoute && previousViewRoute !== viewRoute) {
      const shell = document.querySelector('.workspace-main');
      if (shell) {
        if (routeTransitionTimer) window.clearTimeout(routeTransitionTimer);
        shell.classList.remove('is-route-transitioning');
        void shell.offsetWidth;
        shell.classList.add('is-route-transitioning');
        routeTransitionTimer = window.setTimeout(() => {
          shell.classList.remove('is-route-transitioning');
          routeTransitionTimer = null;
        }, 460);
      }
    }
  }

  function navigateToPath(pathname, { push = true } = {}) {
    const route = getRouteForPath(pathname);
    const nextPath = ROUTE_PATHS[route];
    if (push && window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    renderRoute(nextPath);
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (railMobileQuery.matches) setRailExpanded(false);
  }

  function setRailExpanded(expanded) {
    document.body.classList.toggle('rail-expanded', expanded);
    document.body.classList.toggle('rail-collapsed', !expanded);
    railToggleBtn.setAttribute('aria-expanded', String(expanded));
    railToggleBtn.setAttribute(
      'aria-label',
      expanded ? 'Collapse left navigation rail' : 'Expand left navigation rail'
    );
    mobileRailTrigger.setAttribute('aria-expanded', String(expanded));
    mobileRailTrigger.setAttribute(
      'aria-label',
      expanded ? 'Close A.R.V.E.N navigation drawer' : 'Open A.R.V.E.N navigation drawer'
    );
    railBackdrop.hidden = true;
  }

  setRailExpanded(!railMobileQuery.matches);
  railToggleBtn.addEventListener('click', () => {
    setRailExpanded(!document.body.classList.contains('rail-expanded'));
  });
  mobileRailTrigger.addEventListener('click', () => {
    setRailExpanded(!document.body.classList.contains('rail-expanded'));
  });
  routeLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const destination = new URL(link.href, window.location.href);
      if (destination.origin !== window.location.origin) return;
      event.preventDefault();
      navigateToPath(destination.pathname);
      if (destination.hash) {
        window.requestAnimationFrame(() => {
          const target = document.getElementById(decodeURIComponent(destination.hash.slice(1)));
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
    });
  });
  window.addEventListener('popstate', () => {
    navigateToPath(window.location.pathname, { push: false });
  });
  renderRoute(window.location.pathname);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && document.body.classList.contains('rail-expanded')) {
      setRailExpanded(false);
    }
  });
  railMobileQuery.addEventListener('change', (event) => {
    setRailExpanded(!event.matches);
  });

  async function refreshVoiceAvailability() {
    if (!voiceSelect) return;
    try {
      const response = await fetch('/api/health', { cache: 'no-store' });
      if (!response.ok) return;
      const config = await response.json();
      if (!Array.isArray(config.voices)) return;

      const configuredKeys = new Set();
      config.voices.forEach((voice) => {
        const option = voiceSelect.querySelector(`option[value="${voice.key}"]`);
        if (!option) return;
        const label = VOICE_LABELS[voice.key] || voice.label;
        option.disabled = !voice.configured;
        option.textContent = voice.configured ? label : `${label} (not configured)`;
        option.title = voice.configured
          ? `${label} is ready for ElevenLabs playback.`
          : `${label} needs its ElevenLabs voice ID configured on the server.`;
        if (voice.configured) configuredKeys.add(voice.key);
      });

      if (configuredKeys.size && !configuredKeys.has(selectedVoiceKey)) {
        const fallbackKey = config.voices.find((voice) => voice.configured)?.key;
        if (fallbackKey) saveVoiceKey(fallbackKey);
      }
    } catch {
      // Leave the four choices available when the status endpoint cannot be reached.
    }
  }
  refreshVoiceAvailability();

  heroPreviewChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const prompt = chip.dataset.heroPreview || '';
      heroPreviewInput.value = prompt;
      runHeroPreview(prompt);
    });
  });

  if (heroPreviewForm) {
    heroPreviewForm.addEventListener('submit', (event) => {
      event.preventDefault();
      runHeroPreview(heroPreviewInput.value);
    });
  }

  demoChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const cmd = chip.dataset.command;
      if (cmd) submitToChat({ message: cmd });
    });
  });

  voiceReplyToggle.addEventListener('click', () => {
    voiceRepliesEnabled = !voiceRepliesEnabled;
    voiceReplyToggle.setAttribute('aria-pressed', String(voiceRepliesEnabled));
    voiceReplyDot.classList.toggle('active', voiceRepliesEnabled);
    voiceReplyState.textContent = voiceRepliesEnabled ? 'ON' : 'OFF';
    if (!voiceRepliesEnabled) {
      stopAudioPlayback();
    }
  });

  replaySpeechBtn.addEventListener('click', () => {
    if (!requireLiveAccess('live voice playback')) return;
    primeAudioPlaybackFromGesture();
    speakWithElevenLabs(currentSpokenText);
  });

  // Pricing Billing Toggle
  function applyBillingCycle(cycle) {
    currentBilling = cycle;
    if (window.motionApp) window.motionApp.setBillingCycle(cycle);
    const data = PRICING_TABLE[cycle] || PRICING_TABLE.monthly;
    ['starter', 'pro', 'vip'].forEach((tier) => {
      const priceEl = document.querySelector(`[data-price-tier="${tier}"]`);
      const periodEl = document.querySelector(`[data-period-tier="${tier}"]`);
      if (priceEl) priceEl.textContent = data[tier].amount;
      if (periodEl) periodEl.textContent = data[tier].period;
    });

    billingTabs.forEach((tab) => {
      const active = tab.dataset.billing === cycle;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    ['starter', 'pro', 'vip'].forEach((tier) => {
      const lPriceEl = document.querySelector(`[data-landing-price="${tier}"]`);
      const lPeriodEl = document.querySelector(`[data-landing-period="${tier}"]`);
      if (lPriceEl) lPriceEl.textContent = data[tier].amount;
      if (lPeriodEl) lPeriodEl.textContent = data[tier].period === 'Lifetime' ? ' one-time' : data[tier].period;
    });

    landingBillingBtns.forEach((btn) => {
      const active = btn.dataset.landingBilling === cycle;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    updateCurrencyPresentation();
  }

  billingTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      applyBillingCycle(tab.dataset.billing);
    });
  });

  landingBillingBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyBillingCycle(btn.dataset.landingBilling);
    });
  });

  // =========================================================
  // Auth (Login, Signup & Continue as Guest)
  // =========================================================
  function loadSession() {
    try {
      const raw = localStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;
      if (parsed.mode === 'guest') return parsed;
      if (parsed.mode === 'user' && typeof parsed.name === 'string' && parsed.name.trim()) return parsed;
      return null;
    } catch {
      return null;
    }
  }

  function saveSession(sessionObj) {
    try {
      if (sessionObj) {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionObj));
      } else {
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      authGateNotice.textContent = 'Session storage is unavailable. Enable browser storage and try again.';
      authGateNotice.hidden = false;
      return false;
    }
    currentSession = sessionObj;
    renderAuthHeader();
    return true;
  }

  function loadAccounts() {
    try {
      const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveAccounts(accounts) {
    try {
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
      return true;
    } catch {
      return false;
    }
  }

  function renderAuthHeader() {
    updateAutomationAccess();
    if (synoPreviewCta) synoPreviewCta.textContent = 'Open SYNO';
    if (studioDemoLock) studioDemoLock.hidden = hasLiveAccess();
    if (!hasLiveAccess() && !isRecordingSingle && !isHandsFreeActive && !isSpeaking) {
      if (studioActivityLabel) studioActivityLabel.textContent = 'Demo preview · locked';
    } else if (hasLiveAccess() && !isRecordingSingle && !isHandsFreeActive && !isSpeaking) {
      if (studioActivityLabel) studioActivityLabel.textContent = 'Ready to listen';
    }
    if (!currentSession) {
      authStatusDot.classList.remove('active');
      authBadgeLabel.textContent = 'Sign In / Guest';
      if (landingAuthBtn) landingAuthBtn.textContent = 'Sign in';
      accountModeTag.textContent = 'SIGNED OUT';
      accountPopoverName.textContent = 'Not signed in';
      accountPopoverSub.textContent = 'Sign in or continue as guest';
      signOutBtn.hidden = true;
      railLogoutBtn.hidden = true;
      checkoutAuthStatusText.textContent = 'Session: Not signed in (Guest or login required for checkout)';
      checkoutGuestQuickBtn.hidden = false;
      renderAnalyticsDashboard();
      return;
    }

    authStatusDot.classList.add('active');
    if (currentSession.mode === 'guest') {
      authBadgeLabel.textContent = 'Guest Mode';
      if (landingAuthBtn) landingAuthBtn.textContent = 'Guest';
      accountModeTag.textContent = 'GUEST SESSION';
      accountPopoverName.textContent = 'Guest Shopkeeper';
      accountPopoverSub.textContent = 'Local demo session active';
      checkoutAuthStatusText.textContent = 'Session: Guest Mode active';
    } else {
      const shortBadge = currentSession.shopName
        ? `${currentSession.name.split(' ')[0]} · ${currentSession.shopName}`
        : currentSession.name;
      authBadgeLabel.textContent =
        shortBadge.length > 24 ? `${shortBadge.slice(0, 22)}…` : shortBadge;
      if (landingAuthBtn) {
        const firstName = currentSession.name.split(' ')[0];
        landingAuthBtn.textContent = firstName.length > 14 ? `${firstName.slice(0, 12)}…` : firstName;
      }
      accountModeTag.textContent = 'SIGNED IN';
      accountPopoverName.textContent = currentSession.name;
      accountPopoverSub.textContent = `${currentSession.shopName || 'ARVEN Account'} · ${currentSession.phone || ''}`;
      checkoutAuthStatusText.textContent = `Signed in as ${currentSession.name} (${currentSession.shopName || 'Owner'})`;
    }
    signOutBtn.hidden = false;
    railLogoutBtn.hidden = false;
    checkoutGuestQuickBtn.hidden = currentSession.mode === 'guest';
    renderAnalyticsDashboard();
  }

  function setAuthTab(tabName) {
    authTabs.forEach((tab) => {
      const active = tab.dataset.authTab === tabName;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    loginForm.hidden = tabName !== 'login';
    signupForm.hidden = tabName !== 'signup';
    loginErrorMsg.hidden = true;
    signupErrorMsg.hidden = true;
  }

  function openAuthModal(defaultTab = 'login', message = '') {
    accountPopover.hidden = true;
    authTriggerBtn.setAttribute('aria-expanded', 'false');
    setAuthTab(defaultTab);
    authIntro.textContent = currentSession && currentSession.mode === 'user'
      ? 'Switch accounts or sign in to a different A.R.V.E.N profile.'
      : 'Sign in or create an account to unlock live testing. You can also explore the app in demo preview.';
    translatePage();
    authGateNotice.textContent = message;
    authGateNotice.hidden = !message;
    closeAuthModalBtn.hidden = !currentSession;
    authModal.classList.toggle('is-entry', !currentSession);
    document.body.classList.add('auth-modal-open');
    authModal.hidden = false;
    setTimeout(() => {
      if (defaultTab === 'signup') signupNameInput.focus();
      else loginIdentifierInput.focus();
    }, 50);
  }

  function closeAuthModal() {
    if (!currentSession) return false;
    authModal.hidden = true;
    document.body.classList.remove('auth-modal-open');
    authGateNotice.hidden = true;
    return true;
  }

  function showAppToast(message, href = '', tone = 'info') {
    const toastKey = `${tone}|${href}|${message}`;
    Array.from(appToastRegion.children).forEach((existingToast) => {
      if (existingToast.dataset.toastKey === toastKey) existingToast.remove();
    });
    const toast = document.createElement('div');
    toast.className = `app-toast is-${tone}`;
    toast.dataset.toastKey = toastKey;
    toast.setAttribute('role', 'status');
    const copy = document.createElement('span');
    copy.textContent = message;
    toast.append(copy);
    if (href) {
      const link = document.createElement('a');
      link.href = href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'Open WhatsApp';
      toast.append(link);
    }
    const dismiss = document.createElement('button');
    dismiss.type = 'button';
    dismiss.className = 'toast-dismiss';
    dismiss.setAttribute('aria-label', 'Dismiss notification');
    dismiss.textContent = '×';
    dismiss.addEventListener('click', () => toast.remove());
    toast.append(dismiss);
    appToastRegion.append(toast);
    window.setTimeout(() => toast.remove(), 9000);
    return toast;
  }

  function renderNotifyStatus(element, message, href = '') {
    if (!element) return;
    element.replaceChildren();
    const copy = document.createElement('span');
    copy.textContent = message;
    element.append(copy);
    if (href) {
      const link = document.createElement('a');
      link.href = href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'Open WhatsApp preview';
      element.append(document.createTextNode(' '), link);
    }
    element.hidden = false;
  }

  function getAlertPreferenceAccountKey(session = currentSession) {
    if (!session || session.mode !== 'user') return '';
    const mobile = validateIndianMobile(session.phone || '');
    const email = validateEmail(session.email || '');
    const contactKey = mobile.valid
      ? mobile.normalized
      : email.valid ? email.value : '';
    if (!contactKey) return '';

    try {
      const identityStorageKey =
        `${ALERT_PREFS_STORAGE_KEY}:identity:${encodeURIComponent(contactKey)}`;
      let preferenceId = localStorage.getItem(identityStorageKey);
      if (!preferenceId) {
        if (!window.crypto || typeof window.crypto.randomUUID !== 'function') {
          throw new Error('Secure browser ID generation is unavailable.');
        }
        preferenceId = window.crypto.randomUUID();
        localStorage.setItem(identityStorageKey, preferenceId);
      }
      return preferenceId;
    } catch (error) {
      setAlertPreferencesStatus(
        `Secure preference storage is unavailable: ${error.message || 'browser storage error'}`,
        true
      );
      return '';
    }
  }

  function getAlertPreferencesLocalKey(accountKey) {
    return `${ALERT_PREFS_STORAGE_KEY}:${encodeURIComponent(accountKey)}`;
  }

  function normalizeLocalAlertPreferences(value) {
    const prefs = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    const mobile = validateIndianMobile(prefs.whatsappPhone || '');
    const email = validateEmail(prefs.emailAddress || '');
    return {
      whatsappEnabled: typeof prefs.whatsappEnabled === 'boolean' ? prefs.whatsappEnabled : true,
      emailEnabled: typeof prefs.emailEnabled === 'boolean' ? prefs.emailEnabled : false,
      onAccount: typeof prefs.onAccount === 'boolean' ? prefs.onAccount : true,
      onPurchase: typeof prefs.onPurchase === 'boolean' ? prefs.onPurchase : true,
      onAbandonedCart: typeof prefs.onAbandonedCart === 'boolean' ? prefs.onAbandonedCart : true,
      whatsappPhone: mobile.valid ? mobile.normalized : '',
      emailAddress: email.valid ? email.value : '',
    };
  }

  function readAlertPreferencesFromForm() {
    return {
      whatsappEnabled: alertWhatsappToggle.checked,
      emailEnabled: alertEmailToggle.checked,
      onAccount: alertEventAccount.checked,
      onPurchase: alertEventPurchase.checked,
      onAbandonedCart: alertEventAbandoned.checked,
      whatsappPhone: alertWhatsappPhone.value.trim(),
      emailAddress: alertEmailAddress.value.trim(),
    };
  }

  function renderAlertPreferences() {
    alertWhatsappToggle.checked = alertPreferences.whatsappEnabled;
    alertEmailToggle.checked = alertPreferences.emailEnabled;
    alertEventAccount.checked = alertPreferences.onAccount;
    alertEventPurchase.checked = alertPreferences.onPurchase;
    alertEventAbandoned.checked = alertPreferences.onAbandonedCart;
    alertWhatsappPhone.value =
      alertPreferences.whatsappPhone || (currentSession?.mode === 'user' ? currentSession.phone || '' : '');
    alertEmailAddress.value =
      alertPreferences.emailAddress || (currentSession?.mode === 'user' ? currentSession.email || '' : '');
  }

  function updateAutomationAccess() {
    const signedIn = currentSession?.mode === 'user';
    alertPrefsFields.disabled = !signedIn;
    automationAuthPrompt.hidden = signedIn;
    if (!signedIn) {
      alertWhatsappPhone.value = '';
      alertEmailAddress.value = '';
    }
  }

  function setAlertPreferencesStatus(message, isError = false) {
    alertPrefsStatus.textContent = message;
    alertPrefsStatus.classList.toggle('is-error', isError);
  }

  function saveAlertPreferencesLocally(accountKey, preferences) {
    try {
      localStorage.setItem(
        getAlertPreferencesLocalKey(accountKey),
        JSON.stringify(preferences)
      );
      return true;
    } catch {
      return false;
    }
  }

  async function loadAlertPreferences() {
    const accountKey = getAlertPreferenceAccountKey();
    if (!accountKey) {
      updateAutomationAccess();
      return;
    }
    if (accountKey !== alertPreferencesAccountKey) {
      alertPreferencesAccountKey = accountKey;
      alertPreferences = normalizeLocalAlertPreferences(null);
    }

    try {
      const localValue = localStorage.getItem(getAlertPreferencesLocalKey(accountKey));
      if (localValue) alertPreferences = normalizeLocalAlertPreferences(JSON.parse(localValue));
    } catch {
      setAlertPreferencesStatus('Saved device settings could not be read.', true);
    }
    renderAlertPreferences();

    try {
      const response = await fetch(`/api/preferences?account=${encodeURIComponent(accountKey)}`);
      const result = await response.json();
      if (!response.ok || !result.ok) {
        throw new Error(result.error || `Preference sync failed (${response.status})`);
      }

      if (result.storage === 'supabase') {
        alertPrefsStorageBadge.textContent = 'SUPABASE';
        if (result.preferences) {
          alertPreferences = normalizeLocalAlertPreferences(result.preferences);
          if (!saveAlertPreferencesLocally(accountKey, alertPreferences)) {
            setAlertPreferencesStatus('Loaded from Supabase, but the device copy could not be saved.', true);
          } else {
            setAlertPreferencesStatus('Alert preferences synced with Supabase.');
          }
        } else {
          setAlertPreferencesStatus('No cloud preferences yet. Save settings to create them.');
        }
      } else {
        alertPrefsStorageBadge.textContent = 'LOCAL';
        setAlertPreferencesStatus('Saved on this device. Configure Supabase environment variables for cloud sync.');
      }
      renderAlertPreferences();
    } catch (error) {
      alertPrefsStorageBadge.textContent = 'LOCAL';
      setAlertPreferencesStatus(
        `Cloud preference sync failed; using this device's saved copy. ${error.message || ''}`.trim(),
        true
      );
    }
  }

  async function saveAlertPreferences() {
    const accountKey = getAlertPreferenceAccountKey();
    if (!accountKey) {
      setAlertPreferencesStatus('Sign in and enable secure browser storage to save alert preferences.', true);
      return;
    }

    const preferences = readAlertPreferencesFromForm();
    if (preferences.whatsappPhone) {
      const mobile = validateIndianMobile(preferences.whatsappPhone);
      if (!mobile.valid) {
        setAlertPreferencesStatus(mobile.error, true);
        alertWhatsappPhone.focus();
        return;
      }
      preferences.whatsappPhone = mobile.normalized;
    } else if (preferences.whatsappEnabled) {
      setAlertPreferencesStatus('Enter a valid +91 WhatsApp number or turn WhatsApp Alerts off.', true);
      alertWhatsappPhone.focus();
      return;
    }

    if (preferences.emailAddress) {
      const email = validateEmail(preferences.emailAddress);
      if (!email.valid) {
        setAlertPreferencesStatus(email.error, true);
        alertEmailAddress.focus();
        return;
      }
      preferences.emailAddress = email.value;
    } else if (preferences.emailEnabled) {
      setAlertPreferencesStatus('Enter a valid Gmail / Email address or turn Email Alerts off.', true);
      alertEmailAddress.focus();
      return;
    }

    alertPreferences = preferences;
    alertPreferencesAccountKey = accountKey;
    renderAlertPreferences();
    if (!saveAlertPreferencesLocally(accountKey, preferences)) {
      setAlertPreferencesStatus('Could not save on this device. Enable browser storage and try again.', true);
      return;
    }

    saveAlertPrefsBtn.disabled = true;
    try {
      const response = await fetch('/api/preferences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountKey, preferences }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        throw new Error(result.error || `Preference save failed (${response.status})`);
      }
      alertPrefsStorageBadge.textContent = result.storage === 'supabase' ? 'SUPABASE' : 'LOCAL';
      setAlertPreferencesStatus(
        result.storage === 'supabase'
          ? 'Alert preferences saved to Supabase and this device.'
          : 'Alert preferences saved on this device. Configure Supabase environment variables for cloud sync.'
      );
      showAppToast('Automation and alert settings saved.', '', 'success');
    } catch (error) {
      alertPrefsStorageBadge.textContent = 'LOCAL';
      setAlertPreferencesStatus(
        `Saved on this device, but cloud sync failed: ${error.message || 'Unknown error'}`,
        true
      );
    } finally {
      saveAlertPrefsBtn.disabled = false;
    }
  }

  if (saveAlertPrefsBtn) {
    saveAlertPrefsBtn.addEventListener('click', saveAlertPreferences);
  }

  async function triggerWhatsAppAlert(payload, statusElement = null) {
    const eventType = String(payload.eventType || '').toLowerCase();
    const accountEvent = eventType === 'login' || eventType === 'signup';
    if (
      (accountEvent && !alertPreferences.onAccount) ||
      (eventType === 'checkout' && !alertPreferences.onPurchase) ||
      (eventType === 'abandoned_cart' && !alertPreferences.onAbandonedCart)
    ) return null;

    const sendWhatsapp = alertPreferences.whatsappEnabled;
    const sendEmail = alertPreferences.emailEnabled;
    if (!sendWhatsapp && !sendEmail) return null;

    const targetPhone = alertPreferences.whatsappPhone || payload.phone || currentSession?.phone || '';
    const phoneCheck = targetPhone ? validateIndianMobile(targetPhone) : { valid: false, error: '' };
    const targetEmail =
      alertPreferences.emailAddress || payload.email || currentSession?.email || '';
    const emailCheck = targetEmail ? validateEmail(targetEmail) : { valid: false, error: '' };
    const useWhatsapp = sendWhatsapp && phoneCheck.valid;
    const useEmail = sendEmail && emailCheck.valid;
    if (!useWhatsapp && !useEmail) {
      const message = sendWhatsapp
        ? 'Alert skipped because no valid +91 WhatsApp number is saved.'
        : 'Alert skipped because no valid Gmail / Email address is saved.';
      if (statusElement) renderNotifyStatus(statusElement, message);
      showAppToast(message, '', 'warning');
      return null;
    }

    const notification = {
      ...payload,
      phone: phoneCheck.valid ? phoneCheck.normalized : '',
      email: emailCheck.valid ? emailCheck.value : '',
      channels: { whatsapp: useWhatsapp, email: useEmail },
      timestamp: payload.timestamp || new Date().toISOString(),
    };

    try {
      const response = await fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(notification),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        throw new Error(result.error || `Notification request failed (${response.status})`);
      }
      const whatsappSent = Boolean(result.whatsappCloud && result.whatsappCloud.sent);
      const emailSent = Boolean(result.gmail && result.gmail.sent);
      const whatsappLink = useWhatsapp ? result.whatsappUrl : '';
      const channelSummary = [
        sendWhatsapp && !phoneCheck.valid
          ? 'WhatsApp alert skipped: enter a valid +91 number.'
          : useWhatsapp
          ? whatsappSent ? 'WhatsApp alert sent.' : 'WhatsApp preview is ready.'
          : '',
        sendEmail && !emailCheck.valid
          ? 'Email alert skipped: enter a valid address.'
          : useEmail
          ? emailSent ? 'Email alert sent.' : 'Email delivery is not configured.'
          : '',
      ].filter(Boolean).join(' ');
      if (statusElement) renderNotifyStatus(statusElement, channelSummary, whatsappLink);
      showAppToast(channelSummary, whatsappLink, whatsappSent || emailSent ? 'success' : 'info');
      return result;
    } catch (error) {
      const message = `WhatsApp alert could not be prepared: ${error.message || 'Notification service unavailable.'}`;
      if (statusElement) renderNotifyStatus(statusElement, message);
      showAppToast(message, '', 'warning');
      return null;
    }
  }

  async function recordUserLogin(sessionObj) {
    const userId =
      sessionObj.userId || sessionObj.phone || sessionObj.email || '';
    if (!userId) return null;

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          email: sessionObj.email || '',
          phone: sessionObj.phone || '',
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        throw new Error(result.error || `Login save failed (${response.status})`);
      }
      return result;
    } catch (error) {
      showAppToast(
        `Login could not be synced: ${error.message || 'Backend unavailable.'}`,
        '',
        'warning'
      );
      return null;
    }
  }

  async function recordPurchase(orderRecord) {
    const userId =
      currentSession?.userId || currentSession?.phone || currentSession?.email || '';
    if (!userId) throw new Error('A signed-in user ID is required to save the purchase.');

    const response = await fetch('/api/purchase', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: userId,
        customer_name: orderRecord.ownerName,
        customer_phone: orderRecord.phone,
        item_name: orderRecord.hardwareAddon
          ? `${orderRecord.plan} + SYNO Counter Voice Puck Deposit`
          : orderRecord.plan,
        amount: orderRecord.totalInr,
        status: 'pending',
        utr: paymentUtrInput.value.trim(),
        email: currentSession?.email || '',
        billingCycle: orderRecord.billingCycle,
        metadata: {
          planName: orderRecord.plan,
          planKey: PLAN_KEY_BY_NAME[orderRecord.plan] || 'pro',
          billingCycle: orderRecord.billingCycle,
          hardwareAddon: Boolean(orderRecord.hardwareAddon),
          shopName: orderRecord.shopName,
        },
      }),
    });
    const result = await response.json();
    if (!response.ok || !result.ok) {
      throw new Error(result.error || `Purchase save failed (${response.status})`);
    }
    return result;
  }

  async function recordCartEvent(planName, eventType = 'cart_active') {
    const userId = getCurrentUserId();
    if (!userId) return null;
    const details = getPlanDetails(planName);
    const hardwarePrebook = eventType === 'hardware_prebook';
    try {
      const response = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({
          event_type: eventType,
          user_id: userId,
          customer_name: currentSession.name,
          customer_phone: currentSession.phone || '',
          item_name: hardwarePrebook ? 'ARVEN Hardware Prebook' : planName,
          amount: hardwarePrebook ? 499 : details.pricing.numeric,
          status: hardwarePrebook ? 'prebook' : 'active',
          metadata: {
            billingCycle: details.pricing.label,
            promptLimit: details.promptLimit,
            hardwarePrebook,
          },
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error || 'Cart save failed');
      return result;
    } catch (error) {
      showAppToast(
        `Cart saved on this device, but cloud sync failed: ${error.message || 'Unknown error'}`,
        '',
        'warning'
      );
      return null;
    }
  }

  function completeAuthSuccess(sessionObj, eventType = '') {
    const justSignedUp = eventType === 'signup';
    if (!saveSession(sessionObj)) return false;
    closeAuthModal();
    if (sessionObj.mode === 'user') {
      authGateNotice.hidden = true;
      authGateNotice.textContent = '';
    }
    if (pendingCheckoutOpen) {
      const planToOpen = pendingCheckoutPlan;
      pendingCheckoutOpen = false;
      openOnboardingModal(planToOpen);
    }
    const preferencePromptOpened = sessionObj.mode === 'user' && ['signup', 'login'].includes(eventType)
      ? maybePromptThemePreferences(sessionObj, justSignedUp)
      : false;
    if (justSignedUp && sessionObj.mode === 'user' && !preferencePromptOpened) {
      maybeShowFirstSignupFeedback(sessionObj);
    }
    if (eventType && sessionObj.mode === 'user') {
      recordUserLogin(sessionObj);
      loadUserPlan(sessionObj);
      loadAlertPreferences().then(() => {
        triggerWhatsAppAlert({
          eventType,
          name: sessionObj.name,
          ownerName: sessionObj.name,
          shopName: sessionObj.shopName,
          phone: sessionObj.phone,
          email: sessionObj.email,
        });
      });
    }
    return true;
  }

  function feedbackPromptKey(userId) {
    return `arven_feedback_prompted_${encodeURIComponent(String(userId || '').trim())}`;
  }

  function applyThemePreferences(theme, contrast, persist = true) {
    const validThemes = ['dark', 'light', 'obsidian'];
    const validContrasts = ['standard', 'high'];
    const nextTheme = validThemes.includes(theme) ? theme : 'dark';
    const nextContrast = validContrasts.includes(contrast) ? contrast : 'standard';
    document.documentElement.dataset.arvenTheme = nextTheme;
    document.documentElement.dataset.arvenContrast = nextContrast;
    if (arvenThemeSelect) arvenThemeSelect.value = nextTheme;
    if (arvenContrastSelect) arvenContrastSelect.value = nextContrast;
    if (persist) {
      try {
        localStorage.setItem('arven_theme', nextTheme);
        localStorage.setItem('arven_contrast', nextContrast);
      } catch {
        // Current page still applies the preference when storage is unavailable.
      }
    }
  }

  function openThemePreferences() {
    const theme = document.documentElement.dataset.arvenTheme || 'dark';
    const contrast = document.documentElement.dataset.arvenContrast || 'standard';
    if (arvenThemeSelect) arvenThemeSelect.value = theme;
    if (arvenContrastSelect) arvenContrastSelect.value = contrast;
    themePreferencesModal.hidden = false;
    document.body.classList.add('theme-preferences-open');
    arvenThemeSelect?.focus();
  }

  function closeThemePreferences() {
    themePreferencesModal.hidden = true;
    document.body.classList.remove('theme-preferences-open');
    if (pendingFeedbackAfterTheme) {
      const sessionObj = pendingFeedbackAfterTheme;
      pendingFeedbackAfterTheme = null;
      maybeShowFirstSignupFeedback(sessionObj);
    }
  }

  function maybePromptThemePreferences(sessionObj, justSignedUp) {
    const userId = String(sessionObj.userId || sessionObj.phone || sessionObj.email || '').trim();
    if (!userId) return false;
    const key = `arven_theme_prompted_${encodeURIComponent(userId)}`;
    if (themePromptedInMemory.has(key)) return false;
    try {
      if (localStorage.getItem(key) === '1') return false;
      localStorage.setItem(key, '1');
    } catch {
      // In-memory guard still prevents a repeat during this visit.
    }
    themePromptedInMemory.add(key);
    if (justSignedUp) pendingFeedbackAfterTheme = sessionObj;
    openThemePreferences();
    return true;
  }

  function maybeShowFirstSignupFeedback(sessionObj) {
    const userId = String(sessionObj.userId || sessionObj.phone || sessionObj.email || '').trim();
    if (!userId) return;
    const key = feedbackPromptKey(userId);
    if (feedbackPromptedInMemory.has(key)) return;
    try {
      if (localStorage.getItem(key) === '1') return;
      localStorage.setItem(key, '1');
    } catch {
      // The in-memory guard still prevents duplicate prompts during this visit.
    }
    feedbackPromptedInMemory.add(key);
    feedbackUserId = userId;
    feedbackRating = 0;
    signupFeedbackComment.value = '';
    signupFeedbackStatus.textContent = '';
    feedbackRatingButtons.forEach((button) => {
      button.setAttribute('aria-checked', 'false');
      button.textContent = '☆';
    });
    signupFeedbackModal.hidden = false;
    document.body.classList.add('feedback-modal-open');
    window.setTimeout(() => feedbackRatingButtons[0]?.focus(), 40);
  }

  function closeSignupFeedback() {
    signupFeedbackModal.hidden = true;
    document.body.classList.remove('feedback-modal-open');
    feedbackUserId = '';
  }

  feedbackRatingButtons.forEach((button) => {
    button.addEventListener('click', () => {
      feedbackRating = Number(button.dataset.feedbackRating);
      feedbackRatingButtons.forEach((item) => {
        const selected = Number(item.dataset.feedbackRating) <= feedbackRating;
        item.setAttribute('aria-checked', String(Number(item.dataset.feedbackRating) === feedbackRating));
        item.textContent = selected ? '★' : '☆';
      });
      signupFeedbackStatus.textContent = `${feedbackRating} out of 5 selected`;
    });
  });

  document.getElementById('skipSignupFeedbackBtn').addEventListener('click', closeSignupFeedback);
  document.getElementById('closeSignupFeedbackBtn').addEventListener('click', closeSignupFeedback);
  signupFeedbackModal.addEventListener('click', (event) => {
    if (event.target === signupFeedbackModal) closeSignupFeedback();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !signupFeedbackModal.hidden) closeSignupFeedback();
  });

  signupFeedbackForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!feedbackUserId) return;
    if (!feedbackRating) {
      signupFeedbackStatus.textContent = 'Choose a rating from 1 to 5, or skip.';
      return;
    }
    submitSignupFeedbackBtn.disabled = true;
    signupFeedbackStatus.textContent = 'Sending feedback…';
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({
          user_id: feedbackUserId,
          rating: feedbackRating,
          comment: signupFeedbackComment.value.trim(),
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error || 'Feedback could not be sent right now.');
      closeSignupFeedback();
      showAppToast('Thanks for sharing your feedback.', '', 'success');
    } catch (error) {
      signupFeedbackStatus.textContent = error.message || 'Feedback could not be sent right now. You can try again or skip.';
    } finally {
      submitSignupFeedbackBtn.disabled = false;
    }
  });

  document.querySelectorAll('.theme-prefs-trigger').forEach((button) => {
    button.addEventListener('click', openThemePreferences);
  });
  document.getElementById('closeThemePreferencesBtn').addEventListener('click', closeThemePreferences);
  [arvenThemeSelect, arvenContrastSelect].forEach((select) => {
    select.addEventListener('change', () => {
      applyThemePreferences(arvenThemeSelect.value, arvenContrastSelect.value);
    });
  });
  document.getElementById('saveThemePreferencesBtn').addEventListener('click', () => {
    applyThemePreferences(arvenThemeSelect.value, arvenContrastSelect.value);
    closeThemePreferences();
    showAppToast('Theme and contrast preferences saved.', '', 'success');
  });
  themePreferencesModal.addEventListener('click', (event) => {
    if (event.target === themePreferencesModal) closeThemePreferences();
  });
  window.addEventListener('storage', (event) => {
    if (event.key === 'arven_theme' || event.key === 'arven_contrast') {
      applyThemePreferences(readPreference('arven_theme', 'dark'), readPreference('arven_contrast', 'standard'), false);
    }
  });
  authTriggerBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!currentSession) {
      openAuthModal('login');
      return;
    }
    const willOpen = accountPopover.hidden;
    accountPopover.hidden = !willOpen;
    authTriggerBtn.setAttribute('aria-expanded', String(willOpen));
  });

  document.addEventListener('click', (e) => {
    if (!accountPopover.hidden && !e.target.closest('.auth-menu-wrap')) {
      accountPopover.hidden = true;
      authTriggerBtn.setAttribute('aria-expanded', 'false');
    }
  });

  switchAccountBtn.addEventListener('click', () => openAuthModal('login'));
  function logout() {
    if (!saveSession(null)) return;
    accountPopover.hidden = true;
    authTriggerBtn.setAttribute('aria-expanded', 'false');
    pendingCheckoutOpen = false;
    currentVerifiedPlan = null;
    pendingPlanOrders = [];
    pendingPlanUserId = '';
    renderActivePlan({ plan: 'free', prompt_limit: 10, prompts_used: 0, promptsRemaining: 10 }, false, []);
    closeOnboardingModal();
    openAuthModal('login', 'You are signed out. Sign in, create an account, or continue as a guest to preview the app.');
  }
  signOutBtn.addEventListener('click', logout);
  railLogoutBtn.addEventListener('click', logout);
  footerAuthLink.addEventListener('click', () => openAuthModal('login'));
  closeAuthModalBtn.addEventListener('click', () => {
    pendingCheckoutOpen = false;
    closeAuthModal();
  });
  authModal.addEventListener('click', (e) => {
    if (e.target === authModal && currentSession) {
      pendingCheckoutOpen = false;
      closeAuthModal();
    }
  });

  authTabs.forEach((tab) => {
    tab.addEventListener('click', () => setAuthTab(tab.dataset.authTab));
  });

  continueGuestBtn.addEventListener('click', () => {
    pendingCheckoutOpen = false;
    completeAuthSuccess({
      mode: 'guest',
      name: 'Guest Demo',
      shopName: '',
      phone: '',
      createdAt: new Date().toISOString(),
    });
  });

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    loginErrorMsg.hidden = true;

    const identifierRaw = loginIdentifierInput.value.trim();
    const password = loginPasswordInput.value;

    const contactCheck = validateMobileOrEmail(identifierRaw);
    if (!contactCheck.valid) {
      loginErrorMsg.textContent = contactCheck.error;
      loginErrorMsg.hidden = false;
      return;
    }
    if (!password || password.length < 6) {
      loginErrorMsg.textContent = 'Password must be at least 6 characters.';
      loginErrorMsg.hidden = false;
      return;
    }

    const accounts = loadAccounts();
    const matched = accounts.find(
      (acc) => acc.phone === contactCheck.value || acc.email === contactCheck.value
    );

    if (!matched) {
      loginErrorMsg.textContent =
        'No account found for that mobile/email on this device. Switch to Sign Up or Continue as Guest.';
      loginErrorMsg.hidden = false;
      return;
    }
    if (matched.password !== password) {
      loginErrorMsg.textContent = 'Incorrect password. Please try again.';
      loginErrorMsg.hidden = false;
      return;
    }

    completeAuthSuccess({
      mode: 'user',
      userId: matched.userId || matched.phone || matched.email,
      name: matched.name,
      shopName: matched.shopName,
      phone: matched.phone,
      email: matched.email || '',
    }, 'login');
  });

  signupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    signupErrorMsg.hidden = true;

    if (!signupConsentInput || !signupConsentInput.checked) {
      signupErrorMsg.textContent = 'Please agree to the Terms & Conditions and acknowledge the Privacy and Plans & Billing Policies before creating an account.';
      signupErrorMsg.hidden = false;
      signupConsentInput?.focus();
      return;
    }

    const nameRes = validatePersonOrShopName(signupNameInput.value, 'Owner / Full Name');
    if (!nameRes.valid) {
      signupErrorMsg.textContent = nameRes.error;
      signupErrorMsg.hidden = false;
      return;
    }

    const shopRes = validatePersonOrShopName(signupShopInput.value, 'Shop / Business Name');
    if (!shopRes.valid) {
      signupErrorMsg.textContent = shopRes.error;
      signupErrorMsg.hidden = false;
      return;
    }

    const phoneRes = validateIndianMobile(signupPhoneInput.value);
    if (!phoneRes.valid) {
      signupErrorMsg.textContent = phoneRes.error;
      signupErrorMsg.hidden = false;
      return;
    }

    const password = signupPasswordInput.value;
    if (!password || password.length < 6) {
      signupErrorMsg.textContent = 'Create a password of at least 6 characters.';
      signupErrorMsg.hidden = false;
      return;
    }

    const accounts = loadAccounts();
    const filtered = accounts.filter((a) => a.phone !== phoneRes.normalized);
    if (filtered.length !== accounts.length) {
      signupErrorMsg.textContent = 'An account already exists for this mobile number. Please log in instead.';
      signupErrorMsg.hidden = false;
      setAuthTab('signup');
      return;
    }
    const newAccount = {
      userId: window.crypto && typeof window.crypto.randomUUID === 'function'
        ? window.crypto.randomUUID()
        : `local-${phoneRes.normalized}`,
      name: nameRes.value,
      shopName: shopRes.value,
      phone: phoneRes.normalized,
      password,
      createdAt: new Date().toISOString(),
    };
    filtered.push(newAccount);
    if (!saveAccounts(filtered)) {
      signupErrorMsg.textContent = 'Could not save your account on this device. Enable browser storage and try again.';
      signupErrorMsg.hidden = false;
      return;
    }

    completeAuthSuccess({
      mode: 'user',
      userId: newAccount.userId,
      name: newAccount.name,
      shopName: newAccount.shopName,
      phone: newAccount.phone,
    }, 'signup');
  });

  // =========================================================
  // Strict Validation + Multi-Step Onboarding & Checkout
  // =========================================================
  function setOnboardingStep(stepNum) {
    stepPills.forEach((pill) => {
      const n = Number(pill.dataset.stepPill);
      pill.classList.toggle('is-active', n === stepNum);
      pill.classList.toggle('is-done', n < stepNum);
    });

    onboardingForm.hidden = stepNum !== 1;
    checkoutStepView.hidden = stepNum !== 2;
    checkoutSuccessView.hidden = stepNum !== 3;

    if (stepNum === 1) {
      checkoutStepKicker.textContent = 'STEP 1 OF 3 · BUSINESS ONBOARDING';
    } else if (stepNum === 2) {
      checkoutStepKicker.textContent = 'STEP 2 OF 3 · CHECKOUT & ORDER SUMMARY';
    } else {
      checkoutStepKicker.textContent = 'STEP 3 OF 3 · PAYMENT SUBMITTED';
    }
  }

  function updateLivePhoneBadge() {
    const raw = shopPhoneInput.value.trim();
    if (!raw) {
      phoneNormalizedBadge.hidden = true;
      shopPhoneInput.classList.remove('input-invalid');
      return;
    }
    const res = validateIndianMobile(raw);
    if (res.valid) {
      phoneNormalizedBadge.hidden = false;
      phoneNormalizedBadge.textContent = `Valid: ${res.normalized}`;
      shopPhoneInput.classList.remove('input-invalid');
    } else {
      phoneNormalizedBadge.hidden = true;
    }
  }

  shopPhoneInput.addEventListener('input', updateLivePhoneBadge);

  function updateCheckoutTotals() {
    const planName = normalizePlanName(shopPlanSelect.value);
    shopPlanSelect.value = planName;
    const cycle = checkoutBillingSelect.value || currentBilling;
    const selectedPlan = getPlanDetails(planName, cycle);
    const { planKey, pricing } = selectedPlan;
    const launchDiscountBadge = document.getElementById('checkoutLaunchDiscountBadge');
    if (launchDiscountBadge) launchDiscountBadge.hidden = cycle === 'lifetime';
    const addonCost = hardwareAddonToggle.checked ? 499 : 0;
    const total = pricing.numeric + addonCost;
    const translatedPlanName = (UI_TRANSLATIONS[uiLanguage] || UI_TRANSLATIONS.en)[`plan.${planKey}.name`] || planName;
    const translatedCheckout = (UI_TRANSLATIONS[uiLanguage] || UI_TRANSLATIONS.en)['checkout.header'];

    const title = document.getElementById('modalTitle');
    if (title) title.textContent = `${translatedPlanName} ${translatedCheckout}`;
    checkoutTotalAmount.textContent = `₹${total.toLocaleString('en-IN')}`;
    updateCurrencyPresentation();
  }

  function addPlanToCart(planName) {
    if (!hasLiveAccess()) {
      pendingCheckoutOpen = true;
      pendingCheckoutPlan = planName;
      if (!requireLiveAccess('plan checkout')) return;
    }
    openOnboardingModal(planName);
  }

  function setCartPlan(planName, hardwarePrebook = false) {
    const details = getPlanDetails(planName);
    cartPlan = planName;
    cartHardwarePrebook = hardwarePrebook;
    window.motionApp.setCart({
      planName,
      price:
        `${details.pricing.amount}${details.pricing.period === 'Lifetime' ? ' Lifetime' : details.pricing.period}`,
      promptLimit: formatPromptLimit(details.promptLimit),
      hardwarePrebook,
    });
    window.motionApp.addCartItem();
    window.motionApp.openCart();
    if (landingCartBadge) {
      const nextCount = (Number(landingCartBadge.textContent) || 0) + 1;
      landingCartBadge.textContent = String(nextCount);
      landingCartBadge.hidden = false;
    }
    try {
      localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify({ plan: planName, hardwarePrebook })
      );
    } catch {
      // Cart still remains available in memory.
    }
    recordCartEvent(
      planName,
      hardwarePrebook ? 'hardware_prebook' : 'cart_active'
    );
  }

  function closeCartDrawer() {
    window.motionApp.closeCart();
  }

  function getAbandonmentPayload() {
    const plan = verifiedOnboardingDraft?.plan || shopPlanSelect.value || 'Shop Pro';
    const planKey = PLAN_KEY_BY_NAME[plan] || 'pro';
    const cycle = checkoutBillingSelect.value || currentBilling;
    const pricing = (PRICING_TABLE[cycle] || PRICING_TABLE.monthly)[planKey];
    const phone = verifiedOnboardingDraft?.phone || shopPhoneInput.value || currentSession?.phone || '';
    const ownerName = verifiedOnboardingDraft?.ownerName || ownerNameInput.value || currentSession?.name || '';
    const shopName = verifiedOnboardingDraft?.shopName || shopNameInput.value || currentSession?.shopName || '';
    const hardwareAddon = hardwareAddonToggle.checked;
    return {
      eventType: 'abandoned_cart',
      name: ownerName,
      ownerName,
      shopName,
      phone,
      plan,
      billingCycle: pricing.label,
      totalInr: pricing.numeric + (hardwareAddon ? 499 : 0),
      hardwareAddon,
    };
  }

  function getAbandonmentCooldownKey() {
    return `arven_syno_abandonment_${encodeURIComponent(currentSession?.phone || 'unknown')}`;
  }

  function clearAbandonedCartTimer() {
    if (abandonedCartTimer) {
      window.clearTimeout(abandonedCartTimer);
      abandonedCartTimer = null;
    }
  }

  function finishAbandonedCheckout() {
    clearAbandonedCartTimer();
    if (abandonedCartAttempt) abandonedCartAttempt.completed = true;
  }

  function scheduleAbandonedCartReminder(plan) {
    finishAbandonedCheckout();
    abandonedCartAttempt = { plan, sent: false, completed: false };
    clearAbandonedCartTimer();
    abandonedCartTimer = window.setTimeout(() => {
      abandonedCartTimer = null;
      sendAbandonedCartReminder();
    }, ABANDONED_CART_DELAY_MS);
  }

  function sendAbandonedCartReminder() {
    const attempt = abandonedCartAttempt;
    if (!attempt || attempt.sent || attempt.completed || !hasLiveAccess()) return;
    if (!validateIndianMobile(currentSession.phone).valid) return;

    const cooldownKey = getAbandonmentCooldownKey();
    const now = Date.now();
    try {
      const lastSentAt = Math.max(
        Number(localStorage.getItem(cooldownKey)) || 0,
        abandonedCartCooldowns.get(cooldownKey) || 0
      );
      if (now - lastSentAt < ABANDONED_CART_COOLDOWN_MS) {
        attempt.sent = true;
        return;
      }
      localStorage.setItem(cooldownKey, String(now));
      abandonedCartCooldowns.set(cooldownKey, now);
    } catch {
      const lastSentAt = abandonedCartCooldowns.get(cooldownKey) || 0;
      if (now - lastSentAt < ABANDONED_CART_COOLDOWN_MS) {
        attempt.sent = true;
        return;
      }
      abandonedCartCooldowns.set(cooldownKey, now);
    }

    attempt.sent = true;
    const payload = getAbandonmentPayload();
    if (attempt.plan) payload.plan = attempt.plan;
    triggerWhatsAppAlert(payload, onboardingNotifyStatus);
  }

  checkoutBillingSelect.addEventListener('change', updateCheckoutTotals);
  hardwareAddonToggle.addEventListener('change', updateCheckoutTotals);
  shopPlanSelect.addEventListener('change', updateCheckoutTotals);

  function openOnboardingModal(preselectedPlan) {
    preselectedPlan = preselectedPlan ? normalizePlanName(preselectedPlan) : '';
    if (!hasLiveAccess()) {
      pendingCheckoutOpen = true;
      pendingCheckoutPlan = preselectedPlan || 'Shop Pro';
      openAuthModal(
        'login',
        'Sign in or create an account to unlock shop onboarding, checkout, and live actions.'
      );
      return;
    }

    if (preselectedPlan) {
      shopPlanSelect.value = preselectedPlan;
    }
    onboardingVoiceSelect.value = selectedVoiceKey;
    checkoutBillingSelect.value = currentBilling;
    hardwareAddonToggle.checked = cartHardwarePrebook;
    paymentUtrInput.value = '';
    paymentPhoneInput.value = currentSession?.phone || '';

    if (currentSession.mode === 'user') {
      if (!ownerNameInput.value.trim() && currentSession.name) {
        ownerNameInput.value = currentSession.name;
      }
      if (!shopNameInput.value.trim() && currentSession.shopName) {
        shopNameInput.value = currentSession.shopName;
      }
      if (!shopPhoneInput.value.trim() && currentSession.phone) {
        shopPhoneInput.value = currentSession.phone;
      }
    }

    onboardingErrorMsg.hidden = true;
    [ownerNameInput, shopNameInput, shopPhoneInput, shopLocationInput].forEach((el) =>
      el.classList.remove('input-invalid')
    );
    updateLivePhoneBadge();
    renderAuthHeader();
    setOnboardingStep(1);
    onboardingModal.hidden = false;
    onboardingNotifyStatus.hidden = true;
    checkoutNotifyStatus.hidden = true;
    scheduleAbandonedCartReminder(preselectedPlan || shopPlanSelect.value);
    updateCheckoutTotals();
    setTimeout(() => ownerNameInput.focus(), 50);
  }

  function closeOnboardingModal() {
    if (onboardingModal.hidden) {
      finishAbandonedCheckout();
      return;
    }
    if (!checkoutSuccessView.hidden) {
      finishAbandonedCheckout();
    } else {
      sendAbandonedCartReminder();
      clearAbandonedCartTimer();
    }
    onboardingModal.hidden = true;
  }

  const plansHardwareModal = document.getElementById('plansHardwareModal');
  const closePlansHardwareBtn = document.getElementById('closePlansHardwareBtn');
  [document.getElementById('openPlansHardwareBtn'), document.getElementById('openPlansHardwareShopBtn')]
    .filter(Boolean)
    .forEach((button) => button.addEventListener('click', () => { plansHardwareModal.hidden = false; }));
  closePlansHardwareBtn.addEventListener('click', () => { plansHardwareModal.hidden = true; });
  plansHardwareModal.addEventListener('click', (event) => {
    if (event.target === plansHardwareModal) plansHardwareModal.hidden = true;
  });
  plansHardwareModal.querySelectorAll('[data-modal-plan]').forEach((button) => {
    button.addEventListener('click', () => {
      const planName = normalizePlanName(button.dataset.modalPlan);
      plansHardwareModal.hidden = true;
      window.history.pushState({}, '', `/checkout?plan=${encodeURIComponent(button.dataset.modalPlan)}`);
      renderRoute('/checkout');
      openOnboardingModal(planName);
    });
  });

  whatsappOnboardingBtn.addEventListener('click', () => addPlanToCart('Shop Pro'));
  // Pricing cards are rendered and replaced by React during route and locale
  // updates. Delegate from document so every current/future plan button works.
  document.addEventListener('click', (event) => {
    const target = event.target;
    const button = target instanceof Element ? target.closest('[data-select-plan]') : null;
    if (button) addPlanToCart(button.dataset.selectPlan);
  });
  mobileCartBtn.addEventListener('click', () => {
    if (cartPlan) {
      window.motionApp.openCart();
      return;
    }
    if (document.body.dataset.route !== 'shop') {
      navigateToPath('/cart');
      return;
    }
    const pricingSection = document.getElementById('pricing');
    if (pricingSection) {
      pricingSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      navigateToPath('/cart');
    }
  });

  function setLandingMenuOpen(open) {
    if (!landingMobileMenu || !landingMenuToggle) return;
    landingMobileMenu.hidden = !open;
    landingMenuToggle.setAttribute('aria-expanded', String(open));
  }

  if (landingMenuToggle) {
    landingMenuToggle.addEventListener('click', () => {
      setLandingMenuOpen(landingMobileMenu.hidden);
    });
  }
  landingMenuLinks.forEach((link) => {
    link.addEventListener('click', () => setLandingMenuOpen(false));
  });
  if (landingAuthBtn) {
    landingAuthBtn.addEventListener('click', () => {
      setLandingMenuOpen(false);
      openAuthModal('login');
    });
  }
  if (landingCartBtn) {
    landingCartBtn.addEventListener('click', () => {
      setLandingMenuOpen(false);
      if (cartPlan && window.motionApp) {
        window.motionApp.openCart();
      } else {
        navigateToPath('/cart');
      }
    });
  }
  landingPlanBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      addPlanToCart(btn.dataset.landingSelectPlan);
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && landingMobileMenu && !landingMobileMenu.hidden) {
      setLandingMenuOpen(false);
    }
  });
  window.addEventListener('motion:cart-checkout', () => {
    const planName = cartPlan || shopPlanSelect.value;
    closeCartDrawer();
    openOnboardingModal(planName);
  });
  closeModalBtn.addEventListener('click', closeOnboardingModal);
  finishModalBtn.addEventListener('click', closeOnboardingModal);
  onboardingModal.addEventListener('click', (e) => {
    if (e.target === onboardingModal) closeOnboardingModal();
  });

  checkoutGuestQuickBtn.addEventListener('click', () => {
    requireLiveAccess('shop onboarding and checkout');
  });

  checkoutLoginQuickBtn.addEventListener('click', () => {
    pendingCheckoutOpen = true;
    pendingCheckoutPlan = shopPlanSelect.value;
    closeOnboardingModal();
    openAuthModal('login');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!themePreferencesModal.hidden) {
        closeThemePreferences();
      } else if (!authModal.hidden && currentSession) {
        pendingCheckoutOpen = false;
        closeAuthModal();
      } else if (!onboardingModal.hidden) {
        closeOnboardingModal();
      } else if (plansHardwareModal && !plansHardwareModal.hidden) {
        plansHardwareModal.hidden = true;
      }
    }
  });

  onboardingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!requireLiveAccess('shop onboarding and checkout')) return;
    onboardingErrorMsg.hidden = true;
    [ownerNameInput, shopNameInput, shopPhoneInput, shopLocationInput].forEach((el) =>
      el.classList.remove('input-invalid')
    );

    const ownerCheck = validatePersonOrShopName(ownerNameInput.value, 'Owner / Contact Name');
    if (!ownerCheck.valid) {
      ownerNameInput.classList.add('input-invalid');
      onboardingErrorMsg.textContent = ownerCheck.error;
      onboardingErrorMsg.hidden = false;
      ownerNameInput.focus();
      return;
    }

    const shopCheck = validatePersonOrShopName(shopNameInput.value, 'Shop / Business Name');
    if (!shopCheck.valid) {
      shopNameInput.classList.add('input-invalid');
      onboardingErrorMsg.textContent = shopCheck.error;
      onboardingErrorMsg.hidden = false;
      shopNameInput.focus();
      return;
    }

    const phoneCheck = validateIndianMobile(shopPhoneInput.value);
    if (!phoneCheck.valid) {
      shopPhoneInput.classList.add('input-invalid');
      onboardingErrorMsg.textContent = phoneCheck.error;
      onboardingErrorMsg.hidden = false;
      shopPhoneInput.focus();
      return;
    }

    const locCheck = validateLocation(shopLocationInput.value);
    if (!locCheck.valid) {
      shopLocationInput.classList.add('input-invalid');
      onboardingErrorMsg.textContent = locCheck.error;
      onboardingErrorMsg.hidden = false;
      shopLocationInput.focus();
      return;
    }

    // Sync chosen voice with header selector
    saveVoiceKey(onboardingVoiceSelect.value);

    verifiedOnboardingDraft = {
      ownerName: ownerCheck.value,
      shopName: shopCheck.value,
      phone: phoneCheck.normalized,
      category: shopCategorySelect.value,
      location: locCheck.value,
      plan: normalizePlanName(shopPlanSelect.value),
      voiceKey: onboardingVoiceSelect.value,
      voiceLabel: VOICE_LABELS[onboardingVoiceSelect.value] || 'SYNO Pro',
      language: onboardingLangSelect.value,
    };

    summaryOwnerShop.textContent = `${verifiedOnboardingDraft.ownerName} · ${verifiedOnboardingDraft.shopName}`;
    summaryPhone.textContent = verifiedOnboardingDraft.phone;
    summaryCatLoc.textContent = `${verifiedOnboardingDraft.category} · ${verifiedOnboardingDraft.location}`;
    summaryVoiceLang.textContent = `${verifiedOnboardingDraft.voiceLabel} · ${verifiedOnboardingDraft.language}`;
    checkoutBillingSelect.value = currentBilling;
    updateCheckoutTotals();
    setOnboardingStep(2);
  });

  backToStep1Btn.addEventListener('click', () => {
    setOnboardingStep(1);
  });

  confirmCheckoutBtn.addEventListener('click', async () => {
    if (!requireLiveAccess('checkout and live actions')) return;
    if (!verifiedOnboardingDraft) return;
    const utr = paymentUtrInput.value.trim();
    const paymentPhone = validateIndianMobile(paymentPhoneInput.value);
    if (!utr) {
      renderNotifyStatus(checkoutNotifyStatus, 'Enter your UPI Transaction ID / UTR.');
      paymentUtrInput.focus();
      return;
    }
    if (!paymentPhone.valid) {
      renderNotifyStatus(checkoutNotifyStatus, paymentPhone.error);
      paymentPhoneInput.focus();
      return;
    }
    finishAbandonedCheckout();
    const cycle = checkoutBillingSelect.value || currentBilling;
    const selectedPlan = getPlanDetails(verifiedOnboardingDraft.plan, cycle);
    const pricing = selectedPlan.pricing;
    const hasAddon = hardwareAddonToggle.checked;
    const totalAmount = pricing.numeric + (hasAddon ? 499 : 0);
    const orderId = `ARV-SYNO-${Math.floor(100000 + Math.random() * 900000)}`;

    const orderRecord = {
      orderId,
      ...verifiedOnboardingDraft,
      phone: paymentPhone.normalized,
      utr,
      billingCycle: pricing.label,
      hardwareAddon: hasAddon,
      totalInr: totalAmount,
      status: 'pending',
      sessionMode: currentSession ? currentSession.mode : 'guest',
      createdAt: new Date().toISOString(),
    };

    confirmedOrderId.textContent = orderId;
    confirmedOrderSummary.textContent = `${orderRecord.shopName} (${orderRecord.phone}) — ${orderRecord.plan} (${orderRecord.billingCycle})${
      hasAddon ? ' + SYNO Counter Voice Puck Deposit' : ''
    } · Total ₹${totalAmount.toLocaleString('en-IN')}.`;

    confirmCheckoutBtn.disabled = true;
    let purchaseSaved = false;
    try {
      const purchaseResult = await recordPurchase(orderRecord);
      purchaseSaved = true;
      const purchaseId = String(purchaseResult.purchase?.id || orderId);
      const userId = getCurrentUserId();
      const localOrder = { ...orderRecord, userId, purchaseId };
      const pendingOrder = {
        id: purchaseId,
        planName: orderRecord.plan,
        billingCycle: orderRecord.billingCycle,
        status: 'pending',
        createdAt: orderRecord.createdAt,
      };
      pendingPlanOrders = [pendingOrder, ...pendingPlanOrders.filter((order) => String(order.id || '') !== purchaseId)];
      renderActivePlan(currentVerifiedPlan, false, pendingPlanOrders);
      try {
        const existing = JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) || '[]');
        existing.unshift(localOrder);
        localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(existing.slice(0, 20)));
      } catch {
        // The Supabase request remains the source of truth.
      }
      loadUserPlan(currentSession, false);
      document.getElementById('checkoutResultBadge').textContent = 'PENDING VERIFICATION · PLAN NOT ACTIVE';
      const whatsapp = purchaseResult.whatsapp || {};
      if (purchaseResult.eventStorage?.ok === false) {
        unlockedWhatsappLink.textContent = 'Pending verification · plan not active yet';
        renderNotifyStatus(
          checkoutNotifyStatus,
          `Payment saved, but checkout event sync failed: ${purchaseResult.eventStorage.error}`
        );
      } else if (whatsapp.sent) {
        unlockedWhatsappLink.textContent = 'Pending verification · plan not active yet';
        renderNotifyStatus(checkoutNotifyStatus, 'Payment saved pending approval. WhatsApp alert sent.');
      } else {
        unlockedWhatsappLink.textContent = 'Pending verification · plan not active yet';
        renderNotifyStatus(checkoutNotifyStatus, 'Payment saved pending approval. WhatsApp alert could not be sent.');
      }
    } catch (error) {
      unlockedWhatsappLink.textContent = 'Could not save pending request';
      document.getElementById('checkoutResultBadge').textContent = 'REQUEST NOT SAVED';
      renderNotifyStatus(
        checkoutNotifyStatus,
        `Purchase could not be saved: ${error.message || 'Backend unavailable.'}`
      );
    } finally {
      confirmCheckoutBtn.disabled = false;
      if (purchaseSaved) setOnboardingStep(3);
    }
  });

  const checkoutCopyFeedback = document.getElementById('checkoutCopyFeedback');
  async function copyCheckoutText(text) {
    const dictionary = UI_TRANSLATIONS[uiLanguage] || UI_TRANSLATIONS.en;
    if (!text || !navigator.clipboard?.writeText) {
      if (checkoutCopyFeedback) checkoutCopyFeedback.textContent = 'Clipboard access is unavailable in this browser.';
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      if (checkoutCopyFeedback) checkoutCopyFeedback.textContent = dictionary['checkout.copied'] || 'Copied';
    } catch {
      if (checkoutCopyFeedback) checkoutCopyFeedback.textContent = 'Could not copy. Select the text and copy it manually.';
    }
    if (checkoutCopyFeedback) window.setTimeout(() => { checkoutCopyFeedback.textContent = ''; }, 2200);
  }
  document.getElementById('copyCheckoutOrderIdBtn')?.addEventListener('click', () => {
    copyCheckoutText(confirmedOrderId.textContent.trim());
  });
  document.getElementById('copyCheckoutUtrBtn')?.addEventListener('click', () => {
    copyCheckoutText(paymentUtrInput.value.trim());
  });
  document.getElementById('copyCheckoutWhatsAppSummaryBtn')?.addEventListener('click', () => {
    const details = verifiedOnboardingDraft || {};
    const total = checkoutTotalAmount.textContent.trim();
    const summary = [
      'A.R.V.E.N. order summary',
      `Order ID: ${confirmedOrderId.textContent.trim()}`,
      `Shop: ${details.shopName || 'Shop'}`,
      `Plan: ${details.plan || 'Selected plan'} (${checkoutBillingSelect.value || currentBilling})`,
      `Total: ${total}`,
      'Payment status: Pending UTR verification. Plan is not active until admin approval.',
    ].join('\n');
    copyCheckoutText(summary);
  });

  // =========================================================
  // Upcoming Hardware Waitlist
  // =========================================================
  function loadWaitlist() {
    try {
      const parsed = JSON.parse(localStorage.getItem(WAITLIST_STORAGE_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function refreshWaitlistBadge() {
    waitlistCountBadge.textContent = String(loadWaitlist().length);
  }

  hwWaitlistTriggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      const prod = btn.dataset.hwProduct;
      if (prod) hwProductSelect.value = prod;
      waitlistPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => hwNameInput.focus(), 320);
    });
  });

  hardwareWaitlistForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!requireLiveAccess('hardware waitlist notifications')) return;
    hwFormError.hidden = true;
    hwFormSuccess.hidden = true;
    hwNameInput.classList.remove('input-invalid');
    hwContactInput.classList.remove('input-invalid');

    const nameRes = validatePersonOrShopName(hwNameInput.value, 'Your Name');
    if (!nameRes.valid) {
      hwNameInput.classList.add('input-invalid');
      hwFormError.textContent = nameRes.error;
      hwFormError.hidden = false;
      hwNameInput.focus();
      return;
    }

    const contactRes = validateMobileOrEmail(hwContactInput.value);
    if (!contactRes.valid) {
      hwContactInput.classList.add('input-invalid');
      hwFormError.textContent = contactRes.error;
      hwFormError.hidden = false;
      hwContactInput.focus();
      return;
    }

    const entries = loadWaitlist();
    entries.unshift({
      product: hwProductSelect.value,
      name: nameRes.value,
      contact: contactRes.value,
      kind: contactRes.kind,
      createdAt: new Date().toISOString(),
    });
    try {
      localStorage.setItem(WAITLIST_STORAGE_KEY, JSON.stringify(entries.slice(0, 50)));
    } catch {
      // ignore
    }

    refreshWaitlistBadge();
    hwFormSuccess.hidden = false;
    hwFormSuccess.textContent = `Waitlist confirmed for ${hwProductSelect.value} — we will notify ${nameRes.value} at ${contactRes.value}.`;
    hwNameInput.value = '';
    hwContactInput.value = '';
  });

  // =========================================================
  // Staggered Scroll Reveals (GPU-safe & reduced-motion aware)
  // =========================================================
  function initScrollReveals() {
    const items = Array.from(document.querySelectorAll('.reveal-item'));
    if (!items.length) return;
    if (
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    items.forEach((el) => observer.observe(el));
  }

  // Initial Setup
  applyThemePreferences(
    document.documentElement.dataset.arvenTheme,
    document.documentElement.dataset.arvenContrast
  );
  saveVoiceKey(selectedVoiceKey);
  renderAuthHeader();
  if (currentSession?.mode === 'user') maybePromptThemePreferences(currentSession, false);
  translatePage();
  renderAlertPreferences();
  if (currentSession?.mode === 'user') loadAlertPreferences();
  if (currentSession?.mode === 'user') loadUserPlan();
  refreshWaitlistBadge();
  renderResponseView(INITIAL_PREVIEW);
  applyBillingCycle('monthly');
  updateCurrencyPresentation();
  refreshExchangeRates();
  updateMicVisuals();
  initScrollReveals();
  const landingNav = document.querySelector('.landing-navbar');
  if (landingNav) {
    const updateLandingNavScrollState = () => landingNav.classList.toggle('is-scrolled', window.scrollY > 18);
    updateLandingNavScrollState();
    window.addEventListener('scroll', updateLandingNavScrollState, { passive: true });
  }
  if (document.body.dataset.route === 'home') {
    bootSplash.hidden = true;
    document.body.classList.remove('is-booting');
  } else {
    window.setTimeout(() => {
      bootSplash.hidden = true;
      document.body.classList.remove('is-booting');
      if (window.location.pathname === '/checkout') {
        openOnboardingModal(new URLSearchParams(window.location.search).get('plan') || 'pro');
        return;
      }
      if (!currentSession) {
        openAuthModal(
          'login',
          'Sign in or create an account to unlock live testing. Continue as a guest to explore the app in demo preview.'
        );
      }
    }, BOOT_SPLASH_DURATION_MS);
  }
  const requestedAuthTab = new URLSearchParams(window.location.search).get('auth');
  if (['login', 'signup'].includes(requestedAuthTab) && !currentSession) {
    window.setTimeout(() => openAuthModal(requestedAuthTab), 80);
  }
  }
})();
