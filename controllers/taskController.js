import Task, { STATUSES, PRIORITIES } from "../models/taskModel.js";
import { AppError } from "../middleware/errorMiddleware.js";

// A MongoDB ObjectId is exactly 24 hexadecimal characters
const isValidId = (id) => /^[0-9a-fA-F]{24}$/.test(id);

// Throws a 400 error if the id in the URL is not a valid ObjectId
const checkId = (id) => {
  if (!isValidId(id)) throw new AppError(400, `Invalid task ID: "${id}"`);
};

// Escape special characters so the search text is treated as plain text, not a pattern
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Checks the request body and returns ONLY the allowed fields.
// isCreate = true  -> title is required
// isCreate = false -> (PATCH) only the fields that were sent are checked
const validateTaskData = (body = {}, isCreate) => {
  const errors = [];
  const data = {};

  if (isCreate || body.title !== undefined) {
    if (typeof body.title !== "string" || body.title.trim() === "") {
      errors.push("Title is required and cannot be empty");
    } else {
      data.title = body.title.trim();
    }
  }

  if (body.description !== undefined) {
    if (typeof body.description !== "string") errors.push("Description must be text");
    else data.description = body.description.trim();
  }

  if (body.status !== undefined) {
    if (!STATUSES.includes(body.status)) errors.push(`Status must be one of: ${STATUSES.join(", ")}`);
    else data.status = body.status;
  }

  if (body.priority !== undefined) {
    if (!PRIORITIES.includes(body.priority)) errors.push(`Priority must be one of: ${PRIORITIES.join(", ")}`);
    else data.priority = body.priority;
  }

  if (body.dueDate !== undefined) {
    // null or "" means "remove the due date"
    if (body.dueDate === null || body.dueDate === "") {
      data.dueDate = null;
    } else if (typeof body.dueDate === "number" || Number.isNaN(new Date(body.dueDate).getTime())) {
      errors.push("Due date is invalid. Use a format like 2026-12-31");
    } else {
      data.dueDate = new Date(body.dueDate);
    }
  }

  if (errors.length > 0) throw new AppError(400, "Validation failed", errors);
  return data;
};

// ---------- POST /api/tasks ----------
export const createTask = async (req, res, next) => {
  try {
    const data = validateTaskData(req.body, true);
    const task = await Task.create(data);
    res.status(201).json({ success: true, message: "Task created successfully", data: task });
  } catch (error) {
    next(error); // send the error to the central error middleware
  }
};

// ---------- GET /api/tasks?status=&priority=&search=&sort= ----------
export const getTasks = async (req, res, next) => {
  try {
    const { status, priority, search, sort = "latest" } = req.query;
    const filter = {};

    if (status !== undefined) {
      if (!STATUSES.includes(status)) throw new AppError(400, `Invalid status filter. Use: ${STATUSES.join(", ")}`);
      filter.status = status;
    }

    if (priority !== undefined) {
      if (!PRIORITIES.includes(priority)) throw new AppError(400, `Invalid priority filter. Use: ${PRIORITIES.join(", ")}`);
      filter.priority = priority;
    }

    // Case-insensitive title search
    if (search !== undefined && String(search).trim() !== "") {
      filter.title = { $regex: escapeRegex(String(search).trim()), $options: "i" };
    }

    let tasks;
    if (sort === "latest") {
      tasks = await Task.find(filter).sort({ createdAt: -1 });
    } else if (sort === "oldest") {
      tasks = await Task.find(filter).sort({ createdAt: 1 });
    } else if (sort === "dueDate") {
      // Earliest deadline first. Tasks WITHOUT a due date are pushed to the end,
      // because MongoDB would otherwise place empty dates first.
      tasks = await Task.aggregate([
        { $match: filter },
        { $addFields: { hasNoDueDate: { $cond: [{ $eq: [{ $type: "$dueDate" }, "date"] }, 0, 1] } } },
        { $sort: { hasNoDueDate: 1, dueDate: 1 } },
        { $project: { hasNoDueDate: 0 } },
      ]);
    } else {
      throw new AppError(400, "Invalid sort value. Use: latest, oldest or dueDate");
    }

    res.status(200).json({ success: true, count: tasks.length, data: tasks });
  } catch (error) {
    next(error);
  }
};

// ---------- GET /api/tasks/stats ----------
export const getTaskStats = async (req, res, next) => {
  try {
    // Group all tasks by status and count each group
    const groups = await Task.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]);

    const countFor = (status) => groups.find((group) => group._id === status)?.count || 0;
    const pending = countFor("Pending");
    const inProgress = countFor("In Progress");
    const completed = countFor("Completed");

    res.status(200).json({
      success: true,
      data: { total: pending + inProgress + completed, pending, inProgress, completed },
    });
  } catch (error) {
    next(error);
  }
};

// ---------- GET /api/tasks/:id ----------
export const getTaskById = async (req, res, next) => {
  try {
    checkId(req.params.id);
    const task = await Task.findById(req.params.id);
    if (!task) throw new AppError(404, "Task not found");
    res.status(200).json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
};

// ---------- PATCH /api/tasks/:id ----------
export const updateTask = async (req, res, next) => {
  try {
    checkId(req.params.id);
    const updates = validateTaskData(req.body, false);

    if (Object.keys(updates).length === 0) {
      throw new AppError(400, "Send at least one field to update: title, description, status, priority or dueDate");
    }

    // new: true -> return the updated task; runValidators -> check enum rules again
    const task = await Task.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!task) throw new AppError(404, "Task not found");

    res.status(200).json({ success: true, message: "Task updated successfully", data: task });
  } catch (error) {
    next(error);
  }
};

// ---------- DELETE /api/tasks/:id ----------
export const deleteTask = async (req, res, next) => {
  try {
    checkId(req.params.id);
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) throw new AppError(404, "Task not found");
    res.status(200).json({ success: true, message: "Task deleted successfully", data: task });
  } catch (error) {
    next(error);
  }
};
