const Admin = require("../model/adminSchema");
const jwt = require("jsonwebtoken");

const loginAdmin = async (req, res) => {
  let { username, password } = req.body;
  try {
    console.log(Admin);
    const admin = await Admin.findOne({ username, password });

    if (admin) {
      const authToken = jwt.sign(
        {
          id: admin._id,
          username: admin.username,
        },
        process.env.JWT_SECRET,
        { expiresIn: "1d" },
      );

      res.status(200).json({ message: "Successful", authToken });
    } else {
      res.status(400).json({ message: "Invalid Credentials" });
    }
  } catch (error) {
    res.status(500).json({ message: "Internal Server Error" });
  }
};

const registerAdmin = async (req, res) => {
  let { username, password } = req.body;
  try {
    // Check if username already exists
    const existingAdmin = await Admin.findOne({ username });
    if (existingAdmin) {
      return res.status(400).json({ message: "Username already exists" });
    }

    // Validate input
    if (!username || !password) {
      return res.status(400).json({ message: "Username and password are required" });
    }

    if (username.length < 3) {
      return res.status(400).json({ message: "Username must be at least 3 characters long" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long" });
    }

    // Create new admin
    const newAdmin = new Admin({
      id: new Date().getTime().toString(),
      username,
      password,
    });

    await newAdmin.save();

    res.status(201).json({ message: "Admin registered successfully" });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

module.exports = { loginAdmin, registerAdmin };


 