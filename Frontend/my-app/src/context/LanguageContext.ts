// src/context/LanguageContext.ts
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "@autolux_language";

export type Lang = "en" | "am";

export interface Translations {
  // Auth
  welcomeBack: string;
  signInContinue: string;
  createAccount: string;
  joinUs: string;
  email: string;
  password: string;
  confirmPassword: string;
  fullName: string;
  forgotPassword: string;
  noAccount: string;
  haveAccount: string;
  login: string;
  register: string;
  processing: string;

  // Profile
  profile: string;
  bookings: string;
  active: string;
  rating: string;
  editProfile: string;
  paymentMethods: string;
  notifications: string;
  language: string;
  darkMode: string;
  helpSupport: string;
  about: string;
  logout: string;
  logoutConfirm: string;
  cancel: string;
  member: string;
  preferences: string;
  account: string;
  support: string;

  // Home
  welcome: string;
  featuredCars: string;
  allCars: string;
  bookNow: string;
  perDay: string;
  search: string;

  // Bookings list
  myBookings: string;
  pending: string;
  confirmed: string;
  completed: string;
  cancelled: string;
  noBookings: string;
  inProgress: string;
  trackManage: string;
  total: string;

  // Booking form
  bookService: string;
  selectDate: string;
  selectTime: string;
  bookingSummary: string;
  service: string;
  date: string;
  time: string;
  price: string;
  confirmBooking: string;
  bookingFailed: string;

  // Admin – Dashboard
  dashboard: string;
  overview: string;
  quickActions: string;
  recentActivity: string;
  manageServices: string;
  viewBookings: string;
  customers: string;
  revenue: string;
  newBookingCreated: string;
  newCustomerRegistered: string;
  paymentReceived: string;
  minAgo: string;
  hrAgo: string;

  // Admin – Bookings
  manage: string;
  view: string;
  start: string;
  complete: string;
  delete: string;
  deleteBooking: string;
  deleteBookingConfirm: string;
  noBookingsYet: string;

  // Admin – Services
  services: string;
  serviceName: string;
  description: string;
  newService: string;
  editService: string;
  fillDetails: string;
  updateDetails: string;
  saveChanges: string;
  addService: string;
  deleteService: string;
  deleteServiceConfirm: string;
  noServicesYet: string;
  tapToAdd: string;
  missingFields: string;
  missingFieldsMsg: string;

  // Admin – Customers
  noCustomersFound: string;
  deleteCustomer: string;
  deleteCustomerConfirm: string;

  // Admin – Booking Details
  bookingDetails: string;
  customer: string;
  schedule: string;
  name: string;
  phone: string;

  // Splash
  tagline: string;

  // Common
  save: string;
  close: string;
  confirm: string;
  edit: string;
  loading: string;
  error: string;
  retry: string;
  guest: string;
  back: string;
}

export const translations: Record<Lang, Translations> = {
  en: {
    // Auth
    welcomeBack: "Welcome Back",
    signInContinue: "Sign in to continue",
    createAccount: "Create Account",
    joinUs: "Join AutoLux today",
    email: "Email",
    password: "Password",
    confirmPassword: "Confirm Password",
    fullName: "Full Name",
    forgotPassword: "Forgot Password?",
    noAccount: "Don't have an account?",
    haveAccount: "Already have an account?",
    login: "Login",
    register: "Register",
    processing: "Processing...",

    // Profile
    profile: "Profile",
    bookings: "Bookings",
    active: "Active",
    rating: "Rating",
    editProfile: "Edit Profile",
    paymentMethods: "Payment Methods",
    notifications: "Notifications",
    language: "Language",
    darkMode: "Dark Mode",
    helpSupport: "Help & Support",
    about: "About AutoLux",
    logout: "Logout",
    logoutConfirm: "Are you sure you want to logout?",
    cancel: "Cancel",
    member: "Premium Member",
    preferences: "Preferences",
    account: "Account",
    support: "Support",

    // Home
    welcome: "Welcome",
    featuredCars: "Featured Cars",
    allCars: "Our Services",
    bookNow: "Book Now",
    perDay: "/ day",
    search: "Search services...",

    // Bookings list
    myBookings: "My Bookings",
    pending: "Pending",
    confirmed: "Confirmed",
    completed: "Completed",
    cancelled: "Cancelled",
    noBookings: "No bookings yet",
    inProgress: "In Progress",
    trackManage: "Track and manage your services",
    total: "total",

    // Booking form
    bookService: "Book Service",
    selectDate: "Select Date",
    selectTime: "Select Time",
    bookingSummary: "Booking Summary",
    service: "Service",
    date: "Date",
    time: "Time",
    price: "Total",
    confirmBooking: "Confirm Booking",
    bookingFailed: "Booking failed. Please try again.",

    // Admin – Dashboard
    dashboard: "Dashboard",
    overview: "OVERVIEW",
    quickActions: "QUICK ACTIONS",
    recentActivity: "RECENT ACTIVITY",
    manageServices: "Manage Services",
    viewBookings: "View Bookings",
    customers: "Customers",
    revenue: "Revenue",
    newBookingCreated: "New booking created",
    newCustomerRegistered: "New customer registered",
    paymentReceived: "Payment received",
    minAgo: "min ago",
    hrAgo: "hr ago",

    // Admin – Bookings
    manage: "MANAGE",
    view: "View",
    start: "Start",
    complete: "Complete",
    delete: "Delete",
    deleteBooking: "Delete Booking",
    deleteBookingConfirm: "This action cannot be undone.",
    noBookingsYet: "No bookings yet",

    // Admin – Services
    services: "Services",
    serviceName: "Service Name *",
    description: "Description",
    newService: "New Service",
    editService: "Edit Service",
    fillDetails: "Fill in the details for your new service",
    updateDetails: "Update the service details below",
    saveChanges: "Save Changes",
    addService: "Add Service",
    deleteService: "Delete Service",
    deleteServiceConfirm: "This service will be permanently removed.",
    noServicesYet: "No services yet",
    tapToAdd: "Tap + to add your first service",
    missingFields: "Missing Fields",
    missingFieldsMsg: "Name and price are required.",

    // Admin – Customers
    noCustomersFound: "No customers found",
    deleteCustomer: "Delete Customer",
    deleteCustomerConfirm: "This customer will be permanently removed.",

    // Admin – Booking Details
    bookingDetails: "Details",
    customer: "Customer",
    schedule: "Schedule",
    name: "Name",
    phone: "Phone",

    // Splash
    tagline: "Premium car care, on demand",

    // Common
    save: "Save",
    close: "Close",
    confirm: "Confirm",
    edit: "Edit",
    loading: "Loading...",
    error: "Something went wrong",
    retry: "Retry",
    guest: "Guest",
    back: "Back",
  },
  am: {
    // Auth
    welcomeBack: "እንኳን ተመለሱ",
    signInContinue: "ለመቀጠል ይግቡ",
    createAccount: "መለያ ይፍጠሩ",
    joinUs: "ዛሬ AutoLux ይቀላቀሉ",
    email: "ኢሜይል",
    password: "የይለፍ ቃል",
    confirmPassword: "የይለፍ ቃልዎን ያረጋግጡ",
    fullName: "ሙሉ ስም",
    forgotPassword: "የይለፍ ቃል ረሱ?",
    noAccount: "መለያ የለዎትም?",
    haveAccount: "መለያ አለዎት?",
    login: "ግባ",
    register: "ተመዝገብ",
    processing: "በሂደት ላይ...",

    // Profile
    profile: "መገለጫ",
    bookings: "ትዛዞች",
    active: "ንቁ",
    rating: "ደረጃ",
    editProfile: "መገለጫ ያርትዑ",
    paymentMethods: "የክፍያ ዘዴዎች",
    notifications: "ማሳወቂያዎች",
    language: "ቋንቋ",
    darkMode: "ጨለማ ሁነታ",
    helpSupport: "እገዛ እና ድጋፍ",
    about: "ስለ AutoLux",
    logout: "ውጣ",
    logoutConfirm: "እርግጠኛ ነዎት መውጣት ይፈልጋሉ?",
    cancel: "ሰርዝ",
    member: "ፕሪሚየም አባል",
    preferences: "ምርጫዎች",
    account: "መለያ",
    support: "ድጋፍ",

    // Home
    welcome: "ሰላም",
    featuredCars: "ተዘርዝሮ ያሉ",
    allCars: "አገልግሎቶቻችን",
    bookNow: "ይዘዙ",
    perDay: "/ ቀን",
    search: "አገልግሎቶችን ይፈልጉ...",

    // Bookings list
    myBookings: "የእኔ ትዛዞች",
    pending: "በመጠባበቅ ላይ",
    confirmed: "ተረጋግጧል",
    completed: "ተጠናቅቋል",
    cancelled: "ተሰርዟል",
    noBookings: "እስካሁን ትዛዞች የሉም",
    inProgress: "በሂደት ላይ",
    trackManage: "አገልግሎቶቻቸውን ይከታተሉ",
    total: "ጠቅላላ",

    // Booking form
    bookService: "አገልግሎት ይዘዙ",
    selectDate: "ቀን ይምረጡ",
    selectTime: "ሰዓት ይምረጡ",
    bookingSummary: "ትዛዞ ማጠቃለያ",
    service: "አገልግሎት",
    date: "ቀን",
    time: "ሰዓት",
    price: "ጠቅላላ",
    confirmBooking: "ትዛዞ ያረጋግጡ",
    bookingFailed: "ትዛዞ አልተሳካም። እንደገና ይሞክሩ።",

    // Admin – Dashboard
    dashboard: "ዳሽቦርድ",
    overview: "አጠቃላይ እይታ",
    quickActions: "ፈጣን ተግባሮች",
    recentActivity: "የቅርብ ጊዜ እንቅስቃሴ",
    manageServices: "አገልግሎቶችን ያስተዳድሩ",
    viewBookings: "ትዛዞችን ይመልከቱ",
    customers: "ደንበኞች",
    revenue: "ገቢ",
    newBookingCreated: "አዲስ ትዛዞ ተፈጥሯል",
    newCustomerRegistered: "አዲስ ደንበኛ ተመዝግቧል",
    paymentReceived: "ክፍያ ተቀብሏል",
    minAgo: "ደቂቃ በፊት",
    hrAgo: "ሰዓት በፊት",

    // Admin – Bookings
    manage: "አስተዳደር",
    view: "ይመልከቱ",
    start: "ጀምር",
    complete: "ጨርስ",
    delete: "ሰርዝ",
    deleteBooking: "ትዛዞ ሰርዝ",
    deleteBookingConfirm: "ይህ ድርጊት ሊቀለበስ አይችልም።",
    noBookingsYet: "እስካሁን ትዛዞች የሉም",

    // Admin – Services
    services: "አገልግሎቶች",
    serviceName: "የአገልግሎት ስም *",
    description: "መግለጫ",
    newService: "አዲስ አገልግሎት",
    editService: "አገልግሎት አርትዕ",
    fillDetails: "ለአዲሱ አገልግሎት ዝርዝሮቹን ይሙሉ",
    updateDetails: "የአገልግሎቱን ዝርዝሮች ያዘምኑ",
    saveChanges: "ለውጦችን አስቀምጥ",
    addService: "አገልግሎት ጨምር",
    deleteService: "አገልግሎት ሰርዝ",
    deleteServiceConfirm: "ይህ አገልግሎት ለዘለዓለም ይወገዳል።",
    noServicesYet: "እስካሁን አገልግሎቶች የሉም",
    tapToAdd: "+ ን ይጫኑ",
    missingFields: "ያጡ መስኮች",
    missingFieldsMsg: "ስም እና ዋጋ ያስፈልጋሉ።",

    // Admin – Customers
    noCustomersFound: "ደንበኞች አልተገኙም",
    deleteCustomer: "ደንበኛ ሰርዝ",
    deleteCustomerConfirm: "ይህ ደንበኛ ለዘለዓለም ይወገዳል።",

    // Admin – Booking Details
    bookingDetails: "ዝርዝሮች",
    customer: "ደንበኛ",
    schedule: "መርሐ ግብር",
    name: "ስም",
    phone: "ስልክ",

    // Splash
    tagline: "ፕሪሚየም የመኪና እንክብካቤ",

    // Common
    save: "አስቀምጥ",
    close: "ዝጋ",
    confirm: "አረጋግጥ",
    edit: "አርትዕ",
    loading: "በመጫን ላይ...",
    error: "የሆነ ስህተት ተፈጥሯል",
    retry: "እንደገና ሞክር",
    guest: "እንግዳ",
    back: "ተመለስ",
  },
};

export async function loadLang(): Promise<Lang> {
  try {
    const saved = await AsyncStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "am") return saved;
  } catch {}
  return "en";
}

export async function saveLang(lang: Lang): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, lang);
  } catch {}
}
