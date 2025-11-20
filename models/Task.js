import mongoose from "mongoose";

const TaskSchema = new mongoose.Schema({
  userEmail: { type: String, required: true },
  title: { type: String, required: true },
  priority: { type: String, default: "Medium" },
  due: { type: String },
  status: { type: String, default: "Pending" },
  createdDate: { type: String },
  completedDate: { type: String },
  reminded: { type: Boolean, default: false },
  sharedWith: { type: String, default: "" },
  sharedBy: { type: String, default: "" },
  sharedDate: { type: String, default: "" },
});

export default mongoose.models.Task || mongoose.model("Task", TaskSchema);
