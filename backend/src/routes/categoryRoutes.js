const express = require("express");
const { verifyToken } = require("../middleware/auth");
const {
  getCategories,
  postCategory,
  removeCategory,
} = require("../controllers/categoryController");

const router = express.Router();

router.get("/", verifyToken, getCategories);
router.post("/", verifyToken, postCategory);
router.delete("/:id", verifyToken, removeCategory);

module.exports = router;
