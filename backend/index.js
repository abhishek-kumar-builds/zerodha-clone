require("dotenv").config();
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const app = express();
const cookieParser = require("cookie-parser");
const bodyParser = require("body-parser");

const authRoute = require("./Routes/AuthRoute");
const { PositionsModel } = require("./model/positionsModel");
const { HoldingsModel } = require("./model/HoldingsModel");

const PORT = process.env.PORT || 3002;
const url = process.env.MONGO_URL;

mongoose
  .connect(url)
  .then(() => console.log("MongoDB is  connected successfully"))
  .catch((err) => console.error(err));

  app.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});


app.use(
  cors({
    origin: ["http://localhost:3000"],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);
app.use(cookieParser());
app.use(bodyParser.json());
app.use(express.json());

app.use("/", authRoute);

app.get('/allHoldings', async(req,res)=>{
  let allHoldings = await HoldingsModel.find({});
  res.json(allHoldings);
});

app.get('/allPositions', async(req,res)=>{
  let allPositions = await PositionsModel.find({});
  res.json(allPositions);
});


