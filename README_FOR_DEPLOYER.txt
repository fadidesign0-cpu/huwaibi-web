===========================================
📦 PROJECT DEPLOYMENT GUIDE
Project: Huwaibi Website
Version: 1.0.0
Date: 2025-10-30
Developer: fadi alyosofy
===========================================

🔹 OVERVIEW
This package contains the full source code and database schema for the Huwaibi web project.
The project is built using **React (Vite + TypeScript + TailwindCSS)** and uses **Supabase** as the backend (PostgreSQL + Auth + Storage).

The folder structure is ready for local or cloud hosting.

-------------------------------------------
📁 PROJECT STRUCTURE
-------------------------------------------
huwaibi-08874-01023-main/
│
├── src/                → React TypeScript source files
├── public/             → Static assets and meta files
├── database/           → SQL scripts to build the database
├── .env.example        → Example environment variables file
├── package.json        → Dependencies and build scripts
├── README.md           → Base project documentation
└── README_FOR_DEPLOYER.txt  ← (this file)

-------------------------------------------
⚙️ INSTALLATION (Local Development)
-------------------------------------------
Requirements:
- Node.js v18 or later
- npm

Steps:
1. Open a terminal in the project root.
2. Install dependencies:
   npm install
3. Run the project in development mode:
   npm run dev
4. Build for production (creates /dist):
   npm run build

-------------------------------------------
🗄️ DATABASE (Supabase / PostgreSQL)
-------------------------------------------
- All SQL schema files are located in the `/database` folder.
- To create the database manually:
  1. Create a new PostgreSQL database (can be in Supabase or locally).
  2. Run each `.sql` file in order (from 001_ to 009_).
  3. This will create all tables, roles, and system configurations.

-------------------------------------------
🔐 ENVIRONMENT VARIABLES
-------------------------------------------
File: `.env.example` (rename to `.env` before use)

Example:
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=REPLACE_WITH_YOUR_PUBLIC_KEY

⚠️ Important:
- Do NOT use private service keys here.
- These are frontend-safe public keys for client-side access.

-------------------------------------------
🌍 DEPLOYMENT (Production)
-------------------------------------------
1. Run `npm run build` to generate the `/dist` folder.
2. Upload the **contents** of `/dist` (not the folder itself) to your web server's root (e.g., `/var/www/html` or `public_html`).
3. If using React Router (SPA routing), include the following `.htaccess` in the root:

<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>

4. Ensure the site is accessible via https://yourdomain.com

-------------------------------------------
📬 CONTACT
If you need any assistance setting up or deploying the project, please contact:
Developer: fadi alyosofy
-------------------------------------------

✅ END OF DOCUMENT
===========================================
