"use client";

import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

export type Locale = "en" | "hi" | "ta" | "te" | "bn";

// ─── Translation Dictionary ─────────────────────────────

const translations = {
  en: {
    // Hero
    "hero.badge": "AI-powered search for your perfect stay",
    "hero.title.line1": "Discover India's",
    "hero.title.line2": "most unique stays",
    "hero.subtitle": "From Himalayan cottages to Goan beach houses, Kerala houseboats to Rajasthani havelis — find stays that feel like home.",
    "hero.search.where": "Where",
    "hero.search.where.placeholder": "Search destinations...",
    "hero.search.when": "When",
    "hero.search.when.placeholder": "Add dates",
    "hero.search.who": "Who",
    "hero.search.who.placeholder": "Add guests",
    "hero.search.button": "Search",
    "hero.search.ai_hint": 'Try: "Beachfront villa in Goa under ₹5,000"',

    // Categories
    "categories.title": "Explore by category",
    "categories.subtitle": "Find the vibe that suits your mood",
    "cat.beaches": "Beaches",
    "cat.mountains": "Mountains",
    "cat.heritage": "Heritage",
    "cat.jungle": "Jungle",
    "cat.desert": "Desert",
    "cat.village": "Village Stays",
    "cat.city": "City",
    "cat.pilgrimage": "Pilgrimage",

    // Featured
    "featured.title": "Trending stays",
    "featured.subtitle": "Top-rated properties loved by travelers",
    "featured.grid": "Grid",
    "featured.map": "Map",
    "featured.viewAll": "View all stays",
    "featured.superhost": "Superhost",
    "featured.instant": "Instant",
    "featured.verified": "Verified",
    "featured.night": "night",

    // Trust
    "trust.title": "India trusts StayDesi",
    "trust.subtitle": "Real numbers, real impact",
    "trust.homes": "Verified Homes",
    "trust.guests": "Happy Guests",
    "trust.cities": "Cities Covered",
    "trust.hosts": "Trusted Hosts",

    // Experiences
    "exp.title": "Curated experiences",
    "exp.subtitle": "Go beyond accommodation — live like a local",

    // Why StayDesi
    "why.title": "Why travelers love StayDesi",
    "why.subtitle": "Built for India, by India",
    "why.verified.title": "Verified Properties",
    "why.verified.desc": "Every listing is personally verified. Real photos, real reviews, real experiences.",
    "why.ai.title": "AI-Powered Search",
    "why.ai.desc": 'Just describe your dream stay — "cozy cottage near a river" — and our AI finds it.',
    "why.price.title": "Best Price in INR",
    "why.price.desc": "No hidden fees. Pay in rupees via UPI, cards, or net banking. GST-inclusive pricing.",
    "why.support.title": "24/7 Support",
    "why.support.desc": "Our India-based support team is always available in Hindi and English.",

    // CTA
    "cta.title.line1": "Turn your space into",
    "cta.title.line2": "extra income",
    "cta.subtitle": "Join 50,000+ hosts across India earning an average of ₹35,000/month by sharing their space on StayDesi.",
    "cta.button": "Start Hosting",

    // Common
    "common.language": "English",
  },
  hi: {
    // Hero
    "hero.badge": "AI-संचालित खोज — आपके सपनों का ठहराव",
    "hero.title.line1": "भारत के",
    "hero.title.line2": "अनूठे ठिकाने खोजें",
    "hero.subtitle": "हिमालय के कॉटेज से गोवा के बीच हाउस तक, केरल की हाउसबोट से राजस्थान की हवेलियों तक — वो ठहराव जो घर जैसा लगे।",
    "hero.search.where": "कहाँ",
    "hero.search.where.placeholder": "गंतव्य खोजें...",
    "hero.search.when": "कब",
    "hero.search.when.placeholder": "तारीख जोड़ें",
    "hero.search.who": "कौन",
    "hero.search.who.placeholder": "मेहमान जोड़ें",
    "hero.search.button": "खोजें",
    "hero.search.ai_hint": 'आज़माएँ: "गोवा में ₹5,000 से कम का बीचफ्रंट विला"',

    // Categories
    "categories.title": "श्रेणी के अनुसार खोजें",
    "categories.subtitle": "अपने मूड के अनुसार ठिकाना चुनें",
    "cat.beaches": "समुद्र तट",
    "cat.mountains": "पहाड़",
    "cat.heritage": "धरोहर",
    "cat.jungle": "जंगल",
    "cat.desert": "रेगिस्तान",
    "cat.village": "गाँव",
    "cat.city": "शहर",
    "cat.pilgrimage": "तीर्थ",

    // Featured
    "featured.title": "लोकप्रिय ठहराव",
    "featured.subtitle": "यात्रियों द्वारा सबसे पसंद किए गए",
    "featured.grid": "ग्रिड",
    "featured.map": "नक्शा",
    "featured.viewAll": "सभी ठहराव देखें",
    "featured.superhost": "सुपरहोस्ट",
    "featured.instant": "तुरंत",
    "featured.verified": "सत्यापित",
    "featured.night": "रात",

    // Trust
    "trust.title": "भारत का भरोसा — StayDesi",
    "trust.subtitle": "असली आँकड़े, असली प्रभाव",
    "trust.homes": "सत्यापित घर",
    "trust.guests": "खुश मेहमान",
    "trust.cities": "शहर",
    "trust.hosts": "भरोसेमंद होस्ट",

    // Experiences
    "exp.title": "चुनिंदा अनुभव",
    "exp.subtitle": "सिर्फ ठहराव नहीं — स्थानीय जीवन जिएँ",

    // Why StayDesi
    "why.title": "यात्री StayDesi क्यों पसंद करते हैं",
    "why.subtitle": "भारत के लिए, भारत द्वारा",
    "why.verified.title": "सत्यापित संपत्तियाँ",
    "why.verified.desc": "हर लिस्टिंग व्यक्तिगत रूप से सत्यापित है। असली फ़ोटो, असली समीक्षाएँ।",
    "why.ai.title": "AI-संचालित खोज",
    "why.ai.desc": 'अपने सपनों का ठहराव बताएँ — "नदी के पास आरामदायक कॉटेज" — हमारा AI खोज लेगा।',
    "why.price.title": "सबसे अच्छी कीमत",
    "why.price.desc": "कोई छुपी फीस नहीं। UPI, कार्ड या नेट बैंकिंग से भुगतान करें। GST सहित।",
    "why.support.title": "24/7 सहायता",
    "why.support.desc": "हमारी भारत-आधारित टीम हमेशा हिंदी और अंग्रेज़ी में उपलब्ध है।",

    // CTA
    "cta.title.line1": "अपनी जगह को बनाएँ",
    "cta.title.line2": "कमाई का ज़रिया",
    "cta.subtitle": "भारत भर में 50,000+ होस्ट StayDesi पर अपनी जगह साझा करके औसतन ₹35,000/माह कमा रहे हैं।",
    "cta.button": "होस्ट बनें",

    // Common
    "common.language": "हिन्दी",
  },
  ta: {
    // Hero
    "hero.badge": "AI-இயங்கும் தேடல் — உங்கள் சிறந்த தங்குமிடம்",
    "hero.title.line1": "இந்தியாவின்",
    "hero.title.line2": "தனித்துவமான தங்குமிடங்கள்",
    "hero.subtitle": "இமயமலை குடிசைகள் முதல் கோவா கடற்கரை இல்லங்கள் வரை, கேரள படகு வீடுகள் முதல் ராஜஸ்தான் ஹவேலிகள் வரை.",
    "hero.search.where": "எங்கே",
    "hero.search.where.placeholder": "இடங்களைத் தேடுங்கள்...",
    "hero.search.when": "எப்போது",
    "hero.search.when.placeholder": "தேதிகளைச் சேர்க்கவும்",
    "hero.search.who": "யார்",
    "hero.search.who.placeholder": "விருந்தினர்களைச் சேர்",
    "hero.search.button": "தேடு",
    "hero.search.ai_hint": 'முயற்சிக்கவும்: "கோவாவில் ₹5,000-க்குள் கடற்கரை வில்லா"',
    "categories.title": "வகை வாரியாகத் தேடுங்கள்",
    "categories.subtitle": "உங்கள் மனநிலைக்கு ஏற்ற இடம்",
    "cat.beaches": "கடற்கரைகள்",
    "cat.mountains": "மலைகள்",
    "cat.heritage": "பாரம்பரியம்",
    "cat.jungle": "காடு",
    "cat.desert": "பாலைவனம்",
    "cat.village": "கிராமம்",
    "cat.city": "நகரம்",
    "cat.pilgrimage": "யாத்திரை",
    "featured.title": "பிரபலமான தங்குமிடங்கள்",
    "featured.subtitle": "பயணிகளால் விரும்பப்படுபவை",
    "featured.grid": "கட்டம்",
    "featured.map": "வரைபடம்",
    "featured.viewAll": "அனைத்தையும் காண்க",
    "featured.superhost": "சூப்பர்ஹோஸ்ட்",
    "featured.instant": "உடனடி",
    "featured.verified": "சரிபார்க்கப்பட்டது",
    "featured.night": "இரவு",
    "trust.title": "இந்தியா StayDesi-ஐ நம்புகிறது",
    "trust.subtitle": "உண்மையான எண்கள், உண்மையான தாக்கம்",
    "trust.homes": "சரிபார்க்கப்பட்ட வீடுகள்",
    "trust.guests": "மகிழ்ச்சியான விருந்தினர்",
    "trust.cities": "நகரங்கள்",
    "trust.hosts": "நம்பகமான ஹோஸ்ட்கள்",
    "exp.title": "தேர்ந்தெடுக்கப்பட்ட அனுபவங்கள்",
    "exp.subtitle": "தங்குமிடம் மட்டுமல்ல — உள்ளூர் வாழ்க்கை",
    "why.title": "பயணிகள் StayDesi-ஐ ஏன் விரும்புகிறார்கள்",
    "why.subtitle": "இந்தியாவுக்காக, இந்தியாவால்",
    "why.verified.title": "சரிபார்க்கப்பட்ட சொத்துகள்",
    "why.verified.desc": "ஒவ்வொரு பட்டியலும் தனிப்பட்ட முறையில் சரிபார்க்கப்படுகிறது.",
    "why.ai.title": "AI-இயங்கும் தேடல்",
    "why.ai.desc": "உங்கள் கனவு தங்குமிடத்தை விவரிக்கவும் — எங்கள் AI கண்டுபிடிக்கும்.",
    "why.price.title": "சிறந்த விலை",
    "why.price.desc": "மறைமுக கட்டணம் இல்லை. UPI, கார்டு மூலம் பணம் செலுத்தவும்.",
    "why.support.title": "24/7 உதவி",
    "why.support.desc": "எங்கள் இந்திய குழு எப்போதும் கிடைக்கும்.",
    "cta.title.line1": "உங்கள் இடத்தை",
    "cta.title.line2": "வருமானமாக மாற்றுங்கள்",
    "cta.subtitle": "50,000+ ஹோஸ்ட்கள் சராசரியாக ₹35,000/மாதம் சம்பாதிக்கிறார்கள்.",
    "cta.button": "ஹோஸ்ட் ஆகுங்கள்",
    "common.language": "தமிழ்",
  },
  te: {
    "hero.badge": "AI-ఆధారిత శోధన — మీ సరైన బస",
    "hero.title.line1": "భారతదేశంలోని",
    "hero.title.line2": "ప్రత్యేక బసలు కనుగొనండి",
    "hero.subtitle": "హిమాలయ కాటేజ్‌ల నుండి గోవా బీచ్ హౌస్‌ల వరకు, కేరళ హౌస్‌బోట్ల నుండి రాజస్థాన్ హవేలీల వరకు.",
    "hero.search.where": "ఎక్కడ",
    "hero.search.where.placeholder": "గమ్యస్థానాలు శోధించండి...",
    "hero.search.when": "ఎప్పుడు",
    "hero.search.when.placeholder": "తేదీలు జోడించండి",
    "hero.search.who": "ఎవరు",
    "hero.search.who.placeholder": "అతిథులు జోడించండి",
    "hero.search.button": "శోధించు",
    "hero.search.ai_hint": 'ప్రయత్నించండి: "గోవాలో ₹5,000 లోపు బీచ్ విల్లా"',
    "categories.title": "వర్గం ప్రకారం అన్వేషించండి",
    "categories.subtitle": "మీ మూడ్‌కి సరిపోయే చోటు",
    "cat.beaches": "బీచ్‌లు",
    "cat.mountains": "పర్వతాలు",
    "cat.heritage": "వారసత్వం",
    "cat.jungle": "అడవి",
    "cat.desert": "ఎడారి",
    "cat.village": "గ్రామం",
    "cat.city": "నగరం",
    "cat.pilgrimage": "తీర్థయాత్ర",
    "featured.title": "ట్రెండింగ్ బసలు",
    "featured.subtitle": "ప్రయాణికులు ఇష్టపడేవి",
    "featured.grid": "గ్రిడ్",
    "featured.map": "మ్యాప్",
    "featured.viewAll": "అన్నీ చూడండి",
    "featured.superhost": "సూపర్‌హోస్ట్",
    "featured.instant": "తక్షణ",
    "featured.verified": "ధృవీకరించబడింది",
    "featured.night": "రాత్రి",
    "trust.title": "భారతదేశం StayDesi ని నమ్ముతుంది",
    "trust.subtitle": "నిజమైన సంఖ్యలు, నిజమైన ప్రభావం",
    "trust.homes": "ధృవీకరించబడిన ఇళ్ళు",
    "trust.guests": "సంతోషకరమైన అతిథులు",
    "trust.cities": "నగరాలు",
    "trust.hosts": "విశ్వసనీయ హోస్ట్‌లు",
    "exp.title": "ఎంపిక చేసిన అనుభవాలు",
    "exp.subtitle": "బస మాత్రమే కాదు — స్థానిక జీవనం",
    "why.title": "ప్రయాణికులు StayDesiని ఎందుకు ఇష్టపడతారు",
    "why.subtitle": "భారతదేశం కోసం, భారతదేశం ద్వారా",
    "why.verified.title": "ధృవీకరించబడిన ఆస్తులు",
    "why.verified.desc": "ప్రతి జాబితా వ్యక్తిగతంగా ధృవీకరించబడింది.",
    "why.ai.title": "AI-ఆధారిత శోధన",
    "why.ai.desc": "మీ కలల బసను వివరించండి — మా AI కనుగొంటుంది.",
    "why.price.title": "ఉత్తమ ధర",
    "why.price.desc": "దాచిన రుసుములు లేవు. UPI, కార్డ్ ద్వారా చెల్లించండి.",
    "why.support.title": "24/7 సహాయం",
    "why.support.desc": "మా భారత బృందం ఎల్లప్పుడూ అందుబాటులో ఉంటుంది.",
    "cta.title.line1": "మీ స్థలాన్ని",
    "cta.title.line2": "ఆదాయంగా మార్చండి",
    "cta.subtitle": "50,000+ హోస్ట్‌లు సగటున ₹35,000/నెల సంపాదిస్తున్నారు.",
    "cta.button": "హోస్ట్ అవ్వండి",
    "common.language": "తెలుగు",
  },
  bn: {
    "hero.badge": "AI-চালিত সন্ধান — আপনার নিখুঁত থাকার জায়গা",
    "hero.title.line1": "ভারতের",
    "hero.title.line2": "অনন্য থাকার জায়গা খুঁজুন",
    "hero.subtitle": "হিমালয়ের কটেজ থেকে গোয়ার বিচ হাউস পর্যন্ত, কেরালার হাউসবোট থেকে রাজস্থানের হাভেলি পর্যন্ত.",
    "hero.search.where": "কোথায়",
    "hero.search.where.placeholder": "গন্তব্য খুঁজুন...",
    "hero.search.when": "কখন",
    "hero.search.when.placeholder": "তারিখ যোগ করুন",
    "hero.search.who": "কে",
    "hero.search.who.placeholder": "অতিথি যোগ করুন",
    "hero.search.button": "খুঁজুন",
    "hero.search.ai_hint": 'চেষ্টা করুন: "গোয়ায় ₹5,000-এর মধ্যে বিচফ্রন্ট ভিলা"',
    "categories.title": "বিভাগ অনুসারে অনুসন্ধান করুন",
    "categories.subtitle": "আপনার মেজাজের সাথে মানানসই জায়গা",
    "cat.beaches": "সমুদ্র সৈকত",
    "cat.mountains": "পর্বত",
    "cat.heritage": "ঐতিহ্য",
    "cat.jungle": "জঙ্গল",
    "cat.desert": "মরুভূমি",
    "cat.village": "গ্রাম",
    "cat.city": "শহর",
    "cat.pilgrimage": "তীর্থযাত্রা",
    "featured.title": "জনপ্রিয় থাকার জায়গা",
    "featured.subtitle": "ভ্রমণকারীদের পছন্দের",
    "featured.grid": "গ্রিড",
    "featured.map": "মানচিত্র",
    "featured.viewAll": "সব দেখুন",
    "featured.superhost": "সুপারহোস্ট",
    "featured.instant": "তাৎক্ষণিক",
    "featured.verified": "যাচাইকৃত",
    "featured.night": "রাত",
    "trust.title": "ভারত StayDesi-কে বিশ্বাস করে",
    "trust.subtitle": "সত্যিকারের সংখ্যা, সত্যিকারের প্রভাব",
    "trust.homes": "যাচাইকৃত বাড়ি",
    "trust.guests": "সুখী অতিথি",
    "trust.cities": "শহর",
    "trust.hosts": "বিশ্বস্ত হোস্ট",
    "exp.title": "নির্বাচিত অভিজ্ঞতা",
    "exp.subtitle": "শুধু থাকা নয় — স্থানীয় জীবন",
    "why.title": "ভ্রমণকারীরা StayDesi কেন পছন্দ করেন",
    "why.subtitle": "ভারতের জন্য, ভারতের দ্বারা",
    "why.verified.title": "যাচাইকৃত সম্পত্তি",
    "why.verified.desc": "প্রতিটি তালিকা ব্যক্তিগতভাবে যাচাই করা হয়েছে.",
    "why.ai.title": "AI-চালিত সন্ধান",
    "why.ai.desc": "আপনার স্বপ্নের থাকার জায়গা বর্ণনা করুন — আমাদের AI খুঁজে বের করবে.",
    "why.price.title": "সেরা দাম",
    "why.price.desc": "লুকানো ফি নেই. UPI, কার্ড দিয়ে পেমেন্ট করুন.",
    "why.support.title": "24/7 সাহায্য",
    "why.support.desc": "আমাদের ভারতীয় দল সবসময় উপলব্ধ.",
    "cta.title.line1": "আপনার জায়গাকে",
    "cta.title.line2": "আয়ে পরিণত করুন",
    "cta.subtitle": "50,000+ হোস্ট গড়ে ₹35,000/মাস আয় করছেন.",
    "cta.button": "হোস্ট হন",
    "common.language": "বাংলা",
  },
} as const;

type TranslationKey = keyof typeof translations.en;

// ─── Context ────────────────────────────────────────────

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>("en");

  const t = useCallback(
    (key: TranslationKey): string => {
      return translations[locale][key] ?? key;
    },
    [locale]
  );

  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) throw new Error("useI18n must be used within I18nProvider");
  return context;
}

export function useTranslation() {
  return useI18n().t;
}
