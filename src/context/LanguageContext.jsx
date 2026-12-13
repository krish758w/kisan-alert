import React, { createContext, useCallback, useContext, useState } from 'react'

const STORAGE_KEY = 'kisan_alert_lang'

const TRANSLATIONS = {
  en: {
    // Navigation
    'nav.dashboard': 'Dashboard',
    'nav.crop': 'Crop AI',
    'nav.weather': 'Weather',
    'nav.disease': 'Disease Scan',
    'nav.call': 'AI Voice Calls',
    'nav.alerts': 'SMS Alerts',
    'nav.insights': 'Insights',

    // Topbar & Sidebar
    'topbar.searchPlaceholder': 'Search crops, disease scan, weather, calls... (Press Enter)',
    'topbar.notifications': 'Notifications',
    'topbar.viewAllAlerts': 'View all alerts →',
    'topbar.myProfile': 'My Profile',
    'topbar.myCrops': 'My Crops',
    'topbar.settings': 'Settings',
    'topbar.logout': 'Logout',
    'topbar.role': 'Farmer · Pro',
    'sidebar.farmSuffix': "'s Farm",
    'sidebar.setFarmLocation': 'Set farm location',
    'sidebar.upgradeTitle': 'Upgrade to Pro',
    'sidebar.upgradeDesc': 'Unlock unlimited AI calls and premium insights.',
    'sidebar.upgradeBtn': 'Upgrade',

    // Dashboard
    'dash.hello': 'Hello,',
    'dash.subtitle': "Here's what's happening on your farm today.",
    'dash.weatherLabel': 'Weather',
    'dash.humidity': 'Humidity',
    'dash.wind': 'Wind',
    'dash.rain': 'Rain',
    'dash.refresh': 'Refresh',
    'dash.fullForecast': 'Full forecast →',
    'dash.change': 'Change',
    'dash.hide': 'Hide',

    // Weather Page
    'weather.badge': 'Hyperlocal Intelligence',
    'weather.title1': 'Weather',
    'weather.title2': 'Intelligence',
    'weather.subtitle': 'Real-time forecasts and farm-level advice, updated from Open-Meteo.',
    'weather.lastUpdated': 'Last updated',
    'weather.useMyLocation': 'Use My Location',
    'weather.changeCity': 'Change City',
    'weather.closeSearch': 'Close Search',
    'weather.today': 'Today',
    'weather.tomorrow': 'Tomorrow',
    'weather.hourByHour': 'Hour by Hour',
    'weather.sevenDayForecast': '7 Day Forecast',
    'weather.detailedForecast': 'Detailed Forecast',
    'weather.next7Days': 'Next 7 Days',
    'weather.alerts': 'Weather Alerts',
    'weather.activeWarnings': 'Active Warnings',
    'weather.farmPlan': "This Week's Farm Plan",

    // Crop AI
    'crop.badge': 'AI Powered · Weather + Gemini',
    'crop.title1': 'Smart',
    'crop.title2': 'Crop Recommendation',
    'crop.subtitle': 'Tell us about your farm. Our AI analyzes local weather, soil, water and market data to recommend the most profitable crop for your next season.',
    'crop.farmerDetails': 'Farmer Details',
    'crop.fillProfile': 'Fill in your farm profile',
    'crop.state': 'State',
    'crop.district': 'District',
    'crop.village': 'Village / Tehsil',
    'crop.landArea': 'Land Area (acres)',
    'crop.season': 'Season',
    'crop.currentCrop': 'Current Crop',
    'crop.water': 'Water Availability',
    'crop.soil': 'Soil Type',
    'crop.generate': 'Generate Recommendation',
    'crop.analyzing': 'Analyzing...',

    // Profile
    'profile.badge': 'Farmer Account',
    'profile.title1': 'My',
    'profile.title2': 'Profile',
    'profile.subtitle': 'View or edit your personal details and saved farm profile.',
    'profile.edit': 'Edit',
    'profile.fullName': 'Full Name',
    'profile.phone': 'Phone Number',
    'profile.email': 'Email Address',
    'profile.saveChanges': 'Save Changes',
    'profile.saving': 'Saving...',
    'profile.cancel': 'Cancel',
    'profile.farmTitle': 'Saved Crop & Location',
    'profile.editFarm': 'Edit Farm Details →',
    'profile.viewWeather': 'View Weather',

    // Disease Scan
    'disease.clear': 'Clear',
    'disease.selectCrop': 'Select Crop Type',
    'disease.uploadTitle': 'Take a clear leaf photo or browse',
    'disease.uploadHint': 'Upload a clear photo of the affected leaf so AI can identify the disease accurately.',
  },
  hi: {
    // Navigation
    'nav.dashboard': 'डैशबोर्ड',
    'nav.crop': 'फसल AI',
    'nav.weather': 'मौसम',
    'nav.disease': 'रोग स्कैन',
    'nav.call': 'AI वॉइस कॉल',
    'nav.alerts': 'SMS अलर्ट',
    'nav.insights': 'जानकारी',

    // Topbar & Sidebar
    'topbar.searchPlaceholder': 'फसल, रोग स्कैन, मौसम, कॉल खोजें... (Enter दबाएं)',
    'topbar.notifications': 'सूचनाएं',
    'topbar.viewAllAlerts': 'सभी अलर्ट देखें →',
    'topbar.myProfile': 'मेरी प्रोफ़ाइल',
    'topbar.myCrops': 'मेरी फसलें',
    'topbar.settings': 'सेटिंग्स',
    'topbar.logout': 'लॉगआउट',
    'topbar.role': 'किसान · प्रो',
    'sidebar.farmSuffix': ' का खेत',
    'sidebar.setFarmLocation': 'खेत का स्थान चुनें',
    'sidebar.upgradeTitle': 'प्रो प्लान लें',
    'sidebar.upgradeDesc': 'अनलिमिटेड AI कॉल और प्रीमियम सुझाव पाएं।',
    'sidebar.upgradeBtn': 'अपग्रेड करें',

    // Dashboard
    'dash.hello': 'नमस्ते,',
    'dash.subtitle': 'आज आपके खेत का ताज़ा हाल यहाँ देखें।',
    'dash.weatherLabel': 'मौसम',
    'dash.humidity': 'नमी',
    'dash.wind': 'हवा',
    'dash.rain': 'बारिश',
    'dash.refresh': 'रीफ्रेश',
    'dash.fullForecast': 'पूरा पूर्वानुमान →',
    'dash.change': 'बदलें',
    'dash.hide': 'छिपाएं',

    // Weather Page
    'weather.badge': 'स्थानीय मौसम जानकारी',
    'weather.title1': 'मौसम',
    'weather.title2': 'जानकारी',
    'weather.subtitle': 'Open-Meteo से लाइव मौसम पूर्वानुमान और खेती की सलाह।',
    'weather.lastUpdated': 'अंतिम अपडेट',
    'weather.useMyLocation': 'मेरा स्थान चुनें',
    'weather.changeCity': 'शहर बदलें',
    'weather.closeSearch': 'खोज बंद करें',
    'weather.today': 'आज',
    'weather.tomorrow': 'कल',
    'weather.hourByHour': 'घंटे के हिसाब से',
    'weather.sevenDayForecast': '7 दिन का पूर्वानुमान',
    'weather.detailedForecast': 'विस्तृत पूर्वानुमान',
    'weather.next7Days': 'अगले 7 दिन',
    'weather.alerts': 'मौसम चेतावनी',
    'weather.activeWarnings': 'सक्रिय अलर्ट',
    'weather.farmPlan': 'इस सप्ताह की कृषि सलाह',

    // Crop AI
    'crop.badge': 'AI संचालित · मौसम + Gemini',
    'crop.title1': 'स्मार्ट',
    'crop.title2': 'फसल सुझाव',
    'crop.subtitle': 'अपने खेत की जानकारी दें। हमारा AI स्थानीय मौसम, मिट्टी, पानी और बाजार के अनुसार सबसे लाभदायक फसल का सुझाव देता है।',
    'crop.farmerDetails': 'किसान विवरण',
    'crop.fillProfile': 'अपने खेत की जानकारी भरें',
    'crop.state': 'राज्य',
    'crop.district': 'जिला',
    'crop.village': 'गाँव / तहसील',
    'crop.landArea': 'भूमि क्षेत्र (एकड़)',
    'crop.season': 'मौसम',
    'crop.currentCrop': 'वर्तमान फसल',
    'crop.water': 'पानी की उपलब्धता',
    'crop.soil': 'मिट्टी का प्रकार',
    'crop.generate': 'सुझाव प्राप्त करें',
    'crop.analyzing': 'विश्लेषण हो रहा है...',

    // Profile
    'profile.badge': 'किसान खाता',
    'profile.title1': 'मेरी',
    'profile.title2': 'प्रोफ़ाइल',
    'profile.subtitle': 'अपनी व्यक्तिगत जानकारी और सहेजा गया खेत विवरण देखें या संपादित करें।',
    'profile.edit': 'संपादित करें',
    'profile.fullName': 'पूरा नाम',
    'profile.phone': 'फ़ोन नंबर',
    'profile.email': 'ईमेल पता',
    'profile.saveChanges': 'परिवर्तन सहेजें',
    'profile.saving': 'सहेजा जा रहा है...',
    'profile.cancel': 'रद्द करें',
    'profile.farmTitle': 'सहेजी गई फसल और स्थान',
    'profile.editFarm': 'खेत विवरण बदलें →',
    'profile.viewWeather': 'मौसम देखें',

    // Disease Scan
    'disease.clear': 'हटाएं',
    'disease.selectCrop': 'फसल चुनें',
    'disease.uploadTitle': 'पत्ती की साफ फोटो लें या चुनें',
    'disease.uploadHint': 'रोग ग्रसित पत्ती की साफ फोटो अपलोड करें ताकि AI सही बीमारी पहचान सके।',
  },
}

const LanguageContext = createContext(null)

function readInitialLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved === 'hi' ? 'hi' : 'en'
  } catch {
    return 'en'
  }
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(readInitialLang)

  const setLang = useCallback((nextLang) => {
    const normalized = nextLang === 'hi' ? 'hi' : 'en'
    setLangState(normalized)
    try {
      localStorage.setItem(STORAGE_KEY, normalized)
    } catch {
      // Ignore storage errors
    }
  }, [])

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next = prev === 'en' ? 'hi' : 'en'
      try {
        localStorage.setItem(STORAGE_KEY, next)
      } catch {
        // Ignore storage errors
      }
      return next
    })
  }, [])

  const t = useCallback(
    (key, fallback) => TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.en[key] ?? fallback ?? key,
    [lang]
  )

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) {
    throw new Error('useLanguage must be used inside a LanguageProvider')
  }
  return ctx
}
