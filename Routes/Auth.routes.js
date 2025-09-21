import express from "express";
import { signup, login, googleAuth, checkAuth, logout } from "../Controller/auth.controller.js";
import { protect } from "../Middleware/Token.js";

const router = express.Router();

router.get("/check-auth", protect, checkAuth);


router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);

router.post("/google", googleAuth);

export default router;
