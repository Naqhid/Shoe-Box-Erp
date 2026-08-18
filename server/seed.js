import dotenv from 'dotenv';
import mysql from 'mysql2/promise';

dotenv.config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
};

async function seed() {
  const pool = await mysql.createPool(dbConfig);

  try {
    console.log('Seeding sample data...');

    // Customers
    const [c1] = await pool.execute(
      'INSERT INTO Customers (CustomerCode, CustomerName, Address, Phone, ContactPerson) VALUES (?, ?, ?, ?, ?)',
      ['CUST001', 'Acme Corp', '123 Acme St', '0123456789', 'Alice']
    );
    const customerId1 = c1.insertId;

    const [c2] = await pool.execute(
      'INSERT INTO Customers (CustomerCode, CustomerName, Address, Phone, ContactPerson) VALUES (?, ?, ?, ?, ?)',
      ['CUST002', 'Beta Ltd', '456 Beta Ave', '0987654321', 'Bob']
    );
    const customerId2 = c2.insertId;

    // Suppliers
    const [s1] = await pool.execute(
      'INSERT INTO Suppliers (SupplierCode, SupplierName, Address, Phone, ContactPerson) VALUES (?, ?, ?, ?, ?)',
      ['SUPP001', 'Paper Supplies Co', '1 Paper Rd', '0111222333', 'Carol']
    );
    const supplierId1 = s1.insertId;

    // Paper
    const [p1] = await pool.execute(
      'INSERT INTO PaperMasters (PaperCode, PaperName, WidthCM, SheetLengthCM, GSM, Colour, StockType, FSC, SupplierId, Category) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      ['PAPER001', 'Glossy Paper', '21', '29.7', 120, 'White', 'Roll', 0, supplierId1, 'Packaging']
    );
    const paperId1 = p1.insertId;

    // Box
    const [b1] = await pool.execute(
      'INSERT INTO BoxMasters (BoxCode, BoxName, Size, CutSize, LengthMM, WidthMM, HeightMM, BoxType, CustomerId, PaperId, BoxSizeNo, Quantity) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      ['BOX001', 'Standard Box', 'Small', 'Cut1', 200, 150, 100, 'Top', customerId1, paperId1, '200x150x100-mm', 100]
    );
    const boxId1 = b1.insertId;

    // Material
    await pool.execute(
      'INSERT INTO MaterialMasters (MaterialCode, MaterialName, MaterialType, Unit, FSC, ReorderLevel) VALUES (?, ?, ?, ?, ?, ?)',
      ['MAT001', 'Corrugated Board', 'Paper', 'kg', 0, 10]
    );

    // Reel
    await pool.execute(
      'INSERT INTO ReelMasters (ReelNo, PaperId, GSM, ARKg, CurrentBalKg, CurrentBalReel, BillNo, BillNoDate, FSC, ReelSize, WidthCM, LengthCM, StockType, QuantityKg) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      ['REEL001', paperId1, 120, 10.5, 100.0, 1, 'BILL001', '2026-08-18', 'Non-FSC', '80cm', 80, 200, 'White', 100]
    );

    // Order
    await pool.execute(
      'INSERT INTO OrderDetails (CustomerId, BoxId, Brand, BoxSize, Material, OrderStatus, PODate, PONo, OrderQty, Quantity, Price, DueDate) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [customerId1, boxId1, 'AcmeBrand', 'Small', 'Corrugated Board', 'Pending', '2026-08-18', 'PO1001', 500, 500, 12.5, '2026-09-01']
    );

    console.log('Seeding completed.');
  } catch (err) {
    console.error('Seeding error:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

seed();
