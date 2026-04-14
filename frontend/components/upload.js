// upload.js — FINAL WORKING VERSION
const fileButton = document.getElementById("file-button");
const fileInput = document.getElementById("file-input");
const fileName = document.getElementById("file-name");

// open file picker
fileButton.onclick = () => fileInput.click();

// show selected file name
fileInput.onchange = () => {
  if (fileInput.files.length > 0) {
    fileName.textContent = fileInput.files[0].name;
  }
};

document.addEventListener("DOMContentLoaded", () => {
  console.log("Upload JS loaded");

  const uploadBtn = document.getElementById("upload-confirm");
  const fileInput = document.getElementById("file-input");

  // 🔥 Create message box dynamically (no need to edit HTML)
  let message = document.getElementById("upload-message");

  if (!message) {
    message = document.createElement("div");
    message.id = "upload-message";
    message.style.marginTop = "10px";
    message.style.fontSize = "14px";
    fileInput.parentNode.appendChild(message);
  }

  function showMessage(text, color = "#00B4A6") {
    message.textContent = text;
    message.style.color = color;
  }

  // 🚨 Safety checks
  if (!uploadBtn) {
    console.error("Upload button not found (id='upload-confirm')");
    return;
  }

  if (!fileInput) {
    console.error("File input not found (id='file-input')");
    return;
  }

  // -----------------------------
  // UPLOAD HANDLER
  // -----------------------------
  uploadBtn.onclick = async () => {
    console.log("Upload button clicked");

    const file = fileInput.files[0];

    if (!file) {
      showMessage("Please select a CSV file", "#ff6b6b");
      return;
    }

    // 🔥 Get user (shared across iframe)
    let user;
    try {
      user = JSON.parse(localStorage.getItem("currentUser"));
    } catch (e) {
      user = null;
    }

    if (!user || !user.email) {
      console.error("User not found in localStorage");
      showMessage("User not logged in", "#ff6b6b");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("user_id", user.email);

    showMessage("Uploading...");

    try {
      const res = await fetch("http://localhost:3001/upload", {
        method: "POST",
        body: formData
      });

      if (!res.ok) {
        throw new Error("Server error");
      }

      const data = await res.json();

      console.log("Upload success:", data);

      showMessage("Upload successful!");

      // 🔥 Smooth redirect (important for iframe)
      setTimeout(() => {
        if (window.parent && window.parent !== window) {
          window.parent.location.href = "/frontend/dashboard/dashboard.html";
        } else {
          window.location.href = "/frontend/dashboard/dashboard.html";
        }
      }, 800);

    } catch (err) {
      console.error("Upload failed:", err);
      showMessage("Upload failed. Check server.", "#ff6b6b");
    }
  };
});