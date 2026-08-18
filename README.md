# Shoe Box Manufacturing ERP

React + Vite frontend with Node.js/Express + MySQL backend.

## Included modules

- Dashboard
- Customer / Supplier Masters
- Paper Master
- Material Master
- Box Master
- Reel Master
- FSC / Non-FSC Material
- Sheet Stock
- Order Details

## Latest implemented requirements

- Box Type dropdown: Top / Bottom / Self Fold
- Box size auto-generation from Length × Width × Height in MM
- Paper Category in Paper Master and Box Master
- Paper Category auto-populates when a Paper Material is selected
- Stock Type dropdown: White / Natural / Grey / Other
- FSC Type dropdown and Reel Stock FSC filter
- Reel stock quantity, dimensions, bill information and stock type
- Order Box selection auto-populates Box Master details
- Order price and quantity fields
- Order image upload with JPG/PNG and 5 MB validation
- Due-date status: days remaining, due today, overdue, completed
- Sheet-stock weight calculation from paper dimensions, GSM and quantity
- MySQL schema aligned with the Node.js backend

## 1. Database setup

Make sure MySQL is running.

From the `server` folder:

```bash
npm install
copy .env.example .env
```

Edit `.env` with your MySQL credentials, then run:

```bash
node db-init.js
```

The initializer creates the database/tables and applies backward-compatible migrations to an existing database.

You can also use `database/schema.sql` for a fresh MySQL database. It is MySQL syntax and is compatible with the current Node.js backend.

## 2. Backend

```bash
cd server
npm install
npm start
```

The default API port is `3001` when using the included `.env.example` configuration.

Health check:

```text
http://localhost:3001/api/health
```

Uploaded images are served through `/api/uploads/...`.

## 3. Frontend

```bash
cd client
npm install
npm run dev
```

Open the Vite URL, normally:

```text
http://localhost:5173
```

The Vite development proxy sends `/api` requests to `http://localhost:3001`.

## Important

Do not commit a real `.env` file containing database passwords. Use `.env.example` as the template.
# Shoe-Box-Erp
