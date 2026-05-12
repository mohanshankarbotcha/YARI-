# YARI - Your Academic Resource Interface

![YARI Logo](public/icon.svg)

**YARI** (Your Academic Resource Interface) is a premium, AI-powered educational resource platform designed to streamline the way students and educators interact with academic materials. By leveraging advanced document parsing and AI analysis, YARI provides a "smarter learning" experience.

---

## 🚀 Purpose and Need

In the modern digital age, students are often overwhelmed by a vast amount of academic resources, from lecture notes and research papers to textbooks and case studies. Managing these resources efficiently and extracting key insights can be a daunting task.

**YARI** addresses this by providing:
- **Centralized Resource Management:** A unified interface to upload and organize all academic documents.
- **AI-Powered Insights:** Utilizing advanced AI to analyze documents, providing summaries, key takeaways, and answering complex queries.
- **Enhanced Accessibility:** Making complex academic information more digestible and easier to navigate.
- **Smarter Learning Workflow:** Transforming static documents into interactive learning assets.

---

## 🏗️ Architecture and Structure

The project follows a modern full-stack architecture, separated into a Next.js frontend and a Node.js/Express backend.

### Project Structure
```text
YARI/
├── app/                  # Next.js App Router (Pages and Layouts)
├── components/           # Reusable UI components (Radix UI + Tailwind)
├── yari-backend/         # Node.js/Express Backend
│   ├── config/           # Database and environment configurations
│   ├── controllers/      # API logic and request handling
│   ├── models/           # Mongoose schemas (MongoDB)
│   ├── routes/           # API endpoints
│   ├── middleware/       # Authentication and validation logic
│   └── tests/            # Jest integration and unit tests
├── store/                # Redux Toolkit state management
├── hooks/                # Custom React hooks
├── lib/                  # Utility libraries and configurations
├── public/               # Static assets (icons, images)
└── styles/               # Global CSS and Tailwind configurations
```

---

## 🛠️ Technologies Used

### Frontend
- **Framework:** [Next.js](https://nextjs.org/) (React 19)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/) with [PostCSS](https://postcss.org/)
- **State Management:** [Redux Toolkit](https://redux-toolkit.js.org/)
- **Animations:** [Framer Motion](https://www.framer.com/motion/)
- **UI Components:** [Radix UI](https://www.radix-ui.com/) & [Lucide React](https://lucide.dev/)
- **Forms & Validation:** [React Hook Form](https://react-hook-form.com/) & [Zod](https://zod.dev/)
- **API Client:** [Axios](https://axios-http.com/)

### Backend
- **Runtime:** [Node.js](https://nodejs.org/)
- **Framework:** [Express.js](https://expressjs.com/)
- **Database:** [MongoDB](https://www.mongodb.com/) with [Mongoose](https://mongoosejs.com/)
- **Authentication:** [JSON Web Tokens (JWT)](https://jwt.io/) & [Bcryptjs](https://github.com/dcodeIO/bcrypt.js)
- **File Handling:** [Multer](https://github.com/expressjs/multer)
- **Security:** [Helmet](https://helmetjs.github.io/) & [Express Rate Limit](https://github.com/express-rate-limit/express-rate-limit)

### Development & Testing
- **Language:** [TypeScript](https://www.typescriptlang.org/) (Frontend)
- **Testing:** [Jest](https://jestjs.io/) & [Supertest](https://github.com/ladjs/supertest)
- **Environment:** [Dotenv](https://github.com/motdotla/dotenv) & [Cross-env](https://github.com/kentcdodds/cross-env)

---

## 🛠️ Getting Started

### Prerequisites
- Node.js (v20 or higher)
- MongoDB (Local or Atlas)

### Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd YARI
   ```

2. **Frontend Setup:**
   ```bash
   npm install
   cp .env.example .env.local  # Configure your frontend variables
   npm run dev
   ```

3. **Backend Setup:**
   ```bash
   cd yari-backend
   npm install
   cp .env.example .env        # Configure your backend variables
   npm run dev
   ```

---

## 🔐 Demo Credentials

To explore the platform, you can use the following default credentials:

### 🛠️ Admin Account
- **Student ID:** `admin`
* **Password:** `admin123`
* **Role:** Full access to manage resources, notices, and timetables.

### 🎓 Student (Public) Account
- **Student ID:** `250807165`
* **Password:** `Aditya@1`
* **Role:** Standard access to view resources, download materials, and check timetables.

---

## 📜 License
© 2026 YARI | All Rights Reserved. Created by BMS.
