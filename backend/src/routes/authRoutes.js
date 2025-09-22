const express = require("express");
const { verifyToken } = require("../middleware/auth");
const { signup, login, me } = require("../controllers/authController");

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.get("/me", verifyToken, me);

module.exports = router;
