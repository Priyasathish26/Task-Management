import express from "express";
import {
  createTask,
  getTasks,
  getTaskStats,
  getTaskById,
  updateTask,
  deleteTask,
} from "../controllers/taskController.js";

const router = express.Router();

router.route("/").post(createTask).get(getTasks);

// IMPORTANT: /stats must come BEFORE /:id, otherwise Express would treat "stats" as an id
router.get("/stats", getTaskStats);

router.route("/:id").get(getTaskById).patch(updateTask).delete(deleteTask);

export default router;
