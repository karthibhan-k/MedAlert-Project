
const express = require('express')
const mongoose = require('mongoose')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')

const userModel = require('./schemas/userSchema')
const medicineModel = require('./schemas/medicineSchema')
const reminderModel = require('./schemas/reminderSchema')
const historyModel = require('./schemas/historySchema')

// Server creation
const app = express();
app.use(express.json())

// Register Endpoint
app.post("/register", async (req, res) => {
    let body = req.body;
    try {
        let oldUser = await userModel.findOne({ email: body.email });

        if (oldUser) {
            return res.send({ message: "Email already registered" });
        }

        bcrypt.hash(body.password, 10, async (err, hashP) => {
            if (hashP) {
                body.password = hashP;
                let data = await userModel.create(body);
                res.status(201).send({ message: "User created successfully" });
            }
            else {
                res.send({ message: "Password encryption failed" });
            }
        })
    }
    catch (err) {
        console.log(err);
        res.status(500).send({ message: "Registration failed" });
    }
})

// Login Endpoint
app.post("/login", async (req, res) => {
    let body = req.body;
    try {
        let data = await userModel.findOne({ email: body.email });

        if (!data) {
            res.send({ message: "User not found" });
        }
        else {
            bcrypt.compare(body.password, data.password, (err, success) => {
                if (success) {
                    jwt.sign({ email: body.email }, "MedAlert@123", (err, token) => {
                        if (token) {
                            res.send({
                                message: "User login successfully",
                                token: token
                            });
                        }
                        else {
                            res.send({ message: "Token not generated" });
                        }
                    })
                }
                else {
                    res.send({ message: "Incorrect password" });
                }
            })
        }
    }
    catch (err) {
        console.log(err);
        res.status(500).send({ message: "Login failed" });
    }
})

// Add Medicine Endpoint
app.post("/addmedicine", async (req, res) => {
    try {
        let data = await medicineModel.create(req.body);
        res.status(201).send({ message: "Medicine added successfully", data: data });
    }
    catch (err) {
        console.log(err);
        res.status(500).send({ message: "Medicine not added" });
    }
})

// View Medicines Endpoint
app.get("/medicines", async (req, res) => {
    try {
        let data = await medicineModel.find();
        res.send(data);
    }
    catch (err) {
        console.log(err);
        res.status(500).send({ message: "Unable to fetch medicines" });
    }
})

// Add Reminder Endpoint
app.post("/addreminder", async (req, res) => {
    try {
        let data = await reminderModel.create(req.body);
        res.status(201).send({ message: "Reminder added successfully", data: data });
    }
    catch (err) {
        console.log(err);
        res.status(500).send({ message: "Reminder not added" });
    }
})

// View Reminders Endpoint
app.get("/reminders", async (req, res) => {
    try {
        let data = await reminderModel.find();
        res.send(data);
    }
    catch (err) {
        console.log(err);
        res.status(500).send({ message: "Unable to fetch reminders" });
    }
})

// Add Dose History Endpoint
app.post("/addhistory", async (req, res) => {
    try {
        let data = await historyModel.create(req.body);
        res.status(201).send({ message: "Dose history added successfully", data: data });
    }
    catch (err) {
        console.log(err);
        res.status(500).send({ message: "History not added" });
    }
})

// View Dose History Endpoint
app.get("/history", async (req, res) => {
    try {
        let data = await historyModel.find();
        res.send(data);
    }
    catch (err) {
        console.log(err);
        res.status(500).send({ message: "Unable to fetch history" });
    }
})

// MongoDB Connection
mongoose.connect("mongodb://localhost:27017/MedAlert")
.then(() => {
    console.log("Connected to MongoDB");
})
.catch((err) => {
    console.log(err);
})

// Assigning a Port
app.listen(4444, () => {
    console.log("Server is running on port 4444");
})
