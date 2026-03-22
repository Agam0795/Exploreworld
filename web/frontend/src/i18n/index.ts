import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

const resources = {
  en: {
    translation: {
      nav: { destinations: 'Destinations', monuments: 'Monuments', hotels: 'Hotels', transport: 'Transport', guides: 'Guides', packages: 'Packages', planner: 'AI Planner', community: 'Community', signIn: 'Sign In', joinFree: 'Join Free' },
      hero: { eyebrow: 'Discover the World', title: 'Where Will Your Next Adventure Take You?', subtitle: 'Curated destinations, AI-powered itineraries, and local expertise — all in one place.', searchPlaceholder: 'Search destinations, monuments, hotels...', cta: 'Start Exploring', cta2: 'Watch Film' },
      sections: { featured: 'Featured Destinations', monuments: 'Iconic Monuments', packages: 'Travel Packages', guides: 'Local Experts', trending: 'Trending Now', hiddenGems: 'Hidden Gems' },
      common: { bookNow: 'Book Now', learnMore: 'Learn More', viewAll: 'View All', filter: 'Filter', sort: 'Sort', search: 'Search', loading: 'Loading...', error: 'Something went wrong', noResults: 'No results found', save: 'Save', cancel: 'Cancel', confirm: 'Confirm', delete: 'Delete', edit: 'Edit', share: 'Share', rating: 'Rating', reviews: 'Reviews', from: 'From', perNight: '/ night', perPerson: '/ person', wishlist: 'Wishlist', addToWishlist: 'Add to Wishlist', removeFromWishlist: 'Remove', viewOnMap: 'View on Map' },
      auth: { login: 'Sign In', register: 'Create Account', email: 'Email address', password: 'Password', name: 'Full Name', loginBtn: 'Sign In', registerBtn: 'Create Account', forgotPassword: 'Forgot Password?', noAccount: "Don't have an account?", haveAccount: 'Already have an account?', orContinue: 'Or continue with', google: 'Google', emailLabel: 'Email', passwordLabel: 'Password', nameLabel: 'Full Name' },
      dashboard: { overview: 'Overview', bookings: 'My Bookings', wishlist: 'Wishlist', itineraries: 'Itineraries', journal: 'Travel Journal', reviews: 'My Reviews', settings: 'Settings' },
    }
  },
  hi: {
    translation: {
      nav: { destinations: 'गंतव्य', monuments: 'स्मारक', hotels: 'होटल', transport: 'परिवहन', guides: 'गाइड', packages: 'पैकेज', planner: 'AI प्लानर', community: 'समुदाय', signIn: 'लॉगिन', joinFree: 'मुफ़्त जुड़ें' },
      hero: { eyebrow: 'दुनिया खोजें', title: 'आपका अगला साहसिक कार्य कहाँ जाएगा?', subtitle: 'क्यूरेटेड गंतव्य, AI-संचालित यात्रा कार्यक्रम, और स्थानीय विशेषज्ञता।', cta: 'अन्वेषण शुरू करें', cta2: 'फ़िल्म देखें' },
      common: { bookNow: 'अभी बुक करें', learnMore: 'अधिक जानें', viewAll: 'सभी देखें', filter: 'फ़िल्टर', sort: 'क्रमबद्ध', search: 'खोजें', loading: 'लोड हो रहा है...', noResults: 'कोई परिणाम नहीं', save: 'सहेजें', cancel: 'रद्द करें' },
      auth: { login: 'साइन इन', register: 'खाता बनाएं', loginBtn: 'साइन इन', registerBtn: 'खाता बनाएं' },
    }
  },
  fr: {
    translation: {
      nav: { destinations: 'Destinations', monuments: 'Monuments', hotels: 'Hôtels', transport: 'Transport', guides: 'Guides', packages: 'Forfaits', planner: 'Planificateur IA', community: 'Communauté', signIn: 'Connexion', joinFree: 'Inscription gratuite' },
      hero: { eyebrow: 'Découvrez le Monde', title: 'Où vous emmènera votre prochaine aventure ?', subtitle: 'Destinations sélectionnées, itinéraires IA et expertise locale — tout en un.', cta: 'Commencer', cta2: 'Voir le film' },
      common: { bookNow: 'Réserver', learnMore: 'En savoir plus', viewAll: 'Voir tout', filter: 'Filtrer', sort: 'Trier', search: 'Rechercher', loading: 'Chargement...', noResults: 'Aucun résultat', save: 'Enregistrer', cancel: 'Annuler' },
      auth: { login: 'Connexion', register: 'Créer un compte', loginBtn: 'Connexion', registerBtn: 'Créer un compte' },
    }
  },
  es: {
    translation: {
      nav: { destinations: 'Destinos', monuments: 'Monumentos', hotels: 'Hoteles', transport: 'Transporte', guides: 'Guías', packages: 'Paquetes', planner: 'Planificador IA', community: 'Comunidad', signIn: 'Iniciar sesión', joinFree: 'Únete gratis' },
      hero: { eyebrow: 'Descubre el Mundo', title: '¿A dónde te llevará tu próxima aventura?', subtitle: 'Destinos curados, itinerarios con IA y experiencia local, todo en un lugar.', cta: 'Empezar a explorar', cta2: 'Ver película' },
      common: { bookNow: 'Reservar', learnMore: 'Saber más', viewAll: 'Ver todo', filter: 'Filtrar', sort: 'Ordenar', search: 'Buscar', loading: 'Cargando...', noResults: 'Sin resultados', save: 'Guardar', cancel: 'Cancelar' },
      auth: { login: 'Iniciar sesión', register: 'Crear cuenta', loginBtn: 'Iniciar sesión', registerBtn: 'Crear cuenta' },
    }
  }
}

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('ew_lang') || 'en',
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
  })

export default i18n
