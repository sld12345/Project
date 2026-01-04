const express = require("express");
const cors = require("cors");
const predictRoute = require("./routes/predict");

const app = express();
app.use(cors());
app.use("/api", predictRoute);

app.listen(5000, () => console.log("Node running on 5000"));
