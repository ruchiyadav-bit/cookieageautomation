const mongoose = require("mongoose");

const pageSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: {
      type: String,
      enum: ["cookie", "age-verification", "other"],
      default: "cookie"
    },
    domain: { type: String, default: null },
    html_content: { type: String, default: null }
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" }, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

module.exports = mongoose.model("Page", pageSchema);
