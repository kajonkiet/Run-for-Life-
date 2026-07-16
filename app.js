// Run for Life 2026 - Donation Web App Javascript

document.addEventListener("DOMContentLoaded", () => {
  // Constants & State
  let webAppUrl = localStorage.getItem("run_for_life_sheet_url") || "";
  let base64Slip = "";
  let slipFileName = "";
  let slipMimeType = "";

  // DOM Elements
  const configBtn = document.getElementById("open-config-btn");
  const configModal = document.getElementById("config-modal");
  const closeConfigBtn = document.getElementById("close-config-btn");
  const configForm = document.getElementById("config-form");
  const webAppUrlInput = document.getElementById("web-app-url");
  
  const guideBtn = document.getElementById("open-guide-btn");
  const guideModal = document.getElementById("guide-modal");
  const closeGuideBtn = document.getElementById("close-guide-btn");
  const scriptCodeBlock = document.getElementById("script-code-block");
  const copyScriptBtn = document.getElementById("copy-script-btn");

  const statusIcon = document.getElementById("status-icon");
  const statusText = document.getElementById("status-text");

  const copyButtons = document.querySelectorAll(".copy-btn");
  const presetButtons = document.querySelectorAll(".preset-btn");
  const amountInput = document.getElementById("amount");

  const dropZone = document.getElementById("drop-zone");
  const slipFileInput = document.getElementById("slip-file");
  const previewBox = document.getElementById("preview-box");
  const previewImage = document.getElementById("preview-image");
  const removePreviewBtn = document.getElementById("remove-preview-btn");

  const donationForm = document.getElementById("donation-form");
  const donationFormContainer = document.getElementById("donation-form-container");
  const successContainer = document.getElementById("success-container");
  const resetFormBtn = document.getElementById("reset-form-btn");
  const submitBtn = document.getElementById("submit-btn");
  const btnSpinner = document.getElementById("btn-spinner");
  const btnText = document.getElementById("btn-text");

  const toast = document.getElementById("toast-message");
  const toastText = document.getElementById("toast-text");
  const toastIcon = document.getElementById("toast-icon");

  // Initialize
  updateConnectionStatus();
  setTransferTimeDefault();
  loadAppsScriptCode();

  // --- Functions ---

  // Set default datetime to local current time
  function setTransferTimeDefault() {
    const now = new Date();
    // Offset local timezone
    const tzoffset = now.getTimezoneOffset() * 60000; 
    const localISOTime = (new Date(now - tzoffset)).toISOString().slice(0, 16);
    document.getElementById("transfer-time").value = localISOTime;
  }

  // Toast Notifications
  function showToast(message, type = "info") {
    toastText.textContent = message;
    toast.className = "toast active " + type;
    
    // Icon setting
    if (type === "success") {
      toastIcon.className = "fa-solid fa-circle-check";
    } else if (type === "info") {
      toastIcon.className = "fa-solid fa-circle-info";
    } else {
      toastIcon.className = "fa-solid fa-triangle-exclamation";
    }

    setTimeout(() => {
      toast.classList.remove("active");
    }, 4000);
  }

  // Update Status Bar
  function updateConnectionStatus() {
    if (webAppUrl) {
      statusIcon.style.color = "var(--accent)";
      statusText.textContent = "เชื่อมต่อ Google Sheet แล้ว (ใช้งานระบบจริง)";
      webAppUrlInput.value = webAppUrl;
    } else {
      statusIcon.style.color = "#e53e3e";
      statusText.textContent = "ยังไม่ได้เชื่อมต่อ Google Sheet (ใช้โหมดจำลอง)";
      webAppUrlInput.value = "";
    }
  }

  // Copy Text to Clipboard
  copyButtons.forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const textToCopy = btn.getAttribute("data-copy");
      navigator.clipboard.writeText(textToCopy).then(() => {
        showToast("คัดลอกเรียบร้อยแล้ว: " + textToCopy, "success");
      }).catch(err => {
        showToast("ไม่สามารถคัดลอกได้", "error");
      });
    });
  });

  // Modal Dialog Actions
  const toggleModal = (modal, show) => {
    if (show) {
      modal.classList.add("active");
    } else {
      modal.classList.remove("active");
    }
  };

  configBtn.addEventListener("click", () => toggleModal(configModal, true));
  closeConfigBtn.addEventListener("click", () => toggleModal(configModal, false));
  
  guideBtn.addEventListener("click", () => toggleModal(guideModal, true));
  closeGuideBtn.addEventListener("click", () => toggleModal(guideModal, false));

  // Close modals on clicking outside content
  window.addEventListener("click", (e) => {
    if (e.target === configModal) toggleModal(configModal, false);
    if (e.target === guideModal) toggleModal(guideModal, false);
  });

  // Save Settings Form
  configForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const url = webAppUrlInput.value.trim();
    if (url === "") {
      localStorage.removeItem("run_for_life_sheet_url");
      webAppUrl = "";
      showToast("ยกเลิกการเชื่อมต่อ เปลี่ยนเป็นโหมดจำลอง", "info");
    } else if (url.startsWith("https://script.google.com/")) {
      localStorage.setItem("run_for_life_sheet_url", url);
      webAppUrl = url;
      showToast("บันทึกการตั้งค่าเชื่อมต่อเรียบร้อยแล้ว", "success");
    } else {
      showToast("กรุณากรอกลิงก์ Google Apps Script URL ให้ถูกต้อง", "error");
      return;
    }
    updateConnectionStatus();
    toggleModal(configModal, false);
  });

  // Load Apps Script Code into Modal
  function loadAppsScriptCode() {
    fetch("google-apps-script.js")
      .then(res => res.text())
      .then(code => {
        scriptCodeBlock.textContent = code;
      })
      .catch(err => {
        scriptCodeBlock.textContent = "ไม่สามารถโหลดโค้ดสคริปต์ได้ โปรดเปิดดูจากไฟล์ google-apps-script.js ในโฟลเดอร์โครงการ";
      });
  }

  // Copy code from block
  copyScriptBtn.addEventListener("click", () => {
    navigator.clipboard.writeText(scriptCodeBlock.textContent).then(() => {
      showToast("คัดลอกโค้ด Apps Script เรียบร้อย", "success");
    }).catch(() => {
      showToast("คัดลอกโค้ดล้มเหลว", "error");
    });
  });

  // Amount Presets Selection
  presetButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      // Remove active class from all presets
      presetButtons.forEach(b => b.classList.remove("active"));
      // Add active to current
      btn.classList.add("active");
      // Set input value
      amountInput.value = btn.getAttribute("data-amount");
    });
  });

  // Clear presets active when typing manually
  amountInput.addEventListener("input", () => {
    presetButtons.forEach(b => b.classList.remove("active"));
  });

  // --- Slip Upload Drag & Drop & Select ---

  const handleFileSelect = (file) => {
    if (!file) return;

    // Validate type
    if (!file.type.match("image.*")) {
      showToast("โปรดเลือกเฉพาะไฟล์รูปภาพ (JPG, PNG)", "error");
      return;
    }

    // Validate size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      showToast("ขนาดไฟล์ต้องไม่เกิน 5MB", "error");
      return;
    }

    slipFileName = file.name;
    slipMimeType = file.type;

    // Convert file to Base64
    const reader = new FileReader();
    reader.onload = (e) => {
      base64Slip = e.target.result;
      
      // Update UI Preview
      previewImage.src = base64Slip;
      dropZone.style.display = "none";
      previewBox.style.display = "block";
    };
    reader.readAsDataURL(file);
  };

  // Drag and drop events
  ["dragenter", "dragover"].forEach(eventName => {
    dropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      dropZone.classList.add("dragover");
    }, false);
  });

  ["dragleave", "drop"].forEach(eventName => {
    dropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      dropZone.classList.remove("dragover");
    }, false);
  });

  dropZone.addEventListener("drop", (e) => {
    const dt = e.dataTransfer;
    const file = dt.files[0];
    handleFileSelect(file);
  });

  dropZone.addEventListener("click", () => {
    slipFileInput.click();
  });

  slipFileInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    handleFileSelect(file);
  });

  removePreviewBtn.addEventListener("click", () => {
    base64Slip = "";
    slipFileName = "";
    slipMimeType = "";
    slipFileInput.value = "";
    previewImage.src = "";
    previewBox.style.display = "none";
    dropZone.style.display = "block";
  });

  // --- Form Submission & Validation ---

  donationForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const firstName = document.getElementById("first-name").value.trim();
    const lastName = document.getElementById("last-name").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const amount = amountInput.value.trim();
    const transferTime = document.getElementById("transfer-time").value;

    // Validate fields
    if (!firstName || !lastName || !phone || !amount || !transferTime) {
      showToast("กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน", "error");
      return;
    }

    if (!base64Slip) {
      showToast("กรุณาแนบหลักฐานการโอนเงิน (สลิป)", "error");
      return;
    }

    const formData = {
      firstName,
      lastName,
      phone,
      amount,
      transferTime,
      slipBase64: base64Slip,
      slipName: slipFileName,
      slipType: slipMimeType
    };

    // Toggle loading UI
    submitBtn.disabled = true;
    btnSpinner.style.display = "inline-block";
    btnText.textContent = "กำลังส่งข้อมูล...";

    if (webAppUrl) {
      // Direct Web App submission
      sendToGoogleSheets(formData);
    } else {
      // Simulate submission
      simulateSubmission(formData);
    }
  });

  // Direct script API post
  function sendToGoogleSheets(data) {
    fetch(webAppUrl, {
      method: "POST",
      mode: "cors",
      body: JSON.stringify(data),
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      }
    })
    .then(res => {
      if (!res.ok) {
        throw new Error("HTTP error " + res.status);
      }
      return res.json();
    })
    .then(resData => {
      if (resData.status === "success") {
        showSuccessView();
        showToast("บันทึกข้อมูลและอัปโหลดสลิปเรียบร้อยแล้ว", "success");
      } else {
        throw new Error(resData.message || "เกิดข้อผิดพลาดในการบันทึก");
      }
    })
    .catch(err => {
      console.error(err);
      // Fallback: Web App could execute but cause CORS block on local file system (though it redirects).
      // If it wrote to the sheet successfully, we check if it is still a CORS block but request completed.
      // Often, a network error with redirection in Apps Script can be treated gracefully.
      showToast("ไม่สามารถเชื่อมต่อระบบหลังบ้านได้: " + err.message, "error");
      
      // We will still allow user to see success or retry
      submitBtn.disabled = false;
      btnSpinner.style.display = "none";
      btnText.innerHTML = `<i class="fa-solid fa-heart"></i> ยืนยันการร่วมบริจาค`;
    });
  }

  // Simulation mode
  function simulateSubmission(data) {
    setTimeout(() => {
      // Log data to console
      console.log("Simulated Sheet Data Submitted:", {
        timestamp: new Date(),
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        amount: data.amount,
        transferTime: data.transferTime,
        slipName: data.slipName,
        slipBase64Length: data.slipBase64.length
      });

      // Save to localStorage list
      const savedList = JSON.parse(localStorage.getItem("mock_donations") || "[]");
      savedList.push({
        timestamp: new Date().toISOString(),
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone,
        amount: data.amount,
        transferTime: data.transferTime,
        slipName: data.slipName
      });
      localStorage.setItem("mock_donations", JSON.stringify(savedList));

      // Done
      showSuccessView(true);
      showToast("ระบบจำลอง: บันทึกข้อมูลจำลองสำเร็จ", "success");
    }, 2000);
  }

  function showSuccessView(isSimulated = false) {
    // Hide form, show success
    donationFormContainer.style.display = "none";
    successContainer.style.display = "block";
    
    // Change text slightly if simulated
    const successNote = successContainer.querySelector("p");
    const highlightBox = successContainer.querySelector("div");
    
    if (isSimulated) {
      highlightBox.innerHTML = `<p style="margin: 0; font-size: 0.95rem; color: #718096; font-weight: 500;">
        [โหมดจำลอง] ข้อมูลถูกบันทึกลงใน Browser LocalStorage แล้วชั่วคราว<br>
        กรุณาตั้งค่าเชื่อมต่อ Google Sheets จริงเพื่อใช้งานระบบสมบูรณ์แบบ
      </p>`;
      highlightBox.style.backgroundColor = "#edf2f7";
      highlightBox.style.borderColor = "#cbd5e0";
    } else {
      highlightBox.innerHTML = `<p style="margin: 0; font-size: 0.95rem; color: var(--primary); font-weight: 500;">
        ข้อมูลของคุณได้บันทึกลง Google Sheets และไฟล์สลิปถูกอัปโหลดขึ้น Google Drive เรียบร้อยแล้ว!
      </p>`;
      highlightBox.style.backgroundColor = "var(--primary-light)";
      highlightBox.style.borderColor = "rgba(27, 94, 32, 0.2)";
    }

    // Trigger Celebratory Confetti
    triggerConfetti();
  }

  // Reset form to start a new donation
  resetFormBtn.addEventListener("click", () => {
    // Clear inputs
    donationForm.reset();
    presetButtons.forEach(b => b.classList.remove("active"));
    
    // Clear Slip Attachment
    base64Slip = "";
    slipFileName = "";
    slipMimeType = "";
    previewImage.src = "";
    previewBox.style.display = "none";
    dropZone.style.display = "block";
    
    // Restore button state
    submitBtn.disabled = false;
    btnSpinner.style.display = "none";
    btnText.innerHTML = `<i class="fa-solid fa-heart"></i> ยืนยันการร่วมบริจาค`;
    
    // Set time again
    setTransferTimeDefault();

    // Toggle views
    successContainer.style.display = "none";
    donationFormContainer.style.display = "block";
  });

  // --- Confetti Animation Helper ---
  function triggerConfetti() {
    const colors = ["#1b5e20", "#00a859", "#ff9100", "#ffd600", "#e65100"];
    const container = document.body;
    
    for (let i = 0; i < 60; i++) {
      const confetti = document.createElement("div");
      confetti.classList.add("confetti");
      
      // Random styles
      confetti.style.left = Math.random() * 100 + "vw";
      confetti.style.top = -10 - (Math.random() * 20) + "px";
      confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      confetti.style.width = Math.random() * 12 + 6 + "px";
      confetti.style.height = Math.random() * 12 + 6 + "px";
      confetti.style.transform = `rotate(${Math.random() * 360}deg)`;
      
      // Random animation parameters
      const duration = Math.random() * 1.5 + 1.5;
      const delay = Math.random() * 0.5;
      confetti.style.animation = `confettiFall ${duration}s ease-out ${delay}s infinite`;
      
      container.appendChild(confetti);
      
      // Cleanup after one loop
      setTimeout(() => {
        confetti.remove();
      }, (duration + delay) * 1000);
    }
  }
});
