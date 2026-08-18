import dotenv from 'dotenv';
import mysql from 'mysql2/promise';

dotenv.config();

const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_PORT = Number(process.env.DB_PORT || 3306);
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME = process.env.DB_NAME || 'shoebox';

const statements = [
`CREATE TABLE IF NOT EXISTS Customers (
  Id INT AUTO_INCREMENT PRIMARY KEY,
  CustomerCode VARCHAR(100), CustomerName VARCHAR(255), Address TEXT,
  Phone VARCHAR(50), ContactPerson VARCHAR(100), IsActive TINYINT(1) DEFAULT 1,
  CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB`,
`CREATE TABLE IF NOT EXISTS Suppliers (
  Id INT AUTO_INCREMENT PRIMARY KEY,
  SupplierCode VARCHAR(100), SupplierName VARCHAR(255), Address TEXT,
  Phone VARCHAR(50), ContactPerson VARCHAR(100), IsActive TINYINT(1) DEFAULT 1,
  CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB`,
`CREATE TABLE IF NOT EXISTS BoxMasters (
  Id INT AUTO_INCREMENT PRIMARY KEY,
  BoxCode VARCHAR(100), BoxName VARCHAR(255), Size VARCHAR(100), CutSize VARCHAR(100),
  LengthMM DECIMAL(10,2), WidthMM DECIMAL(10,2), HeightMM DECIMAL(10,2),
  BoxType VARCHAR(50), CustomerId INT, PaperId INT, PaperCategory VARCHAR(100),
  MaterialXId INT, BoxSizeNo VARCHAR(255), Quantity DECIMAL(18,2), ImagePath VARCHAR(255),
  IsActive TINYINT(1) DEFAULT 1, CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX (CustomerId), INDEX (PaperId), INDEX (MaterialXId)
) ENGINE=InnoDB`,
`CREATE TABLE IF NOT EXISTS PaperMasters (
  Id INT AUTO_INCREMENT PRIMARY KEY,
  PaperCode VARCHAR(100), PaperName VARCHAR(255), WidthCM DECIMAL(10,2), SheetLengthCM DECIMAL(10,2),
  GSM DECIMAL(10,2), StockType VARCHAR(100), FSC TINYINT(1) DEFAULT 0, SupplierId INT,
  Category VARCHAR(100), IsActive TINYINT(1) DEFAULT 1,
  CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, INDEX (SupplierId)
) ENGINE=InnoDB`,
`CREATE TABLE IF NOT EXISTS MaterialMasters (
  Id INT AUTO_INCREMENT PRIMARY KEY,
  MaterialCode VARCHAR(100), MaterialName VARCHAR(255), MaterialType VARCHAR(100),
  Unit VARCHAR(50), FSC TINYINT(1) DEFAULT 0, ReorderLevel INT, IsActive TINYINT(1) DEFAULT 1,
  CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB`,
`CREATE TABLE IF NOT EXISTS ReelMasters (
  Id INT AUTO_INCREMENT PRIMARY KEY,
  ReelNo VARCHAR(100), PaperId INT, GSM DECIMAL(10,2), ARKg DECIMAL(18,3),
  CurrentBalKg DECIMAL(18,3), CurrentBalReel INT, BillNo VARCHAR(100), BillNoDate DATE,
  FSC VARCHAR(20), ReelSize VARCHAR(100), WidthCM DECIMAL(10,2), LengthCM DECIMAL(10,2),
  StockType VARCHAR(50), QuantityKg DECIMAL(18,3), IsActive TINYINT(1) DEFAULT 1,
  CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, INDEX (PaperId)
) ENGINE=InnoDB`,
`CREATE TABLE IF NOT EXISTS OrderDetails (
  Id INT AUTO_INCREMENT PRIMARY KEY,
  CustomerId INT, BoxId INT, Brand VARCHAR(255), BoxSize VARCHAR(100), Material VARCHAR(100),
  OrderStatus VARCHAR(50), PODate DATE, PONo VARCHAR(50), OrderQty DECIMAL(18,2),
  DispatchDate DATE, InvoiceNo VARCHAR(50), DispatchQty DECIMAL(18,2),
  BalanceQty DECIMAL(18,2) GENERATED ALWAYS AS (COALESCE(OrderQty,0)-COALESCE(DispatchQty,0)) STORED,
  JobCode VARCHAR(100), PaperWidth VARCHAR(50), PaperColor VARCHAR(50), StockType VARCHAR(100),
  Quantity DECIMAL(18,2), Price DECIMAL(12,2), ImagePath VARCHAR(255), DueDate DATE,
  CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, INDEX (CustomerId), INDEX (BoxId)
) ENGINE=InnoDB`,
`CREATE TABLE IF NOT EXISTS FSCMaterials (
  Id INT AUTO_INCREMENT PRIMARY KEY, BillNoDate VARCHAR(100), GSM DECIMAL(10,2), ReelNo VARCHAR(50),
  ARKg DECIMAL(18,3), ConKgs DECIMAL(18,3), BalKg DECIMAL(18,3), BalInReel INT, MaterialDate DATE,
  BoxName VARCHAR(255), Size VARCHAR(100), CutSize VARCHAR(100), Qty DECIMAL(18,2), Kgs DECIMAL(18,3),
  TopValue VARCHAR(100), BottomValue VARCHAR(100), ReelId INT, BoxId INT, JobCode VARCHAR(100),
  PaperWidth VARCHAR(50), PaperColor VARCHAR(50), StockType VARCHAR(100), CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX (ReelId), INDEX (BoxId)
) ENGINE=InnoDB`,
`CREATE TABLE IF NOT EXISTS NonFSCMaterials (
  Id INT AUTO_INCREMENT PRIMARY KEY, BillNoDate VARCHAR(100), GSM DECIMAL(10,2), ReelNo VARCHAR(50),
  ARKg DECIMAL(18,3), ConKgs DECIMAL(18,3), BalKg DECIMAL(18,3), BalInReel INT, MaterialDate DATE,
  BoxName VARCHAR(255), Size VARCHAR(100), CutSize VARCHAR(100), Qty DECIMAL(18,2), Kgs DECIMAL(18,3),
  TopValue VARCHAR(100), BottomValue VARCHAR(100), ReelId INT, BoxId INT, JobCode VARCHAR(100),
  PaperWidth VARCHAR(50), PaperColor VARCHAR(50), StockType VARCHAR(100), CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX (ReelId), INDEX (BoxId)
) ENGINE=InnoDB`,
`CREATE TABLE IF NOT EXISTS SheetStocks (
  Id INT AUTO_INCREMENT PRIMARY KEY, BillNoDate VARCHAR(100), GSM DECIMAL(10,2), Bundle DECIMAL(18,2),
  PerReam DECIMAL(18,2), TotReam DECIMAL(18,2), PerBundleSheet DECIMAL(18,2), TotSheet DECIMAL(18,2),
  Kgs DECIMAL(18,3), ConKgs DECIMAL(18,3), BalKg DECIMAL(18,3), BalSheets DECIMAL(18,2), MaterialDate DATE,
  BoxName VARCHAR(255), Size VARCHAR(100), Qty DECIMAL(18,2), OutputKgs DECIMAL(18,3), TopBottom VARCHAR(100),
  PaperId INT, BoxId INT, CreatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX (PaperId), INDEX (BoxId)
) ENGINE=InnoDB`
];

const migrations = [
  `ALTER TABLE BoxMasters ADD COLUMN BoxType VARCHAR(50)`,
  `ALTER TABLE BoxMasters ADD COLUMN PaperId INT`,
  `ALTER TABLE BoxMasters ADD COLUMN PaperCategory VARCHAR(100)`,
  `ALTER TABLE BoxMasters ADD COLUMN MaterialXId INT`,
  `ALTER TABLE BoxMasters ADD COLUMN BoxSizeNo VARCHAR(255)`,
  `ALTER TABLE BoxMasters ADD COLUMN Quantity DECIMAL(18,2)`,
  `ALTER TABLE BoxMasters ADD COLUMN ImagePath VARCHAR(255)`,
  `ALTER TABLE PaperMasters ADD COLUMN Category VARCHAR(100)`,
  `ALTER TABLE PaperMasters DROP COLUMN Colour`,
  `ALTER TABLE ReelMasters ADD COLUMN BillNo VARCHAR(100)`,
  `ALTER TABLE ReelMasters ADD COLUMN BillNoDate DATE`,
  `ALTER TABLE ReelMasters ADD COLUMN FSC VARCHAR(20)`,
  `ALTER TABLE ReelMasters ADD COLUMN ReelSize VARCHAR(100)`,
  `ALTER TABLE ReelMasters ADD COLUMN WidthCM DECIMAL(10,2)`,
  `ALTER TABLE ReelMasters ADD COLUMN LengthCM DECIMAL(10,2)`,
  `ALTER TABLE ReelMasters ADD COLUMN StockType VARCHAR(50)`,
  `ALTER TABLE ReelMasters ADD COLUMN QuantityKg DECIMAL(18,3)`,
  `ALTER TABLE OrderDetails ADD COLUMN Quantity DECIMAL(18,2)`,
  `ALTER TABLE OrderDetails ADD COLUMN Price DECIMAL(12,2)`,
  `ALTER TABLE OrderDetails ADD COLUMN ImagePath VARCHAR(255)`,
  `ALTER TABLE OrderDetails ADD COLUMN DueDate DATE`,
  `ALTER TABLE SheetStocks ADD COLUMN PaperId INT`,
  `ALTER TABLE SheetStocks ADD COLUMN BoxId INT`
];

async function run() {
  const rootConn = await mysql.createConnection({
    host: DB_HOST, port: DB_PORT, user: DB_USER, password: DB_PASSWORD
  });
  try {
    await rootConn.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await rootConn.query(`USE \`${DB_NAME}\``);
    for (const sql of statements) await rootConn.query(sql);

    // Backward-compatible migrations for databases created by earlier versions.
    for (const sql of migrations) {
      try { await rootConn.query(sql); }
      catch (err) {
        if (![1060, 1091].includes(err.errno)) console.warn(`Migration skipped: ${sql} -> ${err.message}`);
      }
    }

    // Older versions called the field TopBottom. Preserve its data when upgrading.
    try { await rootConn.query(`UPDATE BoxMasters SET BoxType = TopBottom WHERE (BoxType IS NULL OR BoxType='') AND TopBottom IS NOT NULL`); } catch {}
    try { await rootConn.query(`ALTER TABLE BoxMasters DROP COLUMN TopBottom`); } catch {}
    console.log(`Database ${DB_NAME} is ready.`);
  } finally {
    await rootConn.end();
  }
}

run().catch(err => { console.error('Database initialization failed:', err); process.exit(1); });
