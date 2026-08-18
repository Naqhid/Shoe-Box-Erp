import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mysql from "mysql2/promise";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from 'url';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

/* =========================================================
   MySQL connection (mysql2 - promise pool)
   ========================================================= */

const dbConfig = {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    namedPlaceholders: false
};

let pool;

async function getPool() {
    if (!pool) {
        pool = mysql.createPool(dbConfig);
    }
    return pool;
}

function validateResource(name, body) {
    // basic validations per resource
    if (!body || typeof body !== 'object') return;

    const num = v => v === null || v === undefined || v === '' ? null : Number(v);

    if (name === 'boxes') {
        const l = num(body.LengthMM);
        const w = num(body.WidthMM);
        const h = num(body.HeightMM);
        const q = num(body.Quantity);
        if (l !== null && (isNaN(l) || l < 0)) throw Object.assign(new Error('LengthMM must be a non-negative number'), { status: 400 });
        if (w !== null && (isNaN(w) || w < 0)) throw Object.assign(new Error('WidthMM must be a non-negative number'), { status: 400 });
        if (h !== null && (isNaN(h) || h < 0)) throw Object.assign(new Error('HeightMM must be a non-negative number'), { status: 400 });
        if (q !== null && (isNaN(q) || q < 0)) throw Object.assign(new Error('Quantity must be a non-negative number'), { status: 400 });
        if (body.BoxType && !['Top', 'Bottom', 'Self Fold'].includes(body.BoxType)) throw Object.assign(new Error('BoxType must be Top, Bottom, or Self Fold'), { status: 400 });
    }

    if (name === 'orders') {
        const q = num(body.Quantity ?? body.OrderQty);
        const p = num(body.Price);
        if (q !== null && (isNaN(q) || q < 0)) throw Object.assign(new Error('Quantity must be a non-negative number'), { status: 400 });
        if (p !== null && (isNaN(p) || p < 0)) throw Object.assign(new Error('Price must be a non-negative number'), { status: 400 });
        if (body.DueDate) {
            const d = new Date(body.DueDate);
            if (isNaN(d)) throw Object.assign(new Error('DueDate is not a valid date'), { status: 400 });
        }
    }

    if (name === 'reels') {
        const g = num(body.GSM);
        const qk = num(body.QuantityKg);
        const w = num(body.WidthCM);
        const l = num(body.LengthCM);
        if (g !== null && (isNaN(g) || g < 0)) throw Object.assign(new Error('GSM must be a non-negative number'), { status: 400 });
        if (qk !== null && (isNaN(qk) || qk < 0)) throw Object.assign(new Error('QuantityKg must be a non-negative number'), { status: 400 });
        if (w !== null && (isNaN(w) || w < 0)) throw Object.assign(new Error('WidthCM must be a non-negative number'), { status: 400 });
        if (l !== null && (isNaN(l) || l < 0)) throw Object.assign(new Error('LengthCM must be a non-negative number'), { status: 400 });
        if (body.FSC && !['FSC', 'Non-FSC', 'Mixed'].includes(body.FSC)) throw Object.assign(new Error('FSC must be FSC, Non-FSC, or Mixed'), { status: 400 });
        if (body.StockType && !['White', 'Natural', 'Grey', 'Other'].includes(body.StockType)) throw Object.assign(new Error('StockType must be White, Natural, Grey, or Other'), { status: 400 });
    }

    if (name === 'sheetstock') {
        const gsm = num(body.GSM);
        const qty = num(body.Qty);
        if (gsm !== null && (isNaN(gsm) || gsm <= 0)) throw Object.assign(new Error('GSM must be a positive number'), { status: 400 });
        if (qty !== null && (isNaN(qty) || qty < 0)) throw Object.assign(new Error('Qty must be a non-negative number'), { status: 400 });
    }
}

// setup uploads
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadDir = path.join(__dirname, 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        cb(null, `${Date.now()}-${Math.random().toString(36).slice(2,8)}${ext}`);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const ok = ['image/jpeg', 'image/png'].includes(file.mimetype);
        if (!ok) return cb(new Error('Only JPG and PNG images are allowed.'));
        cb(null, true);
    }
});

app.post('/api/upload', (req, res) => {
    upload.single('file')(req, res, (err) => {
        if (err) return res.status(400).json({ error: err.message });
        if (!req.file) return res.status(400).json({ error: 'No file' });
        res.json({ path: `/api/uploads/${req.file.filename}` });
    });
});

app.use('/api/uploads', express.static(uploadDir));
app.use('/uploads', express.static(uploadDir));

/* =========================================================
   RESOURCE DEFINITIONS
   ========================================================= */

const resources = {

    /* =========================
       MASTER TABLES
       ========================= */

    customers: {
        table: "Customers",
        columns: [
            "CustomerCode",
            "CustomerName",
            "Address",
            "Phone",
            "ContactPerson",
            "IsActive"
        ]
    },

    suppliers: {
        table: "Suppliers",
        columns: [
            "SupplierCode",
            "SupplierName",
            "Address",
            "Phone",
            "ContactPerson",
            "IsActive"
        ]
    },

    boxes: {
        table: "BoxMasters",
        columns: [
            "BoxCode",
            "BoxName",
            "Size",
            "CutSize",
            "LengthMM",
            "WidthMM",
            "HeightMM",
            "BoxType",
            "CustomerId",
            "PaperId",
            "PaperCategory",
            "MaterialXId",
            "BoxSizeNo",
            "Quantity",
            "ImagePath",
            "IsActive"
        ]
    },

    papers: {
        table: "PaperMasters",
        columns: [
            "PaperCode",
            "PaperName",
            "WidthCM",
            "SheetLengthCM",
            "GSM",
            "Colour",
            "StockType",
            "FSC",
            "SupplierId",
            "Category",
            "IsActive"
        ]
    },

    materials: {
        table: "MaterialMasters",
        columns: [
            "MaterialCode",
            "MaterialName",
            "MaterialType",
            "Unit",
            "FSC",
            "ReorderLevel",
            "IsActive"
        ]
    },

    reels: {
        table: "ReelMasters",
        columns: [
            "ReelNo",
            "PaperId",
            "GSM",
            "ARKg",
            "CurrentBalKg",
            "CurrentBalReel",
            "BillNo",
            "BillNoDate",
            "FSC",
            "ReelSize",
            "WidthCM",
            "LengthCM",
            "StockType",
            "QuantityKg",
            "IsActive"
        ]
    },


    /* =========================
       ORDER DETAILS
       ========================= */

    orders: {
        table: "OrderDetails",

        columns: [
            "CustomerId",
            "BoxId",
            "Brand",
            "BoxSize",
            "Material",
            "OrderStatus",
            "PODate",
            "PONo",
            "OrderQty",
            "DispatchDate",
            "InvoiceNo",
            "DispatchQty",
            "Quantity",
            "Price",
            "ImagePath",
            "DueDate"
        ]
    },


    /* =========================
       FSC MATERIAL
       ========================= */

    fsc: {
        table: "FSCMaterials",

        columns: [
            "BillNoDate",
            "GSM",
            "ReelNo",
            "ARKg",
            "ConKgs",
            "BalKg",
            "BalInReel",
            "MaterialDate",
            "BoxName",
            "Size",
            "CutSize",
            "Qty",
            "Kgs",
            "TopValue",
            "BottomValue",
            "ReelId",
            "BoxId"
        ]
    },


    /* =========================
       NON FSC MATERIAL
       ========================= */

    nonfsc: {
        table: "NonFSCMaterials",

        columns: [
            "BillNoDate",
            "GSM",
            "ReelNo",
            "ARKg",
            "ConKgs",
            "BalKg",
            "BalInReel",
            "MaterialDate",
            "BoxName",
            "Size",
            "CutSize",
            "Qty",
            "Kgs",
            "TopValue",
            "BottomValue",
            "ReelId",
            "BoxId"
        ]
    },


    /* =========================
       SHEET STOCK
       ========================= */

    sheetstock: {
        table: "SheetStocks",

        columns: [
            "BillNoDate",
            "GSM",
            "Bundle",
            "PerReam",
            "TotReam",
            "PerBundleSheet",
            "TotSheet",
            "Kgs",
            "ConKgs",
            "BalKg",
            "BalSheets",
            "MaterialDate",
            "BoxName",
            "Size",
            "Qty",
            "OutputKgs",
            "TopBottom",
            "BoxId",
            "PaperId"
        ]
    }

};


/* =========================================================
   RESOURCE VALIDATION
   ========================================================= */

function getResource(name) {

    const r = resources[name];

    if (!r) {

        const error = new Error(
            `Invalid resource: ${name}`
        );

        error.status = 404;

        throw error;
    }

    return r;
}


/* =========================================================
   HEALTH CHECK
   ========================================================= */

app.get("/api/health", async (req, res) => {

    try {

        const pool = await getPool();

        const [rows] = await pool.query("SELECT 1 AS ok");

        res.json({
            ok: true,
            database: process.env.DB_NAME,
            host: process.env.DB_HOST
        });

    } catch (error) {

        console.error("DATABASE ERROR:", error);

        res.status(500).json({
            ok: false,
            error: error.message
        });
    }
});


/* =========================================================
   GET ALL RECORDS
   ========================================================= */

app.get("/api/:resource", async (req, res) => {

    try {

        const r = getResource(req.params.resource);

        const pool = await getPool();

        let query = '\n            SELECT *\n            FROM ' + r.table + '\n            ORDER BY Id DESC\n            LIMIT 500\n        ';


        /* =========================
           SPECIAL JOIN QUERIES
           ========================= */

        if (req.params.resource === "boxes") {

            query = `
                SELECT
                    b.*,
                    c.CustomerName,
                    p.PaperName AS PaperName,
                    p.GSM AS PaperGSM,
                    m.MaterialName AS MaterialXName
                FROM ${resources.boxes.table} b
                LEFT JOIN ${resources.customers.table} c
                    ON c.Id = b.CustomerId
                LEFT JOIN ${resources.papers.table} p
                    ON p.Id = b.PaperId
                LEFT JOIN ${resources.materials.table} m
                    ON m.Id = b.MaterialXId
                ORDER BY b.Id DESC
            `;
        }


        else if (req.params.resource === "papers") {

            query = '\n                SELECT\n                    p.*,\n                    s.SupplierName\n                FROM ' + resources.papers.table + ' p\n                LEFT JOIN ' + resources.suppliers.table + ' s\n                    ON s.Id = p.SupplierId\n                ORDER BY p.Id DESC\n            ';
        }


        else if (req.params.resource === "reels") {

            query = '\n                SELECT\n                    r.*,\n                    p.PaperName\n                FROM ' + resources.reels.table + ' r\n                LEFT JOIN ' + resources.papers.table + ' p\n                    ON p.Id = r.PaperId\n                ORDER BY r.Id DESC\n            ';
        }


        else if (req.params.resource === "orders") {

            query = '\n                SELECT\n                    o.*,\n                    c.CustomerName,\n                    b.BoxName\n                FROM ' + resources.orders.table + ' o\n                LEFT JOIN ' + resources.customers.table + ' c\n                    ON c.Id = o.CustomerId\n                LEFT JOIN ' + resources.boxes.table + ' b\n                    ON b.Id = o.BoxId\n                ORDER BY o.Id DESC\n            ';
        }


        // default ordering already included in base query


        const [rows] = await pool.query(query);

        res.json(rows);

    } catch (error) {

        console.error(error);

        res.status(error.status || 500).json({
            error: error.message
        });
    }
});


/* =========================================================
   INSERT
   ========================================================= */

app.post("/api/:resource", async (req, res) => {

    try {

        const r = getResource(req.params.resource);

        const body = req.body || {};

        validateResource(req.params.resource, body);
        const pool = await getPool();

        const params = [];

        for (const column of r.columns) {

            let value = body[column];

            if (value === "") {
                value = null;
            }

            if (value === undefined) {
                value = null;
            }

            params.push(value);
        }

        const columnsSql = r.columns.map(c => `\`` + c + `\``).join(",");
        const placeholders = r.columns.map(() => "?").join(",");

        const insertSql = `INSERT INTO ${r.table} (${columnsSql}) VALUES (${placeholders})`;

        const [result] = await pool.execute(insertSql, params);

        const insertId = result.insertId;

        if (insertId) {
            const [rows] = await pool.query(`SELECT * FROM ${r.table} WHERE Id = ?`, [insertId]);
            res.status(201).json(rows[0]);
        } else {
            res.status(201).json({ insertedId: insertId });
        }

    } catch (error) {

        console.error(
            "INSERT ERROR:",
            error
        );

        res.status(500).json({
            error: error.message
        });
    }
});


/* =========================================================
   UPDATE
   ========================================================= */

app.put("/api/:resource/:id", async (req, res) => {

    try {

        const r = getResource(req.params.resource);

        const id = Number(req.params.id);

        if (!Number.isInteger(id)) {

            return res.status(400).json({
                error: "Invalid ID"
            });
        }


        const body = req.body || {};

        validateResource(req.params.resource, body);

        const pool = await getPool();

        const sets = [];
        const params = [];

        for (const column of r.columns) {

            let value = body[column];

            if (value === "") {
                value = null;
            }

            if (value === undefined) {
                value = null;
            }

            sets.push('`' + column + '` = ?');
            params.push(value);
        }

        // add id as last param
        params.push(id);

        const updateSql = `UPDATE ${r.table} SET ${sets.join(",")} WHERE Id = ?`;

        const [result] = await pool.execute(updateSql, params);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Record not found" });
        }

        const [rows] = await pool.query(`SELECT * FROM ${r.table} WHERE Id = ?`, [id]);

        res.json(rows[0]);

    } catch (error) {

        console.error(
            "UPDATE ERROR:",
            error
        );

        res.status(500).json({
            error: error.message
        });
    }
});


/* =========================================================
   DELETE
   ========================================================= */

app.delete("/api/:resource/:id", async (req, res) => {

    try {

        const r = getResource(req.params.resource);

        const id = Number(req.params.id);

        if (!Number.isInteger(id)) {

            return res.status(400).json({
                error: "Invalid ID"
            });
        }


        const pool = await getPool();

        await pool.execute(`DELETE FROM ${r.table} WHERE Id = ?`, [id]);


        res.json({
            success: true
        });

    } catch (error) {

        console.error(
            "DELETE ERROR:",
            error
        );

        res.status(500).json({
            error: error.message
        });
    }
});


/* =========================================================
   START SERVER
   ========================================================= */

const port =
    Number(process.env.PORT || 5000);

app.listen(
    port,
    () => {

        console.log(
            `Shoe Box ERP API running on http://localhost:${port}`
        );

        console.log(
            `DB Host: ${process.env.DB_HOST}`
        );

        console.log(
            `Database: ${process.env.DB_NAME}`
        );
    }
);