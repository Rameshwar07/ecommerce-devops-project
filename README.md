🗄️ DATABASE + BACKEND EXECUTION (STEP-BY-STEP)

We’ll do this in 3 clear stages:
1️⃣ Start MongoDB
2️⃣ Insert sample data
3️⃣ Start backend and test


🔰 STAGE 1 — START MONGODB (WHERE & HOW)
📍 Where?

👉 On your local machine (or EC2) where MongoDB is installed
👉 This is outside the backend folder

🔹 Step 1.1 — Install MongoDB (If not installed)

Amazon Linux / RHEL

sudo yum install mongodb-org -y


Ubuntu

sudo apt install mongodb -y

🔹 Step 1.2 — Start MongoDB service
sudo systemctl start mongod
sudo systemctl enable mongod


Verify:

ps -ef | grep mongod


or

mongod --version


✔ MongoDB is now running on:

mongodb://localhost:27017



🔰 STAGE 2 — INSERT SAMPLE DATA (SEED)
📍 Where?

👉 Inside Mongo shell
👉 NOT inside backend folder
👉 NOT in Node.js code

🔹 Step 2.1 — Open Mongo Shell
mongo


You’ll see:

>

🔹 Step 2.2 — Select Database
use ecommerce


Mongo response:

switched to db ecommerce

🔹 Step 2.3 — Insert Sample Data

Run exactly this inside mongo shell:

db.products.insertMany([
  { name: "Laptop", price: 60000, category: "Electronics", inStock: true },
  { name: "Mobile", price: 25000, category: "Electronics", inStock: true },
  { name: "Headphones", price: 3000, category: "Accessories", inStock: true }
])


Expected output:

{
  "acknowledged" : true,
  "insertedIds" : [ ObjectId(...), ... ]
}

🔹 Step 2.4 — Verify Data
db.products.find().pretty()


✔ Data is now stored in MongoDB

🔰 STAGE 3 — START BACKEND APPLICATION
📍 Where?

👉 In backend project directory
👉 Different terminal window from MongoDB

🔹 Step 3.1 — Go to Backend Folder
cd backend
ls


You should see:

app.js  package.json  models  routes

🔹 Step 3.2 — Install Node Dependencies
npm install


✔ Downloads node_modules

🔹 Step 3.3 — Start Backend Server
npm start


Expected logs:

MongoDB connected
Backend running on port 3000


This means:

Node app started

Connected to MongoDB

API is live

🔰 STAGE 4 — TEST EVERYTHING (VERY IMPORTANT)
📍 Where?

👉 Browser or curl

🔹 Test Backend API
curl http://localhost:3000/api/products