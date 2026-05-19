import { db } from "./firebase";
import { doc, setDoc, getDoc, deleteDoc, Timestamp } from "firebase/firestore";

/**
 * Generates a 6-digit random code
 */
export const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

import emailjs from '@emailjs/browser';

/**
 * Saves the OTP to Firestore and attempts to send via EmailJS
 */
export const saveOTP = async (email: string, code: string, type: "registration" | "password_reset") => {
  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + 10); // Expire in 10 minutes

  await setDoc(doc(db, "verification_codes", email), {
    code,
    type,
    expiresAt: Timestamp.fromDate(expiresAt),
  });

  // LOGGING THE CODE FOR TESTING
  console.log(`%c [OTP] Code for ${email} (${type}): ${code} `, 'background: #222; color: #bada55; font-size: 20px;');

  // --- EMAILJS INTEGRATION ---
  const SERVICE_ID = "service_6j6pdrt"; 
  const TEMPLATE_ID = "template_bp4pjq7";
  const PUBLIC_KEY = "Dz5AJnIAv_8qGCc6k";

  try {
    await emailjs.send(SERVICE_ID, TEMPLATE_ID, {
      to_email: email,
      otp_code: code, // Matches standard template
      otp: code,      // Matches your custom example
      verification_type: type === "registration" ? "Registering your account" : "Resetting your password"
    }, PUBLIC_KEY);
    console.log("Email sent successfully to Gmail!");
  } catch (error) {
    console.error("EmailJS Error:", error);
  }
};

/**
 * Verifies the OTP entered by the user
 */
export const verifyOTP = async (email: string, inputCode: string, type: "registration" | "password_reset") => {
  const docRef = doc(db, "verification_codes", email);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    throw new Error("No verification code found. Please request a new one.");
  }

  const data = docSnap.data();
  const now = Timestamp.now();

  if (now.toMillis() > data.expiresAt.toMillis()) {
    await deleteDoc(docRef);
    throw new Error("Verification code has expired.");
  }

  if (data.code !== inputCode || data.type !== type) {
    throw new Error("Invalid verification code.");
  }

  // Clean up after successful verification
  await deleteDoc(docRef);
  return true;
};
