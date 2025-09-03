const User = require("../models/auth-model");
const bcrypt = require("bcryptjs");

const handleField = (fields) => {
  let errors = [];

  for (let [field, value] of Object.entries(fields)) {
    if (!value || value.trim() === "") {
      errors.push({ message: `${field} is required` });
    }
  }

  return errors;
};

const isEmailValid = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  return emailRegex.test(email);
};

const isPasswordValid = (password) => {
  return password.length >= 8;
};

const register = async (req, res) => {
  const { name, email, password } = req.body;

  let errors = handleField({ name, email, password });

  if (email && !isEmailValid(email)) {
    errors.push({ field: "email", message: "Invalid email format." });
  }

  if (password && !isPasswordValid(password)) {
    errors.push({
      field: "password",
      message: "Password must be at least 8 characters.",
    });
  }

  if (errors.length > 0) {
    return res.status(400).json(errors);
  }

  try {
    const emailExists = await User.findUserByEmail(email);

    if (emailExists) {
      return res.status(400).json({ message: "Email already exist" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.createUser(name, email, hashedPassword);
    res.status(201).json({ message: "User has been created." });
  } catch (error) {
    console.error(error);
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;

  const errors = handleField({ email, password });
  if (errors.length > 0) return res.status(400).json(errors);

  try {
    const user = await User.findUserByEmail(email);
    if (!user) return res.status(401).json({ message: "Email doesn't exist." });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid password." });

    res.status(200).json({
      message: "Login sucessfully",
      name: user.name,
      email: user.email,
    });
  } catch (error) {
    console.error(error);
  }
};

module.exports = { register, login };
