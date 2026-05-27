import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth.js";
import favoriteRoutes from "./routes/favorites.js";

const app = express();

app.use(cors());
app.use(express.json());

/* ROUTES */
app.use("/api/auth", authRoutes);
app.use("/api/favorites", favoriteRoutes);

app.listen(5000, () => {
    console.log("🚀 Server running on port 5000");
});