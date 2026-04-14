'use strict';

document.addEventListener('DOMContentLoaded', function () {
  console.log("Landing JS loaded");

  const uploadBtn = document.getElementById('cta-upload-data');
  const connectBtn = document.getElementById('cta-connect-bank');

  const modal = document.getElementById('popup-modal');
  const frame = document.getElementById('modal-frame');
  const title = document.getElementById('modal-title');
  const close = document.getElementById('close-modal');

  function openModal(page, modalTitle) {
    title.textContent = modalTitle;
    frame.src = page;
    modal.classList.remove('hidden');
  }

  function closeModal() {
    modal.classList.add('hidden');
    frame.src = "";
  }

  close.onclick = closeModal;

  modal.onclick = (e) => {
    if (e.target === modal) closeModal();
  };

  // -----------------------------
  // UPLOAD
  // -----------------------------
  uploadBtn.onclick = () => {
    console.log("Upload clicked");

    openModal(
      "/frontend/components/upload.html",
      "Upload Income Data"
    );
  };

  // -----------------------------
  // CONNECT
  // -----------------------------
  connectBtn.onclick = () => {
    openModal(
      "/frontend/components/connect.html",
      "Connect Bank"
    );
  };
});