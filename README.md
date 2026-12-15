# Online Library: Book Rental Management System

## Description

A MERN stack web app where users can browse books, add them to rental cart and check out. A confirmation email is sent after checkout.

### Features

- Register and login with bcrypt and JWT
- 20 demo books with cover images (Multer and GridFS)
- Search by title, author or description
- Filter by category, format and availability
- Pagination and book detail page
- Cart for guests and logged-in users
- Guest cart can be merged into the account after login
- Mock checkout: Rs. 100 per book, due in 14 days
- Confirmation email with Nodemailer

## Installation

### Requirements

- Node.js 20.19 or newer
- A MongoDB Atlas database
- A Gmail account with an app password

### Steps

1. Clone the project
   ```bash
   git clone https://github.com/Sowmiya1301/library-management.git
   cd library-management
   ```
2. Create `backend/.env`
   ```
   PORT=5000
   MONGO_URI=your_atlas_connection_string
   JWT_SECRET=a_long_random_text
   EMAIL_USER=your_gmail_address
   EMAIL_PASS=your_gmail_app_password
   ```
3. Start the backend
   ```bash
   cd backend
   npm install
   npm run dev
   ```
4. Start the frontend in a second terminal
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
5. Open `http://localhost:5173`

### Add demo books (only once, on a new database)

1. Register `test@example.com` with password `test1234`
2. Put a few `.jpg` or `.png` images in `backend/seed/covers`
3. With the backend running, run `node seed/seedBooks.js` inside `backend`

## Usage

1. Register or login, or continue as a guest
2. Search or filter the books
3. Open a book, choose a format and add it to the cart
4. Change quantities or remove items in the cart
5. Login and checkout
6. Check your email for the confirmation

## Contributing

This is an assignment project. Suggestions are welcome through issues.

## Authors and Acknowledgment

Developed by Sowmiya

## Project Status

Core features are complete and focus mainly on Backend
