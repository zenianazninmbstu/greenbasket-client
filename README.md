# 🥬 GreenBasket — Smart Grocery Marketplace

A modern, responsive grocery marketplace that connects customers with grocery stores. Customers can discover products, manage their carts, place orders, and pay online or with Cash on Delivery. Store Managers manage their products, inventory, and orders, while Admins monitor platform activity.

## 🌐 Live Project

- **Live Website:** https://greenbasket-client-omega.vercel.app
- **Backend API:** https://greenbasket-server-henna.vercel.app
- **Client Repository:** https://github.com/zenianazninmbstu/greenbasket-client
- **Server Repository:** https://github.com/zenianazninmbstu/greenbasket-server

## ✨ Key Features

### Customer
- Register and sign in with role-based access.
- Browse grocery products and view product details.
- Search, filter, sort, and paginate products.
- Add products to the cart and update quantities.
- Checkout with delivery information.
- Choose Cash on Delivery or Stripe online payment.
- View order history and cancel eligible orders.
- Manage profile information.
- Ask grocery-related questions using the GreenBasket AI Assistant.

### Store Manager
- View store-specific dashboard statistics.
- Add products and upload product images.
- Edit and delete products belonging to the assigned store.
- Monitor inventory, including low-stock and out-of-stock products.
- View and manage store orders.

### Admin
- View platform statistics and revenue.
- Manage Store Manager accounts.
- View and filter payment transactions.
- Monitor customers, stores, products, and orders.

### User Experience
- Responsive layouts for desktop, tablet, and mobile.
- Loading screens, skeleton loaders, and submission indicators.
- Custom 404 and application error pages.
- Helpful empty states and API error messages.
- Animated interactions and toast notifications.

## 🧰 Technology Stack

- **Framework:** Next.js (App Router)
- **Language:** TypeScript
- **UI:** React, Tailwind CSS, ShadCN UI
- **Icons:** Lucide React
- **Animation:** Framer Motion
- **Forms & Validation:** React Hook Form, Zod
- **Charts:** Recharts
- **Notifications:** Sonner

## 🚀 Run Locally

### 1. Clone the repository


git clone https://github.com/zenianazninmbstu/greenbasket-client.git
cd greenbasket-client


### 2. Install dependencies


npm install


### 3. Configure environment variables

Create a `.env.local` file in the project root:


NEXT_PUBLIC_API_URL=http://localhost:5000/api


Use the deployed API URL when connecting to the production backend:


NEXT_PUBLIC_API_URL=https://greenbasket-server-henna.vercel.app/api


Add any additional public configuration required by the authentication setup. Never place private API keys, database credentials, Stripe secret keys, or Gemini API keys in client-side environment variables.

### 4. Start the development server


npm run dev


Open [http://localhost:3000](http://localhost:3000).

### 5. Create a production build

```bash
npm run build
npm run start
```

## 📁 Project Structure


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
├── .env.local
├── package.json
└── README.md


## 🔐 Security Notes

- Configure environment variables in your deployment platform.
- Keep private keys and tokens on the server only.
- Do not commit `.env.local` or other secret files.
- The backend is responsible for authentication, authorization, payment verification, and protected data operations.

## 🔗 Related Project

The GreenBasket backend is maintained in the [greenbasket-server](https://github.com/zenianazninmbstu/greenbasket-server) repository.

---

**GreenBasket — Fresh groceries, convenient shopping.**
