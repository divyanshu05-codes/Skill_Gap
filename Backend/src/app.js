const express = require("express");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Your existing routes
// app.use("/api/auth", authRoutes);
// app.use("/api/resume", resumeRoutes);

// Root route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Skill Gap Analyzer API is running successfully 🚀"
    });
});

// 404 handler MUST remain after all routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

module.exports = app;