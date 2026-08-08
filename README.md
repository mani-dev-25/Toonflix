# ToonFlix

ToonFlix is a full-stack MERN (MongoDB, Express, React, Node.js) web application designed for streaming cartoons. It features a unique real-time **Watch Together** capability that allows users to synchronize video playback and chat with friends in real time.

## 🚀 Features

- **Real-time Sync (Watch Together):** Create rooms and watch cartoons with friends. Play, pause, and video changes are synchronized across all users in the room via WebSockets.
- **Live Chat:** Integrated real-time chat within the watch rooms.
- **Authentication:** Secure user authentication using JSON Web Tokens (JWT).
- **Responsive UI:** A modern, fully responsive user interface built with React, Bootstrap, and smooth animations using Framer Motion.
- **State Management:** Efficient client-side state management using Zustand.

## 🛠️ Tech Stack

### Frontend
- **React (Vite)**
- **Zustand** for state management
- **React Router DOM** for navigation
- **Framer Motion** for animations
- **Socket.io-client** for WebSocket connections
- **Axios** for API requests
- **Bootstrap & Lucide React** for UI and icons
- **React Player** for video playback

### Backend
- **Node.js & Express**
- **MongoDB (Mongoose)** for database
- **Socket.io** for real-time WebSocket communication
- **JWT & bcryptjs** for authentication and security
- **Nodemailer** for email services
- **Multer** for file uploads

## ⚙️ Installation & Setup

### Prerequisites
- Node.js installed
- MongoDB installed and running

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd movies
```

### 2. Backend Setup
Navigate to the `server` directory, install dependencies, and configure environment variables.

```bash
cd server
npm install
```

Create a `.env` file in the `server` directory and add the following variables:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/cartoon-streaming
JWT_SECRET=your_jwt_secret

# Email Configuration
SMTP_SERVICE=gmail
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
FROM_NAME=ToonFlix
```

Start the backend server:
```bash
# For development
npm run dev

# For production
npm start
```

### 3. Frontend Setup
Open a new terminal, navigate to the `client` directory, and install dependencies.

```bash
cd client
npm install
```

Start the Vite development server:
```bash
npm run dev
```

The frontend will be accessible at `http://localhost:5173`.

## 📂 Project Structure
- `/client`: Frontend React application powered by Vite.
- `/server`: Backend Express application handling API routes, WebSockets, and database interaction.

## 📜 License
This project is licensed under the ISC License.
