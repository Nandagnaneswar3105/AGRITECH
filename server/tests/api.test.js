/**
 * AgriTech Comprehensive End-to-End API Integration Test Suite
 * Tests all major modules against a live MongoDB database and Express server.
 */
const assert = require('assert');
const http = require('http');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const { seedDatabase } = require('../utils/seedData');
const { createApp } = require('../server');

let server;
let baseUrl;

const request = async (method, path, { token = null, body = null } = {}) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, data };
};

const runTests = async () => {
  await connectDB();
  await seedDatabase();

  const app = createApp();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}/api`;
  console.log(`\nRunning AgriTech API Tests on ${baseUrl}\n`);

  const ts = Date.now();
  const farmerEmail = `testfarmer_${ts}@agritech.in`;
  const customerEmail = `testcustomer_${ts}@agritech.in`;
  const landownerEmail = `testland_${ts}@agritech.in`;

  let farmerToken, customerToken, landownerToken, adminToken;
  let createdProductId, createdLandId, createdOrderId;

  // 1. User Registration & Block Admin Self-Registration
  const adminRegAttempt = await request('POST', '/auth/register', {
    body: {
      fullName: 'Hacker',
      email: `badadmin_${ts}@agritech.in`,
      mobile: '9876543219',
      password: 'Password@123',
      confirmPassword: 'Password@123',
      role: 'admin',
      state: 'Telangana',
      district: 'Hyderabad',
      address: 'Test',
    },
  });
  assert.strictEqual(adminRegAttempt.status, 400, 'Should block admin self-registration');
  console.log('✓ 1a. Admin self-registration blocked (400)');

  const farmerReg = await request('POST', '/auth/register', {
    body: {
      fullName: 'Test Farmer',
      email: farmerEmail,
      mobile: '9848099887',
      password: 'Password@123',
      confirmPassword: 'Password@123',
      role: 'farmer',
      state: 'Telangana',
      district: 'Warangal',
      village: 'Hanamkonda',
      address: 'Farm Plot 9',
      farmName: 'Test Green Farm',
      farmingExperience: 6,
      landArea: 5,
      mainCrops: 'Tomato, Paddy',
      farmingType: 'Organic',
    },
  });
  assert.strictEqual(farmerReg.status, 201, 'Farmer registration should succeed');
  farmerToken = farmerReg.data.token;
  console.log('✓ 1b. Farmer Registration passed');

  const custReg = await request('POST', '/auth/register', {
    body: {
      fullName: 'Test Customer',
      email: customerEmail,
      mobile: '9848099888',
      password: 'Password@123',
      confirmPassword: 'Password@123',
      role: 'customer',
      state: 'Telangana',
      district: 'Hyderabad',
      address: 'Road No 10, Jubilee Hills',
    },
  });
  assert.strictEqual(custReg.status, 201);
  customerToken = custReg.data.token;

  const landReg = await request('POST', '/auth/register', {
    body: {
      fullName: 'Test Landowner',
      email: landownerEmail,
      mobile: '9848099889',
      password: 'Password@123',
      confirmPassword: 'Password@123',
      role: 'landowner',
      state: 'Telangana',
      district: 'Sangareddy',
      address: 'Survey 202',
      landOwnershipDetails: 'Passbook Verified',
      availableLandArea: 12,
    },
  });
  assert.strictEqual(landReg.status, 201);
  landownerToken = landReg.data.token;
  console.log('✓ 1c. Customer & Landowner Registration passed');

  // 2. User Login (Admin seeded account)
  const adminLogin = await request('POST', '/auth/login', {
    body: { email: 'admin@agritech.in', password: 'Admin@12345' },
  });
  assert.strictEqual(adminLogin.status, 200);
  adminToken = adminLogin.data.token;
  console.log('✓ 2. User Login (Admin) passed');

  // 3. Role-Based Access Control
  const customerAdminAttempt = await request('GET', '/admin/stats', { token: customerToken });
  assert.strictEqual(customerAdminAttempt.status, 403, 'Customer must be denied admin stats');

  const customerCreateProdAttempt = await request('POST', '/products', {
    token: customerToken,
    body: { name: 'Illegal', categoryName: 'Vegetables', description: 'X', pricePerKg: 10, availableQuantity: 5, district: 'Hyd', state: 'TS' },
  });
  assert.strictEqual(customerCreateProdAttempt.status, 403, 'Customer cannot list farm products');
  console.log('✓ 3. Role-Based Access Control enforced');

  // 4. Farmer Product Creation
  const createProd = await request('POST', '/products', {
    token: farmerToken,
    body: {
      name: 'Test Fresh Tomatoes',
      categoryName: 'Vegetables',
      description: 'Farm fresh organic test tomatoes',
      pricePerKg: 40,
      availableQuantity: 100,
      unit: 'kg',
      quality: 'Grade A',
      isOrganic: true,
      district: 'Warangal',
      state: 'Telangana',
    },
  });
  assert.strictEqual(createProd.status, 201);
  createdProductId = createProd.data.product._id;
  console.log('✓ 4. Farmer Product Creation passed');

  // 5. Product Editing
  const editProd = await request('PUT', `/products/${createdProductId}`, {
    token: farmerToken,
    body: { pricePerKg: 35, availableQuantity: 90 },
  });
  assert.strictEqual(editProd.status, 200);
  assert.strictEqual(editProd.data.product.pricePerKg, 35);
  console.log('✓ 5. Product Editing passed');

  // 7. Marketplace Search
  const searchProd = await request('GET', '/products?search=Test%20Fresh%20Tomatoes');
  assert.strictEqual(searchProd.status, 200);
  assert(searchProd.data.products.length >= 1, 'Search should find created product');
  console.log('✓ 7. Marketplace Search passed');

  // 8. Shopping Cart
  const addCart = await request('POST', '/cart/add', {
    token: customerToken,
    body: { productId: createdProductId, quantity: 5 },
  });
  assert.strictEqual(addCart.status, 200);
  assert.strictEqual(addCart.data.cart.items[0].quantity, 5);
  console.log('✓ 8. Shopping Cart passed');

  // 9. Order Placement
  const placeOrd = await request('POST', '/orders', {
    token: customerToken,
    body: {
      paymentMethod: 'Razorpay',
      deliveryAddress: {
        fullName: 'Test Customer',
        mobile: '9848099888',
        addressLine: 'Road 10',
        district: 'Hyderabad',
        state: 'Telangana',
        pincode: '500033',
      },
    },
  });
  assert.strictEqual(placeOrd.status, 201);
  createdOrderId = placeOrd.data.order._id;
  console.log('✓ 9. Order Placement passed');

  // 10 & 11. Razorpay Config, Payment Verification, Refund & Atomic Stock Management
  const rzpConfig = await request('GET', '/payments/config');
  assert.strictEqual(rzpConfig.status, 200);
  assert(rzpConfig.data.mode, 'Razorpay config should return active mode');

  const rzpOrder = await request('POST', '/payments/create-order', {
    token: customerToken,
    body: { orderId: createdOrderId, method: 'Razorpay' },
  });
  assert.strictEqual(rzpOrder.status, 200);

  const verifyPay = await request('POST', '/payments/verify', {
    token: customerToken,
    body: {
      orderId: createdOrderId,
      razorpayOrderId: rzpOrder.data.razorpayOrderId,
      simulateSandboxSuccess: true,
    },
  });
  assert.strictEqual(verifyPay.status, 200);
  assert.strictEqual(verifyPay.data.order.paymentStatus, 'Paid');
  assert.strictEqual(verifyPay.data.order.orderStatus, 'Order Confirmed');

  const prodAfterOrder = await request('GET', `/products/${createdProductId}`);
  assert.strictEqual(prodAfterOrder.data.product.availableQuantity, 85, 'Stock must reduce from 90 to 85');

  const refundRes = await request('POST', '/payments/refund', {
    token: adminToken,
    body: { orderId: createdOrderId },
  });
  assert.strictEqual(refundRes.status, 200);
  assert(refundRes.data.refundId, 'Refund should return a refundId');
  console.log('✓ 10 & 11. Razorpay Config, Payment Verification, Refund & Stock Management passed');

  // 12 & 13. Land Listing & Lease Requests
  const createLand = await request('POST', '/lands', {
    token: landownerToken,
    body: {
      title: 'Test 5 Acres Fertile Plot',
      location: 'Zaheerabad Highway',
      district: 'Sangareddy',
      state: 'Telangana',
      totalAcreage: 5,
      soilType: 'Red Soil',
      waterAvailability: 'Good',
      irrigationFacilities: 'Borewell',
      leaseDuration: '2 Years',
      rentalPrice: 20000,
    },
  });
  assert.strictEqual(createLand.status, 201);
  createdLandId = createLand.data.land._id;

  const submitLease = await request('POST', '/lands/lease-requests', {
    token: farmerToken,
    body: {
      landListingId: createdLandId,
      proposedDuration: '2 Years',
      intendedCrops: 'Vegetables',
      message: 'Interested in leasing for organic vegetables.',
    },
  });
  assert.strictEqual(submitLease.status, 201);
  console.log('✓ 12 & 13. Land Listing & Lease Requests passed');

  // 14. Crop Disease Analysis
  const cropAI = await request('POST', '/ai/crop-disease', {
    token: farmerToken,
    body: {
      cropName: 'Tomato',
      symptomsDescription: 'Dark brown spots on lower leaves with yellowing edges',
    },
  });
  assert.strictEqual(cropAI.status, 200);
  assert(cropAI.data.diagnosis.result.possibleDisease);
  console.log('✓ 14. Crop Disease Analysis passed');

  // 15. Animal Health Assistance
  const animalAI = await request('POST', '/ai/animal-health', {
    token: farmerToken,
    body: {
      animalType: 'Cow',
      animalAge: '5 years',
      symptomsDescription: 'Reduced appetite and mild fever',
      symptomDuration: '1 day',
    },
  });
  assert.strictEqual(animalAI.status, 200);
  assert(animalAI.data.diagnosis.result.veterinaryConsultationAdvice);
  console.log('✓ 15. Animal Health Assistance passed');

  // 16. Weather API
  const weatherRes = await request('GET', '/weather?state=Telangana&district=Hyderabad');
  assert.strictEqual(weatherRes.status, 200);
  assert(Array.isArray(weatherRes.data.weather.forecast));
  console.log('✓ 16. Weather API passed');

  // 17. Market Price Integration
  const marketRes = await request('GET', '/market/prices?cropName=Tomato');
  assert.strictEqual(marketRes.status, 200);
  assert(marketRes.data.prices.length >= 1);
  console.log('✓ 17. Market Price Integration passed');

  // 18. Complaint Submission
  const compRes = await request('POST', '/complaints', {
    token: customerToken,
    body: {
      category: 'Delivery Issues',
      subject: 'Package delay test',
      description: 'Testing complaint tracking workflow',
    },
  });
  assert.strictEqual(compRes.status, 201);
  console.log('✓ 18. Complaint Submission passed');

  // 19. Admin Dashboard
  const adminStats = await request('GET', '/admin/stats', { token: adminToken });
  assert.strictEqual(adminStats.status, 200);
  assert(adminStats.data.stats.totalUsers >= 1);
  console.log('✓ 19. Admin Dashboard API passed');

  // 6. Product & Land Test Cleanup
  const delProd = await request('DELETE', `/products/${createdProductId}`, { token: farmerToken });
  assert.strictEqual(delProd.status, 200);
  await request('DELETE', `/lands/${createdLandId}`, { token: landownerToken });
  console.log('✓ 6. Product Deletion & Test Cleanup passed');

  console.log('\nALL BACKEND API INTEGRATION TESTS PASSED SUCCESSFULLY!\n');
};

runTests()
  .catch((err) => {
    console.error('TEST FAILURE:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (server) server.close();
    await mongoose.connection.close();
  });
