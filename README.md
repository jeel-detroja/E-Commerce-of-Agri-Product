# 🌾 Agri E-Commerce Platform

![Node.js](https://img.shields.io/badge/Node.js-18.x-green.svg)
![Express.js](https://img.shields.io/badge/Express.js-4.x-lightgrey.svg)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248.svg)
![License](https://img.shields.io/badge/License-MIT-blue.svg)

A full-stack e-commerce platform designed to bridge the gap between agriculture and technology by connecting farmers directly with consumers. This application provides a seamless marketplace for buying and selling fresh agricultural products without the need for middlemen.

---

## 📋 Table of Contents
- [Features](#-features)
- [Tech Stack](#️-tech-stack)
- [Prerequisites](#-prerequisites)
- [Installation & Setup](#️-how-to-run-step-by-step)
- [Screenshots](#-screenshots)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🚀 Features
- **Direct Marketplace:** A dedicated platform for direct farmer-to-customer connections.
- **Product Listing System:** Intuitive interface for farmers to add, manage, and display their agricultural inventory.
- **Secure Authentication:** User registration and login for both buyers and sellers.
- **Shopping Cart & Checkout:** Smooth and reliable purchasing process for consumers.
- **Responsive Design:** A user-friendly interface optimized for both desktop and mobile devices.

---

## 🛠️ Tech Stack
- **Frontend:** HTML5, CSS3, JavaScript (React)
- **Backend:** Node.js, Express.js
- **Database:** MongoDB
- **Architecture:** MERN Stack

---

## 🛑 Prerequisites
Before you begin, ensure you have the following installed on your machine:
- [Node.js](https://nodejs.org/en/download/) (v14 or higher)
- [Git](https://git-scm.com/)
- A [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account (or a local MongoDB instance).

---

## ⚙️ How to Run (Step-by-Step)

### 1️⃣ Clone the Repository
Open your terminal and clone the project to your local machine:
```bash
git clone [https://github.com/jeel-detroja/agri-ecommerce-platform.git](https://github.com/jeel-detroja/agri-ecommerce-platform.git)
cd agri-ecommerce-platform
```

### 2️⃣ Install Dependencies
Install all the required Node packages:
```bash
npm install
```

### 3️⃣ Set Up Environment Variables
Create a `.env` file in the root directory to store your sensitive configuration details. Add your MongoDB connection URI and any other required keys:
```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string_here
JWT_SECRET=your_jwt_secret_key_here
```

### 4️⃣ Seed the Database (Initial Data)
Populate the database with some initial agricultural products and test users to get the platform running quickly:
```bash
node seed.js
```

### 5️⃣ Start the Server
Launch the backend server:
```bash
node server.js
```

### 6️⃣ Open in Browser
Navigate to the following URL in your web browser to view the application:
```text
http://localhost:3000/
```
---

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! 
Feel free to check the [issues page](https://github.com/jeel-detroja/agri-ecommerce-platform/issues) if you want to contribute.

---

## 📄 License
This project is licensed under the [MIT License](LICENSE). 

---
*Built by [jeel-detroja](https://github.com/jeel-detroja)*
