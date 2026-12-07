// =========================================================================
// KT - Knowledge in Technology
// Google Apps Script Web App URL (Connects Google Sheets + kt.tect@gmail.com)
// Paste your deployed Google Apps Script Web App URL inside the quotes below:
// =========================================================================
//YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE
//const GOOGLE_SCRIPT_WEBAPP_URL = "YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE";
const GOOGLE_SCRIPT_WEBAPP_URL = "https://script.google.com/macros/s/AKfycbzYAYTz3Wn13gEwTxyC9kvdkXew7fR_fpA6-MRBwvueOE_JZ1_q8qpvZaC7eRQ79yXs/exec";
const BUSINESS_EMAIL = "kt.tect@gmail.com";

// Mobile navigation toggle
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    navLinks.classList.toggle("active");
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("active");
    });
  });
}

// Dynamic copyright year
const yearEl = document.getElementById("year");
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

// Contact form submission -> Google Drive Sheet + Email to kt.tect@gmail.com
const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const submitBtn = document.getElementById("submitBtn");

if (contactForm) {
  contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const email = document.getElementById("email").value.trim();
    const service = document.getElementById("service").value;
    const message = document.getElementById("message").value.trim();

    if (!name || !phone || !email || !message) {
      formStatus.className = "form-status error";
      formStatus.textContent = "Please fill in all required fields.";
      return;
    }

    const payload = {
      submittedAt: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
      name: name,
      phone: phone,
      email: email,
      service: service,
      message: message
    };

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending Query...";
    formStatus.className = "form-status";
    formStatus.textContent = "Submitting your request...";

    // Check if Google Apps Script Web App URL is configured
    const isConfigured =
      GOOGLE_SCRIPT_WEBAPP_URL &&
      GOOGLE_SCRIPT_WEBAPP_URL !== "YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE";

    if (isConfigured) {
      try {
        await fetch(GOOGLE_SCRIPT_WEBAPP_URL, {
          method: "POST",
          mode: "no-cors",
          headers: {
            "Content-Type": "text/plain;charset=utf-8"
          },
          body: JSON.stringify(payload)
        });

        formStatus.className = "form-status success";
        formStatus.textContent = `Thank you, ${name}! Your query for "${service}" has been recorded and emailed to ${BUSINESS_EMAIL}.`;
        contactForm.reset();
      } catch (error) {
        formStatus.className = "form-status error";
        formStatus.textContent =
          "Could not reach the server. Opening your email client as backup...";
        openMailBackup(payload);
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Submit Query";
      }
    } else {
      // Fallback to mailto: kt.tect@gmail.com until Google Apps Script URL is added
      formStatus.className = "form-status success";
      formStatus.textContent = `Opening your email app to send this query directly to ${BUSINESS_EMAIL}...`;
      openMailBackup(payload);
      submitBtn.disabled = false;
      submitBtn.textContent = "Submit Query";
    }
  });
}

function openMailBackup(data) {
  const subject = encodeURIComponent(`KT IT Service Query: ${data.service} - ${data.name}`);
  const body = encodeURIComponent(
    `Name: ${data.name}
` +
    `Phone / WhatsApp: ${data.phone}
` +
    `Email: ${data.email}
` +
    `Service Requested: ${data.service}
` +
    `Submitted At: ${data.submittedAt}

` +
    `Message:
${data.message}`
  );
  window.location.href = `mailto:${BUSINESS_EMAIL}?subject=${subject}&body=${body}`;
}
