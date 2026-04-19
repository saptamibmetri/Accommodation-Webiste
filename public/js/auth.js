import { auth } from "./firebase.js";

import {
  RecaptchaVerifier,
  signInWithPhoneNumber
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

let confirmationResult;

// 🔹 Send OTP
window.sendOtp = async function () {
  const raw = document.getElementById("phone").value.trim();
  const phone = "+91" + raw;

  // 🔒 Basic validation
  if (!raw || raw.length !== 10) {
    if (window.showError) {
      window.showError("Enter valid 10-digit phone number");
    } else {
      alert("Enter valid phone number");
    }
    return;
  }

  try {
    // 🔄 Show loading (for styled UI)
    if (window.setLoading) {
      window.setLoading("sendOtpBtn", true);
    }

    // ✅ Create reCAPTCHA only once
    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(
        auth,
        "recaptcha-container",
        {
          size: "invisible",
        }
      );

      await window.recaptchaVerifier.render();
    }

    const appVerifier = window.recaptchaVerifier;

    // 🔥 Send OTP
    confirmationResult = await signInWithPhoneNumber(
      auth,
      phone,
      appVerifier
    );

    console.log("OTP sent to:", phone);

    // ✅ Switch to OTP UI (for styled page)
    if (window.showOtpStep) {
      window.showOtpStep(raw);
    }

    // ✅ Success message
    if (window.showSuccess) {
      window.showSuccess("OTP sent successfully ✅");
    } else {
      alert("OTP sent successfully");
    }

  } catch (error) {
    console.error("OTP Error:", error);

    // ❗ Reset reCAPTCHA if failed
    if (window.recaptchaVerifier) {
      window.recaptchaVerifier.clear();
      window.recaptchaVerifier = null;
    }

    if (window.showError) {
      window.showError("Failed to send OTP. Try again.");
    } else {
      alert("Error sending OTP ❌");
    }

  } finally {
    // 🔄 Stop loading
    if (window.setLoading) {
      window.setLoading("sendOtpBtn", false);
    }
  }
};


window.verifyOtp = async function () {

  // 🔥 Detect if OTP boxes exist (styled UI)
  let otp = "";

  const otpBoxes = document.querySelectorAll(".otp-box");

  if (otpBoxes.length > 0) {
    // ✅ Styled UI → read from boxes
    otp = [...otpBoxes].map(b => b.value).join("");
  } else {
    // ✅ Simple UI → read from input
    otp = document.getElementById("otp").value.trim();
  }

  console.log("OTP:", otp); // DEBUG

  if (!otp || otp.length !== 6) {
    alert("Enter valid 6-digit OTP");
    return;
  }

  if (!confirmationResult) {
    alert("Please request OTP first");
    return;
  }

  try {
    const result = await confirmationResult.confirm(otp);
    const user = result.user;

    const idToken = await user.getIdToken();

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        token: idToken,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Login failed");
    }

    console.log("Backend response:", data);

    alert("Login successful 🎉");

    window.location.href = "/home";

  } catch (error) {
    console.error("Verify Error:", error);
    alert(error.message || "Invalid OTP ❌");
  }
};