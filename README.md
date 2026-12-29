# 🥬 GreenBasket — Smart Grocery Marketplace & Delivery System

**Freshness Delivered | Smart Shopping, Convenient Living**

GreenBasket is a modern, responsive grocery marketplace and delivery platform that connects customers with grocery stores. It provides a convenient way to discover grocery products, compare prices, manage shopping carts, place orders, and receive groceries at preferred delivery addresses.

The platform offers dedicated functionalities for three user roles: Customers, Store Managers, and Administrators. Customers can shop online and manage their orders, Store Managers can manage products and inventory, and Administrators can monitor and manage the entire marketplace.

---

## 🌐 Live Project

| Resource | URL |
|---|---|
| Live Website | https://greenbasket-client-omega.vercel.app |
| Backend API | https://greenbasket-server-henna.vercel.app |
| Backend API Base URL | https://greenbasket-server-henna.vercel.app/api |
| Client Repository | https://github.com/zenianazninmbstu/greenbasket-client |
| Server Repository | https://github.com/zenianazninmbstu/greenbasket-server |

---

## 🎯 Project Purpose

Traditional grocery shopping can be time-consuming for customers and challenging for grocery store owners. Customers may struggle to find products, compare prices, check availability, and arrange deliveries. Store owners also need an organized system to manage products, inventory, orders, and sales.

GreenBasket addresses these challenges through a centralized online grocery marketplace that makes shopping convenient for customers and daily store operations more efficient for managers.

---

## ✨ Key Features

### 👤 Customer Features

- Customer registration and secure login.
- Role-based authentication and authorization.
- Browse available grocery products.
- Search, filter, sort, and paginate products.
- View detailed product information.
- Add products to the shopping cart.
- Update product quantities and manage cart items.
- Checkout with delivery information.
- Cash on Delivery and Stripe online payment options.
- View order history and order details.
- Cancel eligible orders.
- Manage personal profile information.
- Grocery-related assistance through the GreenBasket AI Assistant.

### 🏪 Store Manager Features

- Dedicated Store Manager dashboard.
- Store-specific statistics and sales overview.
- Add new grocery products.
- Upload product images.
- Edit and delete store products.
- Manage product prices, stock, and categories.
- Monitor low-stock and out-of-stock products.
- View and manage customer orders.
- Update order statuses.

### 🛡️ Administrator Features

- Dedicated Admin dashboard.
- Platform-wide statistics and revenue overview.
- Manage Store Manager accounts.
- Monitor customer accounts.
- Monitor stores and grocery products.
- View and manage platform orders.
- View and filter payment transactions.
- Monitor overall marketplace activities.

### 🤖 AI Assistant

- Gemini-powered grocery shopping assistant.
- Grocery-related questions and suggestions.
- Product-aware recommendations using available marketplace products.
- Helpful grocery planning assistance.

### 📱 User Experience & Design

- Responsive layouts for mobile, tablet, and desktop.
- Consistent visual design and professional UI.
- Interactive components and smooth animations.
- Loading indicators and skeleton loaders.
- Toast notifications using Sonner.
- Helpful empty states and API error messages.
- Custom 404 and application error pages.
- Responsive dashboards with charts and statistics.

---

## 🔄 How GreenBasket Works

1. Customers register and log in.
2. Customers explore grocery products.
3. Customers search for products and add items to their carts.
4. Customers proceed to checkout and provide delivery information.
5. The system calculates order totals and applicable delivery charges.
6. Customers select Cash on Delivery or Stripe online payment.
7. Successfully placed orders are managed through the Store Manager system.
8. Store Managers confirm orders, prepare products, and update order statuses.
9. Customers can view their order history and order information.
10. Administrators monitor users, stores, products, orders, and transactions.

---

## 🧰 Technology Stack

### Frontend

- **Framework:** Next.js 16 (App Router)
- **Library:** React 19
- **Language:** TypeScript
- **Styling:** Tailwind CSS 4
- **UI Components:** ShadCN UI / Base UI
- **Icons:** Lucide React
- **Animations:** Framer Motion
- **Forms:** React Hook Form
- **Validation:** Zod
- **Charts:** Recharts
- **Notifications:** Sonner

### Backend

- **Runtime:** Node.js
- **Framework:** Express 5
- **Language:** TypeScript
- **Database:** MongoDB
- **ODM:** Mongoose
- **Authentication:** JSON Web Token (JWT)
- **Password Security:** bcryptjs
- **Image Storage:** Cloudinary
- **File Uploads:** Multer
- **Online Payments:** Stripe
- **AI Integration:** Google Gemini API
- **Environment Configuration:** dotenv

### Deployment

- **Frontend Hosting:** Vercel
- **Backend Hosting:** Vercel
- **Database Hosting:** MongoDB Atlas
- **Image Hosting:** Cloudinary

---

## 📦 NPM Packages Used

### Frontend Dependencies

| Package | Purpose |
|---|---|
| `next` | React framework and routing |
| `react` | UI development |
| `react-dom` | React DOM rendering |
| `@base-ui/react` | UI components |
| `shadcn` | UI component management |
| `@react-oauth/google` | Google authentication |
| `framer-motion` | Animations |
| `lucide-react` | Icons |
| `react-hook-form` | Form management |
| `@hookform/resolvers` | Form validation integration |
| `zod` | Schema validation |
| `recharts` | Dashboard charts |
| `sonner` | Toast notifications |
| `class-variance-authority` | Component variants |
| `cn` | Class name utilities |
| `tw-animate-css` | CSS animations |

### Frontend Development Dependencies

- `typescript`
- `tailwindcss`
- `@tailwindcss/postcss`
- `@tailwindcss/turbopack`
- `@types/node`
- `@types/react`
- `@types/react-dom`
- `babel-plugin-react-compiler`
- `eslint`
- `eslint-config-next`

### Backend Dependencies

| Package | Purpose |
|---|---|
| `express` | Backend API framework |
| `mongoose` | MongoDB object modeling |
| `dotenv` | Environment configuration |
| `bcryptjs` | Password hashing |
| `jsonwebtoken` | JWT authentication |
| `cors` | Cross-origin resource sharing |
| `multer` | File uploads |
| `cloudinary` | Image storage |
| `stripe` | Online payment processing |
| `@google/genai` | Gemini AI integration |
| `google-auth-library` | Google authentication |

### Backend Development Dependencies

- `typescript`
- `tsx`
- `@types/bcryptjs`
- `@types/cors`
- `@types/express`
- `@types/jsonwebtoken`
- `@types/multer`
- `@types/node`

---

## 🚀 Installation & Local Setup

GreenBasket contains two separate repositories: a frontend client and a backend server.

### Prerequisites

- Node.js
- npm
- MongoDB database
- Git

### 1. Clone the Frontend Repository

```bash
git clone https://github.com/zenianazninmbstu/greenbasket-client.git
cd greenbasket-client
```

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Configure Frontend Environment Variables

Create a `.env.local` file in the frontend project root.

For local development:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id
```

For the deployed backend, use:

```env
NEXT_PUBLIC_API_URL=https://greenbasket-server-henna.vercel.app/api
```

Only public configuration values should be exposed through `NEXT_PUBLIC_` variables.

Never store database credentials, Stripe secret keys, Gemini API keys, JWT secrets, or other private credentials in frontend environment variables.

### 4. Start the Frontend Development Server

```bash
npm run dev
```

Open the application:

http://localhost:3000

### 5. Clone the Backend Repository

Open another terminal:

```bash
git clone https://github.com/zenianazninmbstu/greenbasket-server.git
cd greenbasket-server
```

### 6. Install Backend Dependencies

```bash
npm install
```

### 7. Configure Backend Environment Variables

Create a `.env` file in the backend project root.

Configure the environment variables required by the backend, including:

- MongoDB connection credentials.
- JWT authentication secret.
- Cloudinary credentials.
- Stripe secret and webhook configuration.
- Google Gemini API key.
- Google authentication configuration.
- Server port and CORS settings.

Use the actual variable names expected by the backend source code. Never commit the real `.env` file to GitHub.

### 8. Start the Backend Development Server

```bash
npm run dev
```

The local backend API runs at:

http://localhost:5000

### 9. Production Build

**Frontend:**

```bash
npm run build
npm start
```

**Backend:**

```bash
npm run build
npm start
```

---

## 📁 Project Structure

### Frontend Repository

```text
greenbasket-client/
├── public/
├── src/
│   ├── app/
│   │   ├── ai-assistant/
│   │   ├── dashboard/
│   │   ├── shop/
│   │   ├── cart/
│   │   ├── checkout/
│   │   └── ...
│   ├── components/
│   └── lib/
├── package.json
├── package-lock.json
└── README.md
```

### Backend Repository

```text
greenbasket-server/
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   └── server.ts
├── package.json
├── package-lock.json
└── README.md
```

---

## 🔐 Security

- Environment variables are used for sensitive configuration.
- MongoDB credentials are kept on the backend.
- Passwords are hashed using bcryptjs.
- JWT is used for authentication.
- Role-based authorization protects restricted operations.
- Private API keys and payment credentials are not exposed to the frontend.
- Stripe payment verification is handled by the backend.
- Secret environment files must not be committed to GitHub.

---

## 🌱 Project Originality

GreenBasket is developed as a dedicated grocery marketplace and delivery management platform, with role-specific dashboards, grocery inventory management, online ordering, payment integration, and AI-assisted shopping functionality.

The application combines customer shopping features with store operations and platform administration in one integrated system.

---

## 🔗 Related Repository

The backend API is maintained separately:

[GreenBasket Server Repository](https://github.com/zenianazninmbstu/greenbasket-server)

---

## 👩‍💻 Developer

**GitHub:** [zenianazninmbstu](https://github.com/zenianazninmbstu)

---

**GreenBasket — Fresh Groceries, Convenient Shopping.** 🥬