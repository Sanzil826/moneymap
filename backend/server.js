const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { PrismaClient } = require("@prisma/client");

const app = express();
const prisma = new PrismaClient();

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

app.use(cors());
app.use(express.json());

// Icon mapping for category names
const getIconForCategory = (name) => {
  const n = String(name || "").toLowerCase();
  const map = {
    food: "fa-solid fa-utensils",
    transport: "fa-solid fa-bus",
    transportation: "fa-solid fa-bus",
    shopping: "fa-solid fa-bag-shopping",
    entertainment: "fa-solid fa-film",
    health: "fa-solid fa-heart-pulse",
    utilities: "fa-solid fa-bolt",
    education: "fa-solid fa-graduation-cap",
    travel: "fa-solid fa-plane",
    miscellaneous: "fa-solid fa-shapes",
    others: "fa-solid fa-shapes",
    rent: "fa-solid fa-house",
  };
  return map[n] || "fa-solid fa-shapes";
};

app.post("/signup", async (req, res) => {
  try {
    const { f_name, l_name, email, password } = req.body;

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(400).json({ error: "Email already registered" });
    }

    // Password hashing
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = await prisma.user.create({
      data: {
        firstName: f_name,
        lastName: l_name,
        email: email,
        password: hashedPassword,
      },
    });

    // Create JWT token
    const token = jwt.sign(
      {
        id: newUser.id,
        email: newUser.email,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
      },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    // Remove password from response using spread operator
    const { password: _, ...userWithoutPassword } = newUser;
    res.status(201).json({
      ...userWithoutPassword,
      token,
    });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ error: "Error creating user" });
  }
});

// Login endpoint
app.post("/login", async (req, res) => {
  try {
    console.log("Login request received:", req.body);
    const { email, password } = req.body;

    // Find user by email
    console.log("Looking for user with email:", email);
    const user = await prisma.user.findUnique({
      where: { email },
    });
    console.log("User found:", user ? "Yes" : "No");

    if (!user) {
      console.log("No user found with this email");
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // Compare password
    console.log("Comparing passwords...");
    const validPassword = await bcrypt.compare(password, user.password);
    console.log("Password valid:", validPassword ? "Yes" : "No");

    if (!validPassword) {
      console.log("Invalid password");
      return res.status(401).json({ error: "Invalid email or password" });
    }

    // Create JWT token
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    console.log("Generated token:", token);

    //response without password
    const response = {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      createdAt: user.createdAt,
      token: token,
    };

    console.log("Login response:", response);
    res.status(200).json(response);
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Error during login" });
  }
});

// JWT verification middleware
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: "Access token required" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Invalid token" });
  }
};

// Get current user from token
app.get("/me", verifyToken, (req, res) => {
  res.json({
    id: req.user.id,
    email: req.user.email,
    firstName: req.user.firstName,
    lastName: req.user.lastName,
  });
});

// Get categories for current user
app.get("/categories", verifyToken, async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true, icon: true, createdAt: true },
    });
    res.json(categories);
  } catch (error) {
    console.error("Get categories error:", error);
    res.status(500).json({ error: "Error fetching categories" });
  }
});

// Create a new category for current user
app.post("/categories", verifyToken, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || typeof name !== "string") {
      return res.status(400).json({ error: "Category name is required" });
    }

    const currentCount = await prisma.category.count({
      where: { userId: req.user.id },
    });
    if (currentCount >= 10) {
      return res.status(400).json({ error: "Category limit reached (10)" });
    }

    const existing = await prisma.category.findFirst({
      where: { userId: req.user.id, name },
    });
    if (existing) {
      return res.status(409).json({ error: "Category already exists" });
    }

    const icon = getIconForCategory(name);
    const created = await prisma.category.create({
      data: {
        userId: req.user.id,
        name,
        icon,
      },
      select: { id: true, name: true, icon: true, createdAt: true },
    });
    res.status(201).json(created);
  } catch (error) {
    console.error("Create category error:", error);
    res.status(500).json({ error: "Error creating category" });
  }
});

// Delete a category for current user
app.delete("/categories/:id", verifyToken, async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });

    // Ensure it belongs to current user
    const cat = await prisma.category.findUnique({ where: { id } });
    if (!cat || cat.userId !== req.user.id) {
      return res.status(404).json({ error: "Category not found" });
    }

    await prisma.category.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    console.error("Delete category error:", error);
    res.status(500).json({ error: "Error deleting category" });
  }
});

// Get user by ID endpoint
app.get("/users/:id", async (req, res) => {
  try {
    const userId = parseInt(req.params.id, 10);

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json(user);
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({ error: "Error fetching user" });
  }
});

const PORT = process.env.PORT || 8081;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
