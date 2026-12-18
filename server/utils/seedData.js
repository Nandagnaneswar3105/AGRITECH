const User = require('../models/User');
const FarmerProfile = require('../models/FarmerProfile');
const ProductCategory = require('../models/ProductCategory');
const Product = require('../models/Product');
const LandListing = require('../models/LandListing');
const MarketPrice = require('../models/MarketPrice');
const AgriculturalAnnouncement = require('../models/AgriculturalAnnouncement');
const connectDB = require('../config/db');

const CATEGORY_SEED = [
  { name: 'Fruits', slug: 'fruits', description: 'Fresh farm-picked seasonal fruits', icon: 'Apple' },
  { name: 'Vegetables', slug: 'vegetables', description: 'Farm-fresh daily vegetables', icon: 'Carrot' },
  { name: 'Grains', slug: 'grains', description: 'Paddy, wheat, maize, and staple grains', icon: 'Wheat' },
  { name: 'Pulses', slug: 'pulses', description: 'Protein-rich lentils, gram, and beans', icon: 'Bean' },
  { name: 'Millets', slug: 'millets', description: 'Nutritious foxtail, pearl, and finger millets', icon: 'Sprout' },
  { name: 'Spices', slug: 'spices', description: 'Turmeric, chilli, coriander, and aromatic spices', icon: 'Flame' },
  { name: 'Dairy Products', slug: 'dairy-products', description: 'Pure farm milk, A2 ghee, and dairy', icon: 'Milk' },
  { name: 'Flowers', slug: 'flowers', description: 'Fresh marigolds, jasmine, and garlands', icon: 'Flower2' },
  { name: 'Seeds', slug: 'seeds', description: 'Certified high-yield and heirloom seeds', icon: 'Sprout' },
  { name: 'Organic Products', slug: 'organic-products', description: 'Certified chemical-free organic produce', icon: 'Leaf' },
  { name: 'Other Agricultural Products', slug: 'other-agricultural-products', description: 'Fodder, compost, honey, and farm produce', icon: 'Package' },
];

const MARKET_PRICE_SEED = [
  {
    cropName: 'Tomato',
    variety: 'Hybrid / Local',
    state: 'Telangana',
    district: 'Rangareddy',
    marketName: 'Bowenpally Mandi',
    minPrice: 1800,
    maxPrice: 2800,
    modalPrice: 2400,
    averagePrice: 2333,
    previousPrice: 2150,
    unit: 'INR / Quintal',
    historicalTrend: [
      { date: 'Day -5', modalPrice: 1950 },
      { date: 'Day -4', modalPrice: 2050 },
      { date: 'Day -3', modalPrice: 2100 },
      { date: 'Day -2', modalPrice: 2150 },
      { date: 'Day -1', modalPrice: 2300 },
      { date: 'Today', modalPrice: 2400 },
    ],
    source: 'Sample Reference Dataset (Agmarknet API key not configured)',
    isDemoData: true,
  },
  {
    cropName: 'Tomato',
    variety: 'Desi',
    state: 'Andhra Pradesh',
    district: 'Chittoor',
    marketName: 'Madanapalle Market',
    minPrice: 1650,
    maxPrice: 2550,
    modalPrice: 2200,
    averagePrice: 2133,
    previousPrice: 2250,
    unit: 'INR / Quintal',
    historicalTrend: [
      { date: 'Day -5', modalPrice: 2300 },
      { date: 'Day -4', modalPrice: 2280 },
      { date: 'Day -3', modalPrice: 2250 },
      { date: 'Day -2', modalPrice: 2250 },
      { date: 'Day -1', modalPrice: 2220 },
      { date: 'Today', modalPrice: 2200 },
    ],
    source: 'Sample Reference Dataset (Agmarknet API key not configured)',
    isDemoData: true,
  },
  {
    cropName: 'Paddy (Common)',
    variety: 'Sona Masoori',
    state: 'Telangana',
    district: 'Nalgonda',
    marketName: 'Miryalaguda Market',
    minPrice: 2280,
    maxPrice: 2620,
    modalPrice: 2480,
    averagePrice: 2460,
    previousPrice: 2420,
    unit: 'INR / Quintal',
    historicalTrend: [
      { date: 'Day -5', modalPrice: 2380 },
      { date: 'Day -4', modalPrice: 2400 },
      { date: 'Day -3', modalPrice: 2410 },
      { date: 'Day -2', modalPrice: 2420 },
      { date: 'Day -1', modalPrice: 2450 },
      { date: 'Today', modalPrice: 2480 },
    ],
    source: 'Sample Reference Dataset (Agmarknet API key not configured)',
    isDemoData: true,
  },
  {
    cropName: 'Onion',
    variety: 'Red Nashik',
    state: 'Maharashtra',
    district: 'Nashik',
    marketName: 'Lasalgaon Mandi',
    minPrice: 2100,
    maxPrice: 3200,
    modalPrice: 2750,
    averagePrice: 2683,
    previousPrice: 2600,
    unit: 'INR / Quintal',
    historicalTrend: [
      { date: 'Day -5', modalPrice: 2450 },
      { date: 'Day -4', modalPrice: 2500 },
      { date: 'Day -3', modalPrice: 2550 },
      { date: 'Day -2', modalPrice: 2600 },
      { date: 'Day -1', modalPrice: 2680 },
      { date: 'Today', modalPrice: 2750 },
    ],
    source: 'Sample Reference Dataset (Agmarknet API key not configured)',
    isDemoData: true,
  },
  {
    cropName: 'Turmeric',
    variety: 'Finger (Nizamabad)',
    state: 'Telangana',
    district: 'Nizamabad',
    marketName: 'Nizamabad Agricultural Market',
    minPrice: 12400,
    maxPrice: 15200,
    modalPrice: 13900,
    averagePrice: 13833,
    previousPrice: 13650,
    unit: 'INR / Quintal',
    historicalTrend: [
      { date: 'Day -5', modalPrice: 13400 },
      { date: 'Day -4', modalPrice: 13500 },
      { date: 'Day -3', modalPrice: 13600 },
      { date: 'Day -2', modalPrice: 13650 },
      { date: 'Day -1', modalPrice: 13800 },
      { date: 'Today', modalPrice: 13900 },
    ],
    source: 'Sample Reference Dataset (Agmarknet API key not configured)',
    isDemoData: true,
  },
  {
    cropName: 'Mango (Banganapalli)',
    variety: 'Grade A',
    state: 'Andhra Pradesh',
    district: 'Krishna',
    marketName: 'Nunna Mango Market',
    minPrice: 3800,
    maxPrice: 5600,
    modalPrice: 4800,
    averagePrice: 4733,
    previousPrice: 4600,
    unit: 'INR / Quintal',
    historicalTrend: [
      { date: 'Day -5', modalPrice: 4400 },
      { date: 'Day -4', modalPrice: 4500 },
      { date: 'Day -3', modalPrice: 4550 },
      { date: 'Day -2', modalPrice: 4600 },
      { date: 'Day -1', modalPrice: 4700 },
      { date: 'Today', modalPrice: 4800 },
    ],
    source: 'Sample Reference Dataset (Agmarknet API key not configured)',
    isDemoData: true,
  },
  {
    cropName: 'Wheat',
    variety: 'Sharbati / Lokwan',
    state: 'Punjab',
    district: 'Ludhiana',
    marketName: 'Khanna Grain Market',
    minPrice: 2275,
    maxPrice: 2580,
    modalPrice: 2425,
    averagePrice: 2427,
    previousPrice: 2410,
    unit: 'INR / Quintal',
    historicalTrend: [
      { date: 'Day -5', modalPrice: 2390 },
      { date: 'Day -4', modalPrice: 2400 },
      { date: 'Day -3', modalPrice: 2405 },
      { date: 'Day -2', modalPrice: 2410 },
      { date: 'Day -1', modalPrice: 2420 },
      { date: 'Today', modalPrice: 2425 },
    ],
    source: 'Sample Reference Dataset (Agmarknet API key not configured)',
    isDemoData: true,
  },
  {
    cropName: 'Foxtail Millet (Korra)',
    variety: 'Organic Whole',
    state: 'Karnataka',
    district: 'Bellary',
    marketName: 'Bellary APMC',
    minPrice: 3600,
    maxPrice: 4500,
    modalPrice: 4100,
    averagePrice: 4067,
    previousPrice: 3950,
    unit: 'INR / Quintal',
    historicalTrend: [
      { date: 'Day -5', modalPrice: 3850 },
      { date: 'Day -4', modalPrice: 3900 },
      { date: 'Day -3', modalPrice: 3920 },
      { date: 'Day -2', modalPrice: 3950 },
      { date: 'Day -1', modalPrice: 4020 },
      { date: 'Today', modalPrice: 4100 },
    ],
    source: 'Sample Reference Dataset (Agmarknet API key not configured)',
    isDemoData: true,
  },
];

const seedDatabase = async () => {
  // 1. Seed Categories
  for (const cat of CATEGORY_SEED) {
    await ProductCategory.findOneAndUpdate({ slug: cat.slug }, cat, { upsert: true, new: true });
  }
  const categories = await ProductCategory.find();
  const catMap = Object.fromEntries(categories.map((c) => [c.name, c._id]));

  // 2. Seed Users (if not already present)
  const existingUsersCount = await User.countDocuments();
  let adminUser = await User.findOne({ role: 'admin' });
  let farmer1 = await User.findOne({ email: 'ramesh.farmer@agritech.in' });
  let farmer2 = await User.findOne({ email: 'lakshmi.farmer@agritech.in' });
  let landowner1 = await User.findOne({ email: 'suresh.land@agritech.in' });

  if (existingUsersCount === 0) {
    adminUser = await User.create({
      fullName: 'AgriTech Administrator',
      email: 'admin@agritech.in',
      mobile: '9876543210',
      password: 'Admin@12345',
      role: 'admin',
      state: 'Telangana',
      district: 'Hyderabad',
      village: 'Madhapur',
      address: 'AgriTech HQ, Madhapur, Hyderabad',
    });

    farmer1 = await User.create({
      fullName: 'Ramesh Reddy',
      email: 'ramesh.farmer@agritech.in',
      mobile: '9848012345',
      password: 'Farmer@123',
      role: 'farmer',
      state: 'Telangana',
      district: 'Rangareddy',
      village: 'Shankarpally',
      address: 'Plot 14, Shankarpally Village, Rangareddy',
    });

    await FarmerProfile.create({
      user: farmer1._id,
      farmerId: 'TG-RR-2041',
      farmName: 'Green Valley Organic Farms',
      farmingExperience: 12,
      landArea: 8.5,
      mainCrops: ['Tomato', 'Turmeric', 'Sona Masoori Paddy'],
      farmingType: 'Organic',
      whatsappConsent: true,
      bio: 'Practicing sustainable drip irrigation and organic compost farming for 12 years.',
    });

    farmer2 = await User.create({
      fullName: 'Lakshmi Devi',
      email: 'lakshmi.farmer@agritech.in',
      mobile: '9989012345',
      password: 'Farmer@123',
      role: 'farmer',
      state: 'Andhra Pradesh',
      district: 'Krishna',
      village: 'Nuzvid',
      address: 'Orchard Road, Nuzvid, Krishna District',
    });

    await FarmerProfile.create({
      user: farmer2._id,
      farmerId: 'AP-KR-1189',
      farmName: 'Krishna Orchard & Millets',
      farmingExperience: 9,
      landArea: 6,
      mainCrops: ['Banganapalli Mango', 'Foxtail Millet', 'Red Chilli'],
      farmingType: 'Natural Farming',
      whatsappConsent: true,
      bio: 'Direct-to-buyer orchard produce and heritage millets grown without synthetic sprays.',
    });

    await User.create({
      fullName: 'Anitha Sharma',
      email: 'anitha.customer@agritech.in',
      mobile: '9123456780',
      password: 'Customer@123',
      role: 'customer',
      state: 'Telangana',
      district: 'Hyderabad',
      village: 'Kukatpally',
      address: 'Flat 302, Green Residency, Kukatpally, Hyderabad',
    });

    await User.create({
      fullName: 'Sri Sai Agri Mart',
      email: 'shop@agritech.in',
      mobile: '9234567890',
      password: 'Shop@123',
      role: 'agricultural_shop',
      state: 'Telangana',
      district: 'Nizamabad',
      village: 'Armoor',
      address: 'Main Market Road, Armoor, Nizamabad',
      businessDetails: {
        shopName: 'Sri Sai Agri & Grain Depot',
        businessCategory: 'Wholesale Grains & Spices',
        businessAddress: 'Main Market Road, Armoor, Nizamabad',
      },
    });

    await User.create({
      fullName: 'FreshPress Juice Co.',
      email: 'juice@agritech.in',
      mobile: '9345678901',
      password: 'Juice@123',
      role: 'juice_business',
      state: 'Andhra Pradesh',
      district: 'Vijayawada',
      village: 'Benz Circle',
      address: 'Food Park Avenue, Vijayawada',
      businessDetails: {
        shopName: 'FreshPress Cold Pressed Juices',
        businessCategory: 'Fruit Processing & Beverages',
        businessAddress: 'Food Park Avenue, Vijayawada',
      },
    });

    await User.create({
      fullName: 'Kamdhenu Goshala Trust',
      email: 'goshala@agritech.in',
      mobile: '9456789012',
      password: 'Goshala@123',
      role: 'goshala',
      state: 'Telangana',
      district: 'Medak',
      village: 'Toopran',
      address: 'Goshala Campus, Toopran, Medak',
      businessDetails: {
        shopName: 'Kamdhenu Desi Cow Goshala',
        businessCategory: 'Goshala & Organic Dairy',
        businessAddress: 'Goshala Campus, Toopran, Medak',
      },
    });

    landowner1 = await User.create({
      fullName: 'Suresh Kulkarni',
      email: 'suresh.land@agritech.in',
      mobile: '9567890123',
      password: 'Land@123',
      role: 'landowner',
      state: 'Telangana',
      district: 'Sangareddy',
      village: 'Zaheerabad',
      address: 'Survey 108, Zaheerabad, Sangareddy',
      landownerDetails: {
        landOwnershipDetails: 'Clear Pattadar Passbook & Borewell Rights',
        availableLandArea: 18,
      },
    });
  }

  // 3. Seed Products & Deals
  const productCount = await Product.countDocuments();
  if (productCount === 0 && farmer1 && farmer2) {
    const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const tomorrow = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);

    await Product.insertMany([
      {
        farmer: farmer1._id,
        name: 'Organic Vine-Ripened Tomatoes',
        category: catMap['Vegetables'],
        categoryName: 'Vegetables',
        description: 'Freshly harvested, firm, pesticide-free red tomatoes grown with vermicompost and drip irrigation.',
        images: ['https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80'],
        pricePerKg: 32,
        availableQuantity: 450,
        unit: 'kg',
        quality: 'Grade A',
        isOrganic: true,
        village: 'Shankarpally',
        district: 'Rangareddy',
        state: 'Telangana',
        farmerContact: { phone: farmer1.mobile, showPhone: true, whatsappConsent: true },
        deal: {
          isDeal: true,
          dealType: 'Daily Deal',
          originalPrice: 40,
          discountedPrice: 32,
          discountPercentage: 20,
          dealQuantity: 150,
          expiryDate: tomorrow,
          isActive: true,
        },
        ratingsAverage: 4.8,
        ratingsCount: 14,
      },
      {
        farmer: farmer1._id,
        name: 'Nizamabad Organic Turmeric Powder & Fingers',
        category: catMap['Spices'],
        categoryName: 'Spices',
        description: 'High-curcumin sun-dried turmeric harvested directly from our Shankarpally & Nizamabad plots.',
        images: ['https://images.unsplash.com/photo-1615485500704-8e990f9900f7?auto=format&fit=crop&w=800&q=80'],
        pricePerKg: 165,
        availableQuantity: 280,
        unit: 'kg',
        quality: 'Export Quality',
        isOrganic: true,
        village: 'Shankarpally',
        district: 'Rangareddy',
        state: 'Telangana',
        farmerContact: { phone: farmer1.mobile, showPhone: true, whatsappConsent: true },
        deal: {
          isDeal: true,
          dealType: 'Weekly Deal',
          originalPrice: 195,
          discountedPrice: 165,
          discountPercentage: 15,
          dealQuantity: 100,
          expiryDate: nextWeek,
          isActive: true,
        },
        ratingsAverage: 4.9,
        ratingsCount: 22,
      },
      {
        farmer: farmer2._id,
        name: 'Banganapalli Orchard Mangoes (Bulk & Retail)',
        category: catMap['Fruits'],
        categoryName: 'Fruits',
        description: 'Naturally ripened carbide-free Banganapalli mangoes ideal for retail families and cold-pressed juice businesses.',
        images: ['https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=800&q=80'],
        pricePerKg: 68,
        availableQuantity: 800,
        unit: 'kg',
        quality: 'Grade A',
        isOrganic: true,
        village: 'Nuzvid',
        district: 'Krishna',
        state: 'Andhra Pradesh',
        farmerContact: { phone: farmer2.mobile, showPhone: true, whatsappConsent: true },
        deal: {
          isDeal: true,
          dealType: 'Bulk Purchase',
          originalPrice: 85,
          discountedPrice: 68,
          discountPercentage: 20,
          dealQuantity: 500,
          expiryDate: nextWeek,
          isActive: true,
        },
        ratingsAverage: 4.7,
        ratingsCount: 19,
      },
      {
        farmer: farmer1._id,
        name: 'Aged Sona Masoori Raw Rice',
        category: catMap['Grains'],
        categoryName: 'Grains',
        description: '12-month aged aromatic Sona Masoori rice milled cleanly with zero artificial polishing.',
        images: ['https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80'],
        pricePerKg: 58,
        availableQuantity: 1200,
        unit: 'kg',
        quality: 'Grade A',
        isOrganic: false,
        village: 'Shankarpally',
        district: 'Rangareddy',
        state: 'Telangana',
        farmerContact: { phone: farmer1.mobile, showPhone: true, whatsappConsent: true },
        ratingsAverage: 4.6,
        ratingsCount: 11,
      },
      {
        farmer: farmer2._id,
        name: 'Unpolished Foxtail Millet (Korra)',
        category: catMap['Millets'],
        categoryName: 'Millets',
        description: 'Rich in dietary fiber and minerals, stone-cleaned and naturally dried in Krishna district.',
        images: ['https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=800&q=80'],
        pricePerKg: 82,
        availableQuantity: 350,
        unit: 'kg',
        quality: 'Export Quality',
        isOrganic: true,
        village: 'Nuzvid',
        district: 'Krishna',
        state: 'Andhra Pradesh',
        farmerContact: { phone: farmer2.mobile, showPhone: true, whatsappConsent: true },
        ratingsAverage: 4.9,
        ratingsCount: 9,
      },
      {
        farmer: farmer1._id,
        name: 'Fresh Red Onions (Nashik Variety)',
        category: catMap['Vegetables'],
        categoryName: 'Vegetables',
        description: 'Cured medium-large pungent red onions suitable for long kitchen and wholesale storage.',
        images: ['https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=800&q=80'],
        pricePerKg: 34,
        availableQuantity: 900,
        unit: 'kg',
        quality: 'Grade A',
        isOrganic: false,
        village: 'Shankarpally',
        district: 'Rangareddy',
        state: 'Telangana',
        farmerContact: { phone: farmer1.mobile, showPhone: true, whatsappConsent: true },
        ratingsAverage: 4.5,
        ratingsCount: 7,
      },
    ]);
  }

  // 4. Seed Land Listings
  const landCount = await LandListing.countDocuments();
  if (landCount === 0 && landowner1) {
    await LandListing.insertMany([
      {
        landowner: landowner1._id,
        title: '10 Acres Fertile Red Loam Farm with Dual Borewells',
        images: ['https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=80'],
        location: 'NH-65 Link Road, Zaheerabad',
        village: 'Zaheerabad',
        district: 'Sangareddy',
        state: 'Telangana',
        coordinates: { lat: 17.6815, lng: 77.6074 },
        totalAcreage: 10,
        soilType: 'Red Soil',
        waterAvailability: 'Abundant',
        irrigationFacilities: '2 Borewells + Drip Irrigation Lines Installed',
        electricityAvailability: true,
        roadAccessibility: 'Tar Road Direct Access for Tractors & Trucks',
        suitableCrops: ['Vegetables', 'Turmeric', 'Ginger', 'Pulses', 'Millets'],
        leaseDuration: '3 Years (Renewable)',
        rentalPrice: 24000,
        rentalPeriodUnit: 'per year',
        additionalInfo: 'Fenced perimeter with small storage shed and 3-phase agricultural power supply.',
        status: 'Available',
      },
      {
        landowner: landowner1._id,
        title: '8 Acres Black Cotton Soil Irrigated Agricultural Plot',
        images: ['https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=900&q=80'],
        location: 'Siddipet Canal Belt',
        village: 'Gajwel',
        district: 'Siddipet',
        state: 'Telangana',
        coordinates: { lat: 17.8505, lng: 78.6808 },
        totalAcreage: 8,
        soilType: 'Black Cotton',
        waterAvailability: 'Good',
        irrigationFacilities: 'Canal Water + 1 Open Well',
        electricityAvailability: true,
        roadAccessibility: 'Gravel & Paved Panchayat Road',
        suitableCrops: ['Paddy', 'Cotton', 'Bengal Gram', 'Maize'],
        leaseDuration: '2 Years',
        rentalPrice: 28000,
        rentalPeriodUnit: 'per year',
        additionalInfo: 'Soil health card tested with rich organic carbon.',
        status: 'Available',
      },
    ]);
  }

  // 5. Seed Market Prices
  const marketCount = await MarketPrice.countDocuments();
  if (marketCount === 0) {
    await MarketPrice.insertMany(MARKET_PRICE_SEED);
  }

  // 6. Seed Announcements
  const announcementCount = await AgriculturalAnnouncement.countDocuments();
  if (announcementCount === 0 && adminUser) {
    await AgriculturalAnnouncement.insertMany([
      {
        title: 'Kharif Soil Health Card & Drip Subsidy Reminder',
        content:
          'Farmers planning Kharif horticulture or vegetable cultivation can check district horticulture office eligibility for micro-irrigation subsidies and get free soil testing at local Krishi Vigyan Kendras.',
        category: 'Subsidy & Scheme',
        targetStates: ['Telangana', 'Andhra Pradesh', 'Maharashtra'],
        targetCrops: ['Tomato', 'Turmeric', 'Paddy'],
        priority: 'Important',
        publishedBy: adminUser._id,
      },
      {
        title: 'Pre-Monsoon Drainage & Safe Storage Advisory',
        content:
          'Ensure field bunds and drainage outlets are cleared prior to heavy rainfall events and store harvested grains in moisture-proof bags above ground level.',
        category: 'Weather Advisory',
        targetStates: ['All States'],
        targetCrops: ['Paddy', 'Maize', 'Pulses'],
        priority: 'Normal',
        publishedBy: adminUser._id,
      },
    ]);
  }

  console.log('AgriTech database seed check completed.');
};

if (require.main === module) {
  connectDB()
    .then(() => seedDatabase())
    .then(() => {
      console.log('Seed script finished successfully.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}

module.exports = { seedDatabase };
