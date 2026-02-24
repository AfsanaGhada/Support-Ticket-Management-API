const express = require("express");
const mongoose = require("mongoose");

const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(express.json());
app.use(cors());


const ticketRoutes = require('./routes/ticketRoutes');
app.use("/api/tickets", ticketRoutes);

const authRoutes = require('./routes/authRoutes');
app.use("/api/auth", authRoutes);

const userRoutes = require('./routes/userRoutes');
app.use("/api/users", userRoutes); 

const commentRoutes = require('./routes/commentRoutes');
app.use("/api/comments", commentRoutes);

app.get("/",(req,res) =>
{
    res.send("Ticket System API is running");
});
mongoose.connect(process.env.MONGO_URL)
    .then(() => console.log("Connected to MongoDB"))
    .catch((err) => console.error("Could not connect to MongoDB", err));

app.use((err,req,res,next) =>{
    res.status(500).json({message: err.message});
});

app.listen(process.env.PORT, () =>
{
    console.log(`Server is running on port ${process.env.PORT}`);
})
