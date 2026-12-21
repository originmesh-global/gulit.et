const ETHIOPIA_REGIONS = {
  "Addis Ababa": ["Whole Addis Ababa", "Akaki Kality", "Arada", "Bole", "Gullele", "Kirkos", "Kolfe Keranio", "Lideta", "Nifas Silk-Lafto", "Yeka"],
  "Afar": ["Whole Afar Region","Argoba", "Awsi Rasu", "Fanti Rasu", "Gabi Rasu", "Hari Rasu", "Kilbati Rasu"],
  "Amhara": ["Whole Amhara Region","Agew Awi", "Bahir Dar", "East Gojjam", "North Gondar", "North shoa", "North Wollo", "South Gondar", "South Wollo", "Wag Hemra", "West Gojjam"],
  "Benishangul-Gumuz": ["Whole Benishangul-Gumuz Region", "Assosa", "Kamashi", "Bambasi", "Metekel"],
  "Dire Dawa": ["Whole Dire Dawa", "Dire Dawa City", "GurGura"],
  "Gambela": ["Whole Gambela Region", "Anuak", "Itang", "Mezenger", "Nuer"],
  "Harari": ["Whole Harari Region", "Abadir", "Aboker", "Amir Nur", "Erer", "Hakim", "Shenkor", "Jila"],
  "Oromia": ["Whole Oromia Region", "Adama", "Arsi", "Bale", "Bedele", "Borena", "East Hararge", "East Shoa", "East Welega", "Guji", "Horo Guduru Welega", "Jimma", "Kelem Welega", "Moyale", "North Shoa"],
  "SNPPR": ["Whole SNPPR", "Arba Minch", "Alaba", "Aleta Wendo", "Gurage", "Hadiya", "South Omo", "Wolayita Sodo", "Yirgalem"],
  "Somali": ["Whole Somali Region", "Afder", "Degahabur", "Gode", "Jigjiga", "Kebri Beyah", "Korhe", "Liben", "Shinile", "Wardher"],
  "Tigray": ["Whole Tigray Region", "Central Tigray", "East Tigray", "Mekelle", "North West Tigray", "South Tigray", "West Tigray"]
};

const CATEGORIES = [
  {
    id: "All",
    label: "All Products",
    color: "indigo",
    icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>`
  },
  {
    id: "Phones & Tablets",
    label: "Phones & Tablets",
    color: "orange",
    icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>`
  },
  {
    id: "Electronics",
    label: "Electronics",
    color: "sky",
    icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="2" y="4" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="18" x2="12" y2="21"/></svg>`
  },
  {
    id: "Home, Furniture & Appliances",
    label: "Home, Furniture & Appliances",
    color: "emerald",
    icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`
  },
  {
    id: "Fashion",
    label: "Fashion",
    color: "rose",
    icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg>`
  },
  {
    id: "Health & Beauty",
    label: "Health & Beauty",
    color: "purple",
    icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`
  },
  {
    id: "Sports & Outdoors",
    label: "Sports & Outdoors",
    color: "teal",
    icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><path d="M4.93 4.93l14.14 14.14"/><path d="M19.07 4.93L4.93 19.07"/></svg>`
  },
  {
    id: "Babies & Kids",
    label: "Babies & Kids",
    color: "amber",
    icon: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>`
  }
];

const DEFAULT_PRODUCTS = [
  { id: 1, title: "Samsung Galaxy A15 (128GB, 4GB RAM)", category: "Phones & Tablets", price: 22500, condition: "Brand New", rating: 4.6, reviews: 88, seller: "Bole", location: "Addis Ababa", phone: "+251 911 000 001", description: "6.5-inch Super AMOLED screen, 50MP camera and 5000mAh battery. Sealed box with warranty.", image: "og_and_logo_assets/products/samsung galaxy a15.jpg", fallbackColor: "EA580C" },
  { id: 2, title: "Tecno Spark 20 (128GB, 8GB RAM)", category: "Phones & Tablets", price: 24000, condition: "Brand New", rating: 4.5, reviews: 120, seller: "Megenagna", location: "Addis Ababa", phone: "+251 911 000 002", description: "Big 90Hz display, 50MP camera and all-day battery. Dual SIM, ready for Ethio telecom and Safaricom.", image: "og_and_logo_assets/products/tecno spark 20.jpg", fallbackColor: "EA580C" },
  { id: 3, title: "iPhone 13 (128GB)", category: "Phones & Tablets", price: 58000, condition: "Used", rating: 4.7, reviews: 41, location: "Adama", phone: "+251 911 000 003", description: "Clean used iPhone, battery health above 85%, no cracks. Comes with charger and box.", image: "og_and_logo_assets/products/iPhone 13 (128GB).jpg", fallbackColor: "EA580C" },
  { id: 4, title: "Hisense 43-inch 4K Smart TV", category: "Electronics", price: 28500, condition: "Brand New", rating: 4.6, reviews: 73, seller: "Merkato", location: "Addis Ababa", phone: "+251 911 000 004", description: "Smart TV with built-in Wi-Fi, YouTube and Netflix apps, 2 HDMI ports. 1-year warranty.", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSkbG1kXWcWVK9yr8fck3IJq_fiNX1fh-9REAinqGnfag&s=10", fallbackColor: "0284C7" },
  { id: 5, title: "HP 15 Laptop (Core i5, 8GB RAM, 512GB SSD)", category: "Electronics", price: 52000, condition: "Brand New", rating: 4.7, reviews: 56, seller: "CMC", location: "Addis Ababa", phone: "+251 911 000 005", description: "Full HD 15.6-inch screen, fast SSD and Windows 11. Good for school, office work and design.", image: "og_and_logo_assets/products/hp-15-laptop.jpg", fallbackColor: "0284C7" },
  { id: 6, title: "Wireless Over-Ear Bluetooth Headphones", category: "Electronics", price: 4200, condition: "Brand New", rating: 4.4, reviews: 98, seller: "Lafto", location: "Addis Ababa", phone: "+251 911 000 006", description: "Foldable headphones with deep bass, built-in mic and about 30 hours of battery life.", image: "og_and_logo_assets/products/wireless over-ear bluetooth headphones.jpg", fallbackColor: "0284C7" },
  { id: 7, title: "Waterproof Portable Bluetooth Speaker", category: "Electronics", price: 6800, condition: "Brand New", rating: 4.5, reviews: 110, location: "Dire Dawa", phone: "+251 911 000 007", description: "Strong bass, waterproof body, 20-hour playtime and a power bank function for your phone.", image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=700&q=80", fallbackColor: "0284C7" },
  { id: 8, title: "Electric Injera Mitad (Large, 50cm)", category: "Home, Furniture & Appliances", price: 9800, condition: "Brand New", rating: 4.8, reviews: 164, seller: "Merkato", location: "Addis Ababa", phone: "+251 911 000 008", description: "Electric mitad with even heating and thermostat control for baking injera at home. Easy to clean.", image: "og_and_logo_assets/products/electric-injera-mitad.jpg", fallbackColor: "059669" },
  { id: 9, title: "L-Shape Corner Sofa Set (6 Seater)", category: "Home, Furniture & Appliances", price: 42000, condition: "Brand New", rating: 4.5, reviews: 29, seller: "Piassa", location: "Addis Ababa", phone: "+251 911 000 009", description: "Comfortable fabric sofa with strong wooden frame. Several colors available on request.", image: "og_and_logo_assets/products/l-shape-corner-sofa-set.jpg", fallbackColor: "059669" },
  { id: 10, title: "LG Double-Door Refrigerator (380L)", category: "Home, Furniture & Appliances", price: 62000, condition: "Brand New", rating: 4.7, reviews: 35, location: "Hawassa", phone: "+251 911 000 010", description: "Energy-saving inverter compressor with big freezer space. Delivered and installed by the seller.", image: "og_and_logo_assets/products/lg-double-door-refrigerator.jpg", fallbackColor: "059669" },
  { id: 11, title: "Digital Air Fryer (6 Liter)", category: "Home, Furniture & Appliances", price: 12500, condition: "Brand New", rating: 4.6, reviews: 89, seller: "Merkato", location: "Addis Ababa", phone: "+251 911 000 011", description: "Cook with little oil. Touch screen with 8 presets and a non-stick basket that is easy to wash.", image: "og_and_logo_assets/products/Digital Air Fryer (6 Liter).jpg", fallbackColor: "059669" },
  { id: 12, title: "Habesha Kemis Dress (Hand-woven, Tilet Design)", category: "Fashion", price: 11800, condition: "Brand New", rating: 4.9, reviews: 215, seller: "Shiro Meda", location: "Addis Ababa", phone: "+251 911 000 012", description: "Cotton Habesha kemis with traditional tilet embroidery. Perfect for holidays and weddings.", image: "og_and_logo_assets/products/Habesha Kemis Dress (Hand-woven, Tilet Design).jpg", fallbackColor: "E11D48" },
  { id: 13, title: "Men Genuine Leather Formal Shoes", category: "Fashion", price: 3800, condition: "Brand New", rating: 4.6, reviews: 77, seller: "Nifas Silk", location: "Addis Ababa", phone: "+251 911 000 013", description: "Ethiopian-made leather shoes with a soft inner lining and a durable sole. Sizes 40 to 45.", image: "og_and_logo_assets/products/men-genuine-leather-formal-shoes.jpg", fallbackColor: "E11D48" },
  { id: 14, title: "Hand-woven Cotton Netela (Shemma)", category: "Fashion", price: 1800, condition: "Brand New", rating: 4.8, reviews: 102, seller: "Shiro Meda", location: "Addis Ababa", phone: "+251 911 000 014", description: "Soft white cotton netela with colorful tibeb border, traditionally woven.", image: "og_and_logo_assets/products/hand-woven-cotton-netela.jpg", fallbackColor: "E11D48" },
  { id: 15, title: "Ethiopian Leather Laptop Backpack", category: "Fashion", price: 7600, condition: "Brand New", rating: 4.8, reviews: 129, seller: "Abyssinia Leather Works", location: "Addis Ababa", phone: "+251 911 000 015", description: "Full-grain leather backpack that fits up to 16-inch laptops, with padded straps and strong zippers.", image: "og_and_logo_assets/products/Ethiopian Leather Laptop Backpack.jpg", fallbackColor: "E11D48" },
  { id: 16, title: "Women's Perfume Gift Set (3 pieces)", category: "Health & Beauty", price: 3200, condition: "Brand New", rating: 4.5, reviews: 64, seller: "Kazanchis Beauty Shop", location: "Addis Ababa", phone: "+251 911 000 016", description: "Three long-lasting perfume sprays in a gift box. Good for birthdays and holidays.", image: "og_and_logo_assets/products/women-s-perfume-gift-set.jpg", fallbackColor: "7C3AED" },
  { id: 17, title: "Professional Hair Dryer 2000W", category: "Health & Beauty", price: 1950, condition: "Brand New", rating: 4.4, reviews: 58, location: "Bahir Dar", phone: "+251 911 000 017", description: "Fast-drying hair dryer with 3 heat settings and a cool-shot button.", image: "og_and_logo_assets/products/professional-hair-dryer-2000w.jpg", fallbackColor: "7C3AED" },
  { id: 18, title: "Rechargeable Hair Clipper for Men", category: "Health & Beauty", price: 1650, condition: "Brand New", rating: 4.6, reviews: 91, seller: "Merkato", location: "Addis Ababa", phone: "+251 911 000 018", description: "Cordless clipper with 4 guide combs, USB charging and a sharp stainless steel blade.", image: "og_and_logo_assets/products/rechargeable-hair-clipper-for-men.jpg", fallbackColor: "7C3AED" },
  { id: 19, title: "Running Sneakers (Unisex)", category: "Sports & Outdoors", price: 5200, condition: "Used", rating: 4.4, reviews: 54, location: "Bahir Dar", phone: "+251 911 000 019", description: "Light and breathable running shoes in very good condition. Great for training and daily wear.", image: "og_and_logo_assets/products/Running Sneakers (Unisex).jpg", fallbackColor: "0D9488" },
  { id: 20, title: "Football (Size 5, Match Quality)", category: "Sports & Outdoors", price: 1250, condition: "Brand New", rating: 4.5, reviews: 83, location: "Hawassa", phone: "+251 911 000 020", description: "Durable stitched football for grass and hard ground.", image: "og_and_logo_assets/products/football.jpg", fallbackColor: "0D9488" },
  { id: 21, title: "Adjustable Dumbbell Set (20kg)", category: "Sports & Outdoors", price: 4800, condition: "Brand New", rating: 4.6, reviews: 47, location: "Adama", phone: "+251 911 000 021", description: "Two adjustable dumbbells with plates and anti-slip handles for home workouts.", image: "og_and_logo_assets/products/adjustable-dumbbell-set.jpg", fallbackColor: "0D9488" },
  { id: 22, title: "Smart Fitness Watch", category: "Sports & Outdoors", price: 3900, condition: "Brand New", rating: 4.3, reviews: 67, location: "Adama", phone: "+251 911 000 022", description: "Tracks steps, heart rate and sleep. Receives phone notifications. Battery lasts about a week.", image: "og_and_logo_assets/products/Smart Fitness Watch.jpg", fallbackColor: "0D9488" },
  { id: 23, title: "Foldable Baby Stroller", category: "Babies & Kids", price: 6800, condition: "Brand New", rating: 4.6, reviews: 38, seller: "Piassa", location: "Addis Ababa", phone: "+251 911 000 023", description: "Light stroller with a safety belt, sun cover and one-hand folding.", image: "og_and_logo_assets/products/foldable-baby-stroller.jpg", fallbackColor: "D97706" },
  { id: 24, title: "Pampers Baby Diapers (Size 4, 72 pcs)", category: "Babies & Kids", price: 2950, condition: "Brand New", rating: 4.8, reviews: 140, seller: "Kazanchis", location: "Addis Ababa", phone: "+251 911 000 024", description: "Soft and dry diapers with up to 12 hours of protection. Large jumbo pack.", image: "og_and_logo_assets/products/pampers-baby-diapers.jpg", fallbackColor: "D97706" },
  { id: 25, title: "Kids School Backpack", category: "Babies & Kids", price: 1450, condition: "Brand New", rating: 4.5, reviews: 72, location: "Dire Dawa", phone: "+251 911 000 025", description: "Strong, water-resistant school bag with padded straps and a lunch pocket.", image: "og_and_logo_assets/products/kids-school-backpack.jpg", fallbackColor: "D97706" }
];

DEFAULT_PRODUCTS.forEach(p => { if (!p.seller) p.seller = 'Local Seller'; });

function getMerchantListings() {
  try {
    const raw = localStorage.getItem('gulit_merchant_listings_v1');
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveMerchantListing(newProduct) {
  const existing = getMerchantListings();
  existing.unshift(newProduct);
  localStorage.setItem('gulit_merchant_listings_v1', JSON.stringify(existing));
}

function getAllProducts() {
  const approvedMerchantListings = getMerchantListings().filter(
    item => (item.approvalStatus || 'pending') === 'approved'
  );
  return [...approvedMerchantListings, ...DEFAULT_PRODUCTS];
}