import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const ROLES = ["user", "admin"];

/**
 * Email: local-part@domain with at least one dot in the domain (TLD).
 * Allows common characters in the local part; rejects obvious junk like "a@b".
 */
export const EMAIL_REGEX =
  /^[a-zA-Z0-9](?:[a-zA-Z0-9._%+-]*[a-zA-Z0-9])?@[a-zA-Z0-9](?:[a-zA-Z0-9.-]*[a-zA-Z0-9])?\.[a-zA-Z]{2,}$/;

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please enter your name."],
      trim: true,
      minlength: [1, "Name cannot be only spaces or empty."],
      maxlength: [
        120,
        "Name is too long. Use at most 120 characters.",
      ],
    },
    email: {
      type: String,
      required: [true, "Please enter your email address."],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        EMAIL_REGEX,
        "That email does not look valid. Use a format like name@example.com.",
      ],
    },
    password: {
      type: String,
      required: [true, "Please choose a password."],
      minlength: [
        6,
        "Password must be at least 6 characters long.",
      ],
      select: false,
    },
    role: {
      type: String,
      enum: {
        values: ROLES,
        message:
          "Role must be either \"user\" or \"admin\". Received: {VALUE}",
      },
      default: "user",
    },
  },
  {
    timestamps: true,
  }
);

userSchema.pre("save", async function hashPassword() {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = async function comparePassword(
  candidatePassword
) {
  return bcrypt.compare(candidatePassword, this.password);
};

export const User = mongoose.model("User", userSchema);
