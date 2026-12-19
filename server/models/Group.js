
import mongoose from "mongoose";

const groupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    members: {
      type: [String],
      required: true,
      validate: {
        validator: function (members) {
          return (
            members.length >= 2 &&
            members.length <= 6 &&
            members.every((member) => member.trim().length > 0)
          );
        },
        message: "A group must have between 2 and 6 valid members.",
      },
    },
  },
  { timestamps: true }
);

const Group = mongoose.model("Group", groupSchema);

export default Group;
