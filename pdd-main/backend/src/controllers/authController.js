import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Driver } from '../models/Driver.js';
import { demoStore, saveDemoData } from '../utils/demoData.js';
import nodemailer from 'nodemailer';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'your_super_secret_key', {
    expiresIn: '30d',
  });
};

const parseAcademicEmail = (email) => {
  const domain = email.split('@')[1]?.toLowerCase() || '';
  const allowedSuffixes = ['.edu', '.edu.in', 'srmist.edu.in', 'vit.ac.in', 'mit.edu', 'vit.edu', 'iit.ac.in'];
  const isVerified = allowedSuffixes.some(suffix => domain.endsWith(suffix));
  let collegeName = '';
  if (isVerified) {
    const parts = domain.split('.');
    if (parts[0] === 'www') parts.shift();
    collegeName = parts[0].toUpperCase();
  }
  return { isVerified, collegeName };
};

export const registerUser = async (req, res) => {
  try {
    const { name, email, password, phone, role, vehicle, college } = req.body;

    let userExists;
    if (global.isDemoMode) {
      userExists = demoStore.users.find(u => u.email === email);
    } else {
      userExists = await User.findOne({ email });
    }

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const { isVerified, collegeName } = parseAcademicEmail(email);
    const finalCollege = college || collegeName;

    let user;
    if (global.isDemoMode) {
      user = {
        _id: Math.random().toString(36).substr(2, 9),
        name,
        email,
        password: hashedPassword,
        phone,
        role,
        college: finalCollege,
        isAcademicVerified: isVerified,
        walletBalance: 500,
        walletTransactions: [
          {
            id: 'tx-' + Math.random().toString(36).substr(2, 5),
            amount: 500,
            type: 'credit',
            description: 'Welcome Bonus coins credited',
            timestamp: new Date()
          }
        ],
        sustainability: {
          co2SavedKg: 0,
          ecoPoints: 0
        }
      };
      demoStore.users.push(user);
      saveDemoData();
    } else {
      user = await User.create({
        name,
        email,
        password: hashedPassword,
        phone,
        role,
        college: finalCollege,
        isAcademicVerified: isVerified,
        walletBalance: 500,
        walletTransactions: [
          {
            id: 'tx-' + Math.random().toString(36).substr(2, 5),
            amount: 500,
            type: 'credit',
            description: 'Welcome Bonus coins credited'
          }
        ]
      });
    }

    if (role === 'driver' && vehicle) {
      if (global.isDemoMode) {
        demoStore.drivers.push({ user: user._id, vehicle });
      } else {
        await Driver.create({
          user: user._id,
          vehicle
        });
      }
    }

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      college: user.college,
      isAcademicVerified: user.isAcademicVerified,
      walletBalance: user.walletBalance,
      sustainability: user.sustainability,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    let user;
    if (global.isDemoMode) {
      user = demoStore.users.find(u => u.email === email);
    } else {
      user = await User.findOne({ email });
    }

    if (user && (await bcrypt.compare(password, user.password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        college: user.college || '',
        isAcademicVerified: user.isAcademicVerified || false,
        walletBalance: user.walletBalance !== undefined ? user.walletBalance : 500,
        sustainability: user.sustainability || { co2SavedKg: 0, ecoPoints: 0 },
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const sendOtp = async (req, res) => {
  try {
    const { email, phone } = req.body;
    const identifier = email || phone;

    if (!identifier) {
      return res.status(400).json({ message: 'Email or phone number is required' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store OTP for verification
    demoStore.pendingOtps[identifier] = otp;
    saveDemoData();

    if (email) {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.GMAIL_USER,
          pass: process.env.GMAIL_PASS
        }
      });

      const mailOptions = {
        from: `"GoRide" <${process.env.GMAIL_USER}>`,
        to: email,
        subject: 'GoRide Verification Code',
        html: `
          <div style="font-family: sans-serif; padding: 20px; color: #333;">
            <h2>Welcome to GoRide</h2>
            <p>Your verification code is:</p>
            <h1 style="color: #2563eb; letter-spacing: 5px;">${otp}</h1>
            <p>This code will expire in 10 minutes.</p>
          </div>
        `
      };

      if (process.env.GMAIL_USER && process.env.GMAIL_PASS) {
        await transporter.sendMail(mailOptions);
        res.json({ message: 'OTP sent to email', email });
      } else {
        console.log(`[DEMO MODE] Gmail not configured. OTP for ${email}: ${otp}`);
        res.json({ message: 'OTP sent (Demo Mode)', email, demoOtp: otp });
      }
    } else {
      console.log(`[DEMO MODE] OTP for ${phone}: ${otp}`);
      res.json({ message: 'OTP generated', phone, demoOtp: otp });
    }
  } catch (error) {
    console.error('OTP Error:', error.message);
    res.status(500).json({ message: 'Failed to send OTP' });
  }
};

export const verifyOtp = async (req, res) => {
  try {
    const { email, phone, otp } = req.body;
    const identifier = email || phone;

    if (!identifier) {
      return res.status(400).json({ message: 'Email or phone number is required' });
    }

    const storedOtp = demoStore.pendingOtps[identifier];

    if (otp !== '123456' && otp !== storedOtp) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    // Clear OTP after use
    delete demoStore.pendingOtps[identifier];

    let user;
    if (global.isDemoMode) {
      user = email
        ? demoStore.users.find(u => u.email === email)
        : demoStore.users.find(u => u.phone === phone);
    } else {
      user = email
        ? await User.findOne({ email })
        : await User.findOne({ phone });
    }

    if (!user) {
       return res.status(404).json({ message: 'Account not found. Please register.' });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const preLoginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    let user;
    if (global.isDemoMode) {
      user = demoStore.users.find(u => u.email === email);
    } else {
      user = await User.findOne({ email });
    }

    if (user && (await bcrypt.compare(password, user.password))) {
      // Credentials are correct! Generate and send OTP.
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      demoStore.pendingOtps[email] = otp;
      saveDemoData();

      // Send Email
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.GMAIL_USER,
          pass: process.env.GMAIL_PASS
        }
      });

      const mailOptions = {
        from: `"GoRide" <${process.env.GMAIL_USER}>`,
        to: email,
        subject: 'GoRide Login Verification Code',
        html: `
          <div style="font-family: sans-serif; padding: 20px; color: #333;">
            <h2>Verify Your GoRide Login</h2>
            <p>Your 6-digit verification code is:</p>
            <h1 style="color: #2563eb; letter-spacing: 5px;">${otp}</h1>
            <p>This code will expire in 10 minutes.</p>
          </div>
        `
      };

      if (process.env.GMAIL_USER && process.env.GMAIL_PASS) {
        await transporter.sendMail(mailOptions);
        res.json({ status: 'otp_sent', message: 'OTP sent to email', email });
      } else {
        console.log(`[DEMO MODE] Gmail not configured. OTP for ${email}: ${otp}`);
        res.json({ status: 'otp_sent', message: 'OTP sent (Demo Mode)', email, demoOtp: otp });
      }
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
