import bcrypt from 'bcryptjs';
import { User } from '../Model/User.model.js';
import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const generatetoken = (user) => {
  return jwt.sign(
    { id: user._id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// ------------------- Signup ------------------- //
export const signup = async (req, res) => {
  try {
    const { firstname, lastname, email, password } = req.body;

    const existinguser = await User.findOne({ email });
    if (existinguser) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }

    const hashedpassword = await bcrypt.hash(password, 10);

    const newuser = await User.create({
      firstname,
      lastname,
      email,
      password: hashedpassword,
      isVerified: true,
    });

    const token = generatetoken(newuser);
    return res.status(201).json({ user: newuser, token });

  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// ------------------- Login ------------------- //
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ success: false, message: "User Not Found" });

    const ismatch = await bcrypt.compare(password, user.password);
    if (!ismatch) return res.status(400).json({ message: "Invalid Credentials" });

    const token = generatetoken(user);
    res.json({ user, token });

  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const logout = async (req, res) => {
	res.clearCookie("token");
	res.status(200).json({ success: true, message: "Logged out successfully" });
};

// ------------------- Google Auth ------------------- //
export const googleAuth = async (req, res) => {
  try {
    const { token } = req.body;

    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { email, name } = payload;

    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        email,
        firstname: name,
        lastname: "",
        password: "",
        isVerified: true,
      });
    }

    const jwttoken = generatetoken(user);
    res.json({ user,token:jwttoken });

  } catch (error) {
    res.status(500).json({ message: "Google authentication failed", error: error.message });
  }
};

export const checkAuth = async (req, res) => {
	try {
		const user = await User.findById(req.userId).select("-password");
		if (!user) {
			return res.status(400).json({ success: false, message: "User not found" });
		}

		res.status(200).json({ success: true, user });
	} catch (error) {
		console.log("Error in checkAuth ", error);
		res.status(400).json({ success: false, message: error.message });
	}
};
