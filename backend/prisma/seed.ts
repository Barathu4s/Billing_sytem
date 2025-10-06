import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seeding...');

  // Clear existing data first
  console.log(' Clearing existing data...');
  await prisma.billDetail.deleteMany();
  await prisma.billHeader.deleteMany();
  await prisma.itemMaster.deleteMany();
  await prisma.customerMaster.deleteMany();

  // Create sample customers (10 customers as requested)
  console.log(' Creating customers...');
  const customers = await Promise.all([
    prisma.customerMaster.create({
      data: {
        customerName: 'Gopi',
        address: 'SS Colony, Near Bus Stand',
        state: 'Tamil Nadu',
        city: 'Thanjavur',
        phoneNumber: '+91 9876543210',
        creditLimit: 50000.00,
        creditAmount: 0.00,
      },
    }),
    prisma.customerMaster.create({
      data: {
        customerName: 'Rajesh Kumar',
        address: '123 Main Street, Anna Nagar',
        state: 'Tamil Nadu',
        city: 'Chennai',
        phoneNumber: '+91 9876543211',
        creditLimit: 75000.00,
        creditAmount: 15000.00,
      },
    }),
    prisma.customerMaster.create({
      data: {
        customerName: 'Priya Sharma',
        address: '456 Park Avenue, T Nagar',
        state: 'Tamil Nadu',
        city: 'Chennai',
        phoneNumber: '+91 9876543212',
        creditLimit: 100000.00,
        creditAmount: 25000.00,
      },
    }),
    prisma.customerMaster.create({
      data: {
        customerName: 'Suresh Babu',
        address: '789 Gandhi Road, Kumbakonam',
        state: 'Tamil Nadu',
        city: 'Kumbakonam',
        phoneNumber: '+91 9876543213',
        creditLimit: 30000.00,
        creditAmount: 5000.00,
      },
    }),
    prisma.customerMaster.create({
      data: {
        customerName: 'Lakshmi Devi',
        address: '321 Temple Street, Trichy',
        state: 'Tamil Nadu',
        city: 'Trichy',
        phoneNumber: '+91 9876543214',
        creditLimit: 60000.00,
        creditAmount: 10000.00,
      },
    }),
    prisma.customerMaster.create({
      data: {
        customerName: 'Arun Kumar',
        address: '456 Nehru Street, Madurai',
        state: 'Tamil Nadu',
        city: 'Madurai',
        phoneNumber: '+91 9876543215',
        creditLimit: 80000.00,
        creditAmount: 20000.00,
      },
    }),
    prisma.customerMaster.create({
      data: {
        customerName: 'Meera Sundaram',
        address: '789 Kamaraj Road, Coimbatore',
        state: 'Tamil Nadu',
        city: 'Coimbatore',
        phoneNumber: '+91 9876543216',
        creditLimit: 120000.00,
        creditAmount: 30000.00,
      },
    }),
    prisma.customerMaster.create({
      data: {
        customerName: 'Vikram Singh',
        address: '321 MG Road, Salem',
        state: 'Tamil Nadu',
        city: 'Salem',
        phoneNumber: '+91 9876543217',
        creditLimit: 45000.00,
        creditAmount: 8000.00,
      },
    }),
    prisma.customerMaster.create({
      data: {
        customerName: 'Deepa Rani',
        address: '654 Velachery Road, Chennai',
        state: 'Tamil Nadu',
        city: 'Chennai',
        phoneNumber: '+91 9876543218',
        creditLimit: 90000.00,
        creditAmount: 12000.00,
      },
    }),
    prisma.customerMaster.create({
      data: {
        customerName: 'Karthik Rajan',
        address: '987 Periyar Nagar, Erode',
        state: 'Tamil Nadu',
        city: 'Erode',
        phoneNumber: '+91 9876543219',
        creditLimit: 55000.00,
        creditAmount: 15000.00,
      },
    }),
  ]);

  console.log(`✅ Created ${customers.length} customers`);

  console.log('Creating items...');
  const items = await Promise.all([
    prisma.itemMaster.create({
      data: {
        itemCode: 'CPU1',
        itemName: 'Center Processing Unit',
        stock: 50,
        gstPercent: 18.00,
        rate: 3500.00,
      },
    }),
    prisma.itemMaster.create({
      data: {
        itemCode: 'RAM8',
        itemName: '8GB DDR4 RAM',
        stock: 100,
        gstPercent: 18.00,
        rate: 2500.00,
      },
    }),
    prisma.itemMaster.create({
      data: {
        itemCode: 'HDD1TB',
        itemName: '1TB Hard Disk Drive',
        stock: 75,
        gstPercent: 18.00,
        rate: 4500.00,
      },
    }),
    prisma.itemMaster.create({
      data: {
        itemCode: 'SSD256',
        itemName: '256GB SSD',
        stock: 60,
        gstPercent: 18.00,
        rate: 3200.00,
      },
    }),
    prisma.itemMaster.create({
      data: {
        itemCode: 'MB01',
        itemName: 'Motherboard ATX',
        stock: 40,
        gstPercent: 18.00,
        rate: 5500.00,
      },
    }),
    prisma.itemMaster.create({
      data: {
        itemCode: 'GPU1',
        itemName: 'Graphics Card 4GB',
        stock: 25,
        gstPercent: 18.00,
        rate: 15000.00,
      },
    }),
    prisma.itemMaster.create({
      data: {
        itemCode: 'PSU500',
        itemName: '500W Power Supply',
        stock: 80,
        gstPercent: 18.00,
        rate: 2800.00,
      },
    }),
    prisma.itemMaster.create({
      data: {
        itemCode: 'KB01',
        itemName: 'Wireless Keyboard',
        stock: 120,
        gstPercent: 18.00,
        rate: 1200.00,
      },
    }),
    prisma.itemMaster.create({
      data: {
        itemCode: 'MS01',
        itemName: 'Optical Mouse',
        stock: 150,
        gstPercent: 18.00,
        rate: 800.00,
      },
    }),
    prisma.itemMaster.create({
      data: {
        itemCode: 'MON24',
        itemName: '24 inch LED Monitor',
        stock: 35,
        gstPercent: 18.00,
        rate: 12000.00,
      },
    }),
    prisma.itemMaster.create({
      data: {
        itemCode: 'SPK01',
        itemName: '2.1 Speaker System',
        stock: 45,
        gstPercent: 18.00,
        rate: 1800.00,
      },
    }),
    prisma.itemMaster.create({
      data: {
        itemCode: 'CAB01',
        itemName: 'ATX Cabinet',
        stock: 30,
        gstPercent: 18.00,
        rate: 2200.00,
      },
    }),
  ]);

  console.log(` Created ${items.length} items`);

  console.log(' Database seeding completed successfully!');
  console.log(`   • ${customers.length} customers created`);
  console.log(`   • ${items.length} items created`);
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    throw e;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });