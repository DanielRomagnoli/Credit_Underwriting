// main.js

console.log("Frontend loaded successfully");

// Root container
const app = document.getElementById("app");

// -----------------------------
// BASIC APP INIT (TEMP)
// -----------------------------

function initApp() {
  app.innerHTML = `
    <h1>GigScore</h1>
    <p>Frontend is working</p>
    <button id="testBtn">Test Button</button>
  `;

  // Test interaction
  document.getElementById("testBtn").addEventListener("click", () => {
    console.log("Button clicked");
    alert("Frontend is interactive");
  });
}

// Run app
initApp();