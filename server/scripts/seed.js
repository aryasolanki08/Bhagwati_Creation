const bcrypt = require('bcryptjs');
const { pool } = require('../config/database');

async function seed() {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    console.log('🌱 Seeding database...');
    
    // Create admin user
    const adminPassword = await bcrypt.hash('Admin@123', 10);
    const adminResult = await client.query(
      `INSERT INTO users (email, password_hash, full_name, role, phone)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING
       RETURNING id`,
      ['admin@bhagwati.com', adminPassword, 'Admin User', 'admin', '9876543210']
    );
    
    // Create staff user
    const staffPassword = await bcrypt.hash('Staff@123', 10);
    const staffResult = await client.query(
      `INSERT INTO users (email, password_hash, full_name, role, phone)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email) DO NOTHING
       RETURNING id`,
      ['staff@bhagwati.com', staffPassword, 'Staff User', 'staff', '9876543211']
    );
    
    const adminId = adminResult.rows[0]?.id || 1;
    
    // Create sample companies
    const companies = [
      {
        name: 'ABC Paper Industries',
        contact_person: 'Rajesh Kumar',
        phone: '9876543212',
        email: 'rajesh@abcpaper.com',
        address: '123 Industrial Area, Mumbai, Maharashtra - 400001',
        gst_number: '27AABCU9603R1ZM',
        notes: 'Regular customer, monthly billing'
      },
      {
        name: 'XYZ Packaging Ltd',
        contact_person: 'Priya Sharma',
        phone: '9876543213',
        email: 'priya@xyzpack.com',
        address: '456 Business Park, Delhi - 110001',
        gst_number: '07AABCX1234F1Z5',
        notes: 'Bulk orders, quarterly payment'
      },
      {
        name: 'Modern Print Solutions',
        contact_person: 'Amit Patel',
        phone: '9876543214',
        email: 'amit@modernprint.com',
        address: '789 Tech Hub, Bangalore, Karnataka - 560001',
        gst_number: '29AABCM5678G1Z3',
        notes: 'New customer, weekly deliveries'
      }
    ];
    
    for (const company of companies) {
      const companyResult = await client.query(
        `INSERT INTO companies (name, contact_person, phone, email, address, gst_number, notes, created_by)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING id`,
        [company.name, company.contact_person, company.phone, company.email, 
         company.address, company.gst_number, company.notes, adminId]
      );
      
      const companyId = companyResult.rows[0].id;
      
      // Create spool sizes for each company
      const spoolSizes = [
        { label: '29 x 45', price: 125.00, description: 'Standard size for receipts' },
        { label: '57 x 40', price: 185.00, description: 'Medium size for billing' },
        { label: '80 x 80', price: 245.00, description: 'Large size for invoices' },
        { label: '76 x 50', price: 210.00, description: 'Custom size' }
      ];
      
      for (const size of spoolSizes) {
        const sizeResult = await client.query(
          `INSERT INTO spool_sizes (company_id, size_label, unit_price, description, created_by)
           VALUES ($1, $2, $3, $4, $5)
           RETURNING id`,
          [companyId, size.label, size.price, size.description, adminId]
        );
        
        // Create sample deliveries
        if (Math.random() > 0.5) {
          const quantity = Math.floor(Math.random() * 100) + 50;
          const challanNumber = await client.query('SELECT generate_challan_number()');
          
          await client.query(
            `INSERT INTO deliveries 
             (company_id, spool_size_id, challan_number, quantity, unit_price, total_amount, 
              delivery_date, is_delivered, notes, created_by)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
            [
              companyId,
              sizeResult.rows[0].id,
              challanNumber.rows[0].generate_challan_number,
              quantity,
              size.price,
              quantity * size.price,
              new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              Math.random() > 0.3,
              'Sample delivery',
              adminId
            ]
          );
        }
      }
    }
    
    await client.query('COMMIT');
    console.log('✅ Database seeded successfully');
    console.log('\n📝 Default credentials:');
    console.log('Admin: admin@bhagwati.com / Admin@123');
    console.log('Staff: staff@bhagwati.com / Staff@123');
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Seeding failed:', error.message);
    throw error;
  } finally {
    client.release();
    process.exit(0);
  }
}

seed();
