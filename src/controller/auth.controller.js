import bcrypt from "bcryptjs";
import { User } from "../models/user.model.js";
import jwt from "jsonwebtoken";

const generateAccessToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: "15m",
  });
};

const generateRefreshToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: "7d",
  });
};

//POST /api/auth/register
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
     return res.status(400).json({ message: "Email already in use" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    res.status(201).json({
      message: "User registered successfully",
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

//POST /api/auth/login

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    user.refreshToken = refreshToken;

    await user.save();

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      accessToken,
      user: { id: user._id, name: user.name, email: user.email },
    });

  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};


// POST /api/auth/logout
export const logout = async (req,res)=>{
    try {
        const token = req.cookies.refreshToken

        if(!token) return res.status(204).send()

        const user = await User.findOne({ refreshToken: token})

        if(user){
            user.refreshToken = null
            await user.save()
        }

        res.clearCookie('refreshToken')
        res.status(200).json({ message: 'Logged out successfully' })

    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
}


// GET /api/auth/me
export const getMe = async (req, res) => {
  res.status(200).json({
    user: req.user
  })
}


// POST /api/auth/refresh

export const refresh = async(req,res)=>{
    try {
        const token = req.cookies.refreshToken

        if(!token){
            return res.status(401).json({message: 'No refresh token'})
        }

        const decoded =  jwt.verify(token, process.env.JWT_REFRESH_SECRET)

        const user = await User.findById(decoded.id)

        if(!user || user.refreshToken !== token) {
            return res.status(403).json({ message: 'Invalid refresh token'})
        }

        const newAccessToken = generateAccessToken(user._id)

        res.status(200).json({accessToken: newAccessToken})

    } catch (error) {
         return res.status(403).json({ message: 'Invalid or expired refresh token' })
    }
}