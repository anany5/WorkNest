const express = require("express");
const router = express.Router();
const Task = require("../models/Task");
const auth = require("../middleware/auth");

//Post /api/tasks - create

router.post("/", auth, async (req, res) => {
  try {
    const { title, description, status, dueDate } = req.body;
    const task = new Task({
      title,
      description,
      status,
      dueDate,
      owner: req.user._id,
    });
    await task.save();
    res.json(task);
  } catch (err) {
    console.log(err);
    res.status(500).send("Server error");
  }
});

// GET /api/tasks - list with pagination, search, filter
// query: page=1&limit=10&search=home&status=pending

router.get("/", auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, search = "", status } = req.query;
    const match = { owner: req.user._id };

    if (status) match.status = status;
    if (search) {
      match.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }
    const skip = (page - 1) * limit;
    const tasksPromise = Task.find(match)
      .sort({ createdAt: -1 })
      .skip(parseInt(skip))
      .limit(parseInt(limit));
    const countPromise = Task.countDocuments(match);

    const [tasks, total] = await Promise.all([tasksPromise, countPromise]);
    res.json({
      tasks,
      total: total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// GET /api/tasks/:id
router.get("/:id", auth, async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, owner: req.user._id });
  if (!task) return res.status(404).json({ msg: "Task not found" });
  res.json(task);
});

// PUT /api/tasks/:id - update
router.put("/:id", auth, async (req, res) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      { $set: req.body },
      { new: true }
    );
    if (!task) return res.status(404).json({ msg: "Task not found" });
    res.json(task);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// DELETE /api/tasks/:id
router.delete("/:id", auth, async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      owner: req.user._id,
    });
    if (!task) return res.status(404).json({ msg: "Task not found" });
    res.json({ msg: "Task deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

module.exports = router;
