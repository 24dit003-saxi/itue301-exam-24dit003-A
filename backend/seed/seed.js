const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');

const HUBS = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Surat Ring Road Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: true,
  },
  {
    name: 'Vadodara Alkapuri Hub',
    city: 'Vadodara',
    pincode: '390007',
    isOperational: true,
  },
  {
    name: 'Rajkot Maintenance Hub',
    city: 'Rajkot',
    pincode: '360001',
    isOperational: false,
  },
];

async function seed() {
  try {
    await connectDB();

    for (const hubData of HUBS) {
      await Hub.findOneAndUpdate(
        { pincode: hubData.pincode, name: hubData.name },
        { $set: hubData },
        { upsert: true, new: true, runValidators: true }
      );
    }

    const customerPassword = await bcrypt.hash('customer123', 10);
    await Customer.findOneAndUpdate(
      { email: 'sakshi@swiftparcel.in' },
      {
        $setOnInsert: {
          name: 'Sakshi Bechara',
          email: 'sakshi@swiftparcel.in',
          password: customerPassword,
          phone: '9876543210',
          role: 'customer',
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    const agentPassword = await bcrypt.hash('agent123', 10);
    await Customer.findOneAndUpdate(
      { email: 'agent@swiftparcel.in' },
      {
        $setOnInsert: {
          name: 'SwiftParcel Delivery Agent',
          email: 'agent@swiftparcel.in',
          password: agentPassword,
          phone: '9876501234',
          role: 'agent',
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    const hubCount = await Hub.countDocuments();
    const userCount = await Customer.countDocuments();
    console.log(`Seed complete: ${hubCount} hubs, ${userCount} users.`);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
