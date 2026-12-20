require("dotenv").config();

if (process.env.NODE_ENV !== "production") {
  const dns = require("dns");
  dns.setServers(["8.8.8.8", "8.8.4.4"]);
}

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const authRoute = require("./Routes/AuthRoute");
const { authenticateToken } = require("./Middlewares/AuthMiddleware");
const { PositionsModel } = require("./model/positionsModel");
const { HoldingsModel } = require("./model/HoldingsModel");
const { OrdersModel } = require("./model/ordersModel");
const { defaultHoldings, defaultPositions } = require("./seedData");

const app = express();
const PORT = process.env.PORT || 3002;
const url = process.env.MONGO_URL;

const allowedOrigins = [
  process.env.FRONTEND_URL,
  process.env.DASHBOARD_URL,
  ...(process.env.NODE_ENV !== "production"
    ? ["http://localhost:3000", "http://localhost:3001"]
    : []),
].filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Zerodha Backend is running successfully",
  });
});

app.use("/", authRoute);

app.get("/allHoldings", authenticateToken, async (req, res) => {
  const allHoldings = await HoldingsModel.find({});
  res.json(allHoldings);
});

app.get("/allPositions", authenticateToken, async (req, res) => {
  const allPositions = await PositionsModel.find({});
  res.json(allPositions);
});

app.get("/allOrders", authenticateToken, async (req, res) => {
  const allOrders = await OrdersModel.find({ userId: String(req.user._id) });
  res.json(allOrders);
});

app.post("/newOrder", authenticateToken, async (req, res) => {
  const { name, qty, price, mode } = req.body;
  const order = await OrdersModel.create({
    name,
    qty,
    price,
    mode,
    userId: String(req.user._id),
  });
  res.status(201).json(order);
});

const seedMarketData = async () => {
  if ((await HoldingsModel.countDocuments()) === 0) {
    await HoldingsModel.insertMany(defaultHoldings);
  }
  if ((await PositionsModel.countDocuments()) === 0) {
    await PositionsModel.insertMany(defaultPositions);
  }
};

mongoose
  .connect(url)
  .then(async () => {
    console.log("MongoDB is connected successfully");
    await seedMarketData();
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server is listening on port ${PORT}`);
    });
  })
  .catch((err) => console.error(err));
