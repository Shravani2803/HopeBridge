# HopeBridge – Medical Crowdfunding Platform

HopeBridge is a web-based medical crowdfunding platform designed to connect patients who need financial assistance with donors willing to support their treatment.

The platform allows patients to create fundraising campaigns, donors to contribute towards medical expenses, and administrators to manage and approve campaigns. It aims to make medical fundraising more accessible, transparent, and convenient.

## Features

### 1. Patient Module
- Patient registration and login.
- Create medical fundraising campaigns.
- Provide medical information and treatment descriptions.
- Submit campaigns for admin approval.
- View campaign progress and donations received.
- Manage patient bank details.
- Track total donations received.

### 2. Donor Module
- Donor registration and login.
- Browse approved medical campaigns.
- View patient and campaign details.
- Contribute towards fundraising campaigns.
- View donation history.
- Track donation details and payment status.

### 3. Admin Module
- Separate admin login.
- Admin dashboard.
- View and manage patient campaigns.
- Approve or reject submitted campaigns.
- Monitor donations and platform activities.

### 4. Simulated UPI Payment
- Integrated demo UPI payment workflow.
- Accepts a dummy four-digit PIN for demonstration.
- Generates simulated transaction records.
- Updates donation payment status.
- Updates campaign fundraising progress after successful payments.
- No actual money is transferred.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Styling | CSS |
| Backend | Node.js |
| Backend Framework | Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JWT |
| Password Security | bcrypt |
| API Communication | Axios |
| Version Control | Git and GitHub |
| AI-assisted Development | CodeZero |

## Development Tools and Security Implementation

### 1. CodeZero – AI-Assisted Development
CodeZero was used as an AI-assisted development tool during the implementation of the project.

- Assisted in generating and refining the simulated UPI payment modal.
- Helped structure payment interface components.
- Supported debugging and improving frontend implementation.

### 2. JWT Authentication
JSON Web Tokens (JWT) are used to manage user authentication.

- Generates authentication tokens after successful login.
- Tokens are used to authenticate subsequent API requests.
- Helps secure access to protected backend routes.

### 3. Password Encryption with bcrypt
bcrypt is used for secure password hashing.

- User passwords are hashed before being stored in MongoDB.
- Password verification is performed during login.
- Plain-text passwords are not stored in the database.

### 4. Role-Based Access Control
The platform supports different user roles: Patient, Donor, and Admin.

- Restricts access to features based on user roles.
- Protects role-specific dashboard routes and backend operations.
- Ensures users can access only the functionalities permitted for their roles.

### 5. Protected API Routes
- Authentication middleware verifies JWT tokens.
- Authorization middleware checks user permissions.
- Helps prevent unauthorized access to sensitive operations.

## Project Structure

```text
HopeBridge/
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── services/
│   │   └── App.jsx
│   ├── package.json
│   └── index.html
│
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── config/
│   ├── server.js
│   └── package.json
│
├── README.md
└── .gitignore
```
##CodeZero – AI-Assisted Development

1. Simulated payment modal

- CodeZero was used as an AI-assisted development tool during the implementation of the project.
- Assisted in generating and refining the simulated UPI payment modal.
- Helped structure payment interface components.
Supported debugging and improving frontend implementation.

2. JWT Authentication

- JSON Web Tokens (JWT) are used to manage user authentication.
- Generates authentication tokens after successful login.
- Tokens are used to authenticate subsequent API requests.
- Helps secure access to protected backend routes.

3. Password Encryption with bcrypt
- Bcrypt is used for secure password hashing.
- User passwords are hashed before being stored in MongoDB.
- Password verification is performed during login.
- Plain-text passwords are not stored in the database.

## Installation and Setup

 Prerequisites

- Node.js and npm
- MongoDB (local installation or MongoDB Atlas)
- Git

### Step 1: Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd HopeBridge
```

### Step 2: Run the Backend

Open a terminal:

```bash
cd backend
npm install
```

Configure your backend `.env` file:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
npm start
```

Alternatively, if a development script is configured:

```bash
npm run dev
```

Backend URL: `http://localhost:5000`

### Step 3: Run the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

Ensure the frontend API configuration points to the running backend.

## Running the Application

1. Start MongoDB.
2. Start the backend server.
3. Start the frontend development server.
4. Open `http://localhost:5173` in your browser.
5. Register as a patient or donor.
6. Log in using the registered credentials.
7. Patients can create campaigns and submit them for approval.
8. Admins can review and approve campaigns.
9. Donors can browse approved campaigns and make simulated donations.


## Payment Demonstration

HopeBridge currently uses a simulated UPI payment workflow.

- Enter a donation amount.
- Enter any four-digit dummy PIN.
- Complete the simulated transaction.
- View the updated donation status and campaign balance.

**Note:** This is a demonstration payment system. It does not connect to a real bank or payment gateway, and no actual financial transaction takes place.

## Future Enhancements

- **Real Payment Gateway Integration:** Integrate Razorpay or another payment gateway to support actual UPI and online payments.
- **Email Notifications:** Send registration, campaign approval, and donation confirmation emails.
- **Document Verification:** Allow patients to upload medical reports and supporting documents for verification.
- **Campaign Analytics:** Provide detailed fundraising statistics and visual reports.
- **Enhanced Security:** Introduce additional authentication and security measures.
- **Donation Receipts:** Generate downloadable receipts for successful donations.
- **Mobile Responsiveness:** Further improve the experience across mobile devices and tablets.

## Project Objective

The main objective of HopeBridge is to build a transparent and accessible medical crowdfunding platform that helps patients connect with donors and receive financial support for their medical treatment.

---

**HopeBridge – Together, We Can Make a Difference.**