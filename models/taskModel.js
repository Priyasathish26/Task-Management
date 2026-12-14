import mongoose from "mongoose";

// Allowed values are exported so the controller can reuse them for validation
export const STATUSES = ["Pending", "In Progress", "Completed"];
export const PRIORITIES = ["Low", "Medium", "High"];

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true, // removes extra spaces at the start and end
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    status: {
      type: String,
      enum: { values: STATUSES, message: "Status must be Pending, In Progress or Completed" },
      default: "Pending",
    },
    priority: {
      type: String,
      enum: { values: PRIORITIES, message: "Priority must be Low, Medium or High" },
      default: "Medium",
    },
    dueDate: {
      type: Date,
    },
  },
  { timestamps: true } // Mongoose adds createdAt and updatedAt automatically
);

const Task = mongoose.model("Task", taskSchema);

export default Task;
