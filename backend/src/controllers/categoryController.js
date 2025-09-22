const {
  listCategories,
  createCategory,
  deleteCategory,
} = require("../services/categoryService");

async function getCategories(req, res) {
  try {
    const data = await listCategories(req.user.id);
    res.json(data);
  } catch (e) {
    res.status(e.status || 500).json({ error: e.message || "Server error" });
  }
}

async function postCategory(req, res) {
  try {
    const created = await createCategory(req.user.id, req.body.name);
    res.status(201).json(created);
  } catch (e) {
    res.status(e.status || 500).json({ error: e.message || "Server error" });
  }
}

async function removeCategory(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    await deleteCategory(req.user.id, id);
    res.status(204).send();
  } catch (e) {
    res.status(e.status || 500).json({ error: e.message || "Server error" });
  }
}

module.exports = { getCategories, postCategory, removeCategory };
