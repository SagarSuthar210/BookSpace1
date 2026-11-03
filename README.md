# 📚 BookSpace | PIET Jaipur Library Management System

> **Advanced Digital Circulation & Textbook Management Portal for Poornima Institute of Engineering & Technology (PIET), Jaipur.**

Built with **React**, **Vite**, and **Tailwind CSS**. Designed with a modern, glassmorphic UI matching PIET Jaipur's institutional branding.

---

## 🏛️ Project Highlights

- **College**: Poornima Institute of Engineering & Technology (PIET), Jaipur
- **Institutional Branding**: Features the official PIET shield insignia, college colorway (Navy, Crimson, Gold, and Amber), and real academic department curricula.
- **Role-Based Portals**:
  1. **Student Section**: Browse real-time available catalog, request textbooks with customizable borrowing duration, monitor request dispatch status, view due date countdowns, and receive in-app alerts.
  2. **Librarian Desk**: Review student requests in the queue, prepare and stage books for counter collection, issue items upon student arrival, record returns, restock copies, and manage library inventory.
- **Automated Fine Tracking**:
  - Automatically calculates **$1.00 per passing day** for overdue loans past the return deadline.
  - Transparent fine badge with overdue days count.
  - Desk settlement toggle (as per PIET policy, payment transactions are settled physically at the library desk).
- **In-App Notification Center**:
  - Built-in notification feed (bell drawer with unread counter badge).
  - Target-isolated: Students receive pickup and deadline notices; librarians receive dispatch requests and overdue notices.
  - Completely contained within the application (no OS permission popups).

---

## 🚀 Live Demo & Local Development

### 1. Run Locally
```bash
# Install dependencies
npm install

# Start development server
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 2. Build for Production
```bash
npm run build
```
The optimized static build will be placed in the `dist/` directory.

---

## 🌐 Free Independent Deployment Options

The project is fully prepared for instant zero-configuration deployment to free cloud hosting platforms:

### Option 1: Deploy to Vercel (Recommended)
1. Push this project to your GitHub account:
   ```bash
   git remote add origin https://github.com/<your-username>/BookSpace.git
   git branch -M main
   git push -u origin main
   ```
2. Go to [vercel.com](https://vercel.com) and log in with GitHub.
3. Click **"Add New Project"** and select `BookSpace`.
4. Vercel will automatically detect `vercel.json` and deploy it with a free `https://bookspace-piet.vercel.app` URL!

*Alternative via Vercel CLI:*
```bash
npx vercel
```

### Option 2: Deploy to Netlify
- **Drag & Drop (30 seconds, no git needed)**:
  1. Run `npm run build` locally.
  2. Visit [app.netlify.com/drop](https://app.netlify.com/drop).
  3. Drag and drop the `dist/` folder into the browser window.
  4. Your site goes live instantly with a free `.netlify.app` subdomain!
- **Git Continuous Deployment**:
  - Connect your GitHub repo to Netlify. Netlify will use the included `netlify.toml` automatically.

### Option 3: Deploy to GitHub Pages
1. Install `gh-pages`:
   ```bash
   npm install --save-dev gh-pages
   ```
2. Add `"deploy": "gh-pages -d dist"` to `package.json` scripts.
3. Run `npm run build && npm run deploy`.

---

## 📂 Project Structure

```
BookSpace/
├── public/
│   └── piet-logo.png                    # Official PIET Jaipur Insignia
├── src/
│   ├── components/
│   │   ├── Common/
│   │   │   ├── FineBadge.jsx            # Dynamic $1/day overdue fee chip
│   │   │   ├── StatusBadge.jsx          # Loan lifecycle pill (Pending, Ready, Active, Returned)
│   │   │   └── Toast.jsx                # Floating in-app action alerts
│   │   ├── LibrarianPortal/
│   │   │   ├── AddBookModal.jsx         # Add book to PIET inventory
│   │   │   └── LibrarianDashboard.jsx   # Queue, active loans, fines & catalog
│   │   ├── StudentPortal/
│   │   │   ├── RequestModal.jsx         # Book request & duration selector
│   │   │   └── StudentDashboard.jsx     # Catalog explorer & loan tracking
│   │   ├── Navbar.jsx                   # Role switcher, notifications & branding
│   │   └── NotificationCenter.jsx       # In-app notification drawer
│   ├── context/
│   │   └── LibraryContext.jsx           # Global state & LocalStorage sync
│   ├── data/
│   │   └── initialData.js               # Seed catalog, profiles & demo loans
│   ├── utils/
│   │   └── dateUtils.js                 # Overdue calculations ($1/day fine)
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── netlify.toml                         # Netlify redirects & build config
├── vercel.json                          # Vercel SPA routing config
├── package.json
├── tailwind.config.js
└── vite.config.js
```

---

## 📖 Key Workflows

### Student Flow
1. Browse available engineering titles or search by subject, author, or ISBN.
2. Click **"Request This Book"** or use the top **"Request Specific Book"** button.
3. Pick borrowing duration (3 days, 7 days, 14 days, or pick a custom calendar return date).
4. Review student identity and the **$1/day fine policy**.
5. Submit request. A celebratory animation confirms dispatch to the librarian.
6. Check the **"My Loans & Requests"** tab to monitor dispatch progress (Pending ➔ Ready at Counter ➔ Active Loan ➔ Returned).

### Librarian Flow
1. Switch to **"Librarian Desk"** via the top switcher.
2. View incoming requests in the **"Requests Queue"**:
   - Click **"Prepare Book (Keep Ready)"** to package the book and notify the student.
   - Click **"Issue Book to Student"** when the student arrives with their College ID.
3. Under **"Active Loans & Fines"**:
   - Monitor real-time loan deadlines.
   - If overdue, review the automated fine ($1 per passing day).
   - Use **"Settle Fine at Desk"** to record physical fee receipt.
   - Click **"Mark as Returned"** when the book is handed back; inventory copies are automatically restocked!
4. Under **"Catalog & Inventory"**:
   - Add new books, adjust available copies on the fly (+ / -), and manage shelf placements.

---

© 2026 Poornima Institute of Engineering & Technology (PIET), Jaipur.
