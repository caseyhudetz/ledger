const email = "eastlakeviewledger@gmail.com";
let messageTimer;

async function copyEmail(event) {
  const copyMessage = event.currentTarget.parentElement.querySelector(".copy-message");

  try {
    await navigator.clipboard.writeText(email);
  } catch {
    const textArea = document.createElement("textarea");
    textArea.value = email;
    textArea.style.position = "fixed";
    textArea.style.opacity = "0";
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand("copy");
    textArea.remove();
  }

  window.clearTimeout(messageTimer);
  document.querySelectorAll(".copy-message").forEach((message) => {
    message.classList.remove("is-visible");
    message.textContent = "";
  });
  copyMessage.textContent = "Email copied to clipboard";
  copyMessage.classList.add("is-visible");
  messageTimer = window.setTimeout(() => {
    copyMessage.classList.remove("is-visible");
    copyMessage.textContent = "";
  }, 1800);
}

document.querySelectorAll(".copy-email").forEach((button) => {
  button.addEventListener("click", copyEmail);
});


// Submit directly to the Google Apps Script endpoint through an invisible form target.
// Google Apps Script does not provide a readable cross-origin response, so avoid
// falsely asserting that an email was successfully stored.
document.querySelectorAll(".subscribe-form").forEach((form) => {
  const frame = form.parentElement.querySelector(".signup-frame");
  const status = form.parentElement.querySelector(".signup-status");
  const button = form.querySelector('button[type="submit"]');
  let submitted = false;

  form.addEventListener("submit", (event) => {
    if (!form.reportValidity()) {
      event.preventDefault();
      return;
    }
    submitted = true;
    button.disabled = true;
    status.textContent = "Submitting…";
  });

  frame.addEventListener("load", () => {
    if (!submitted) return;
    submitted = false;
    button.disabled = false;
    status.textContent = "Submission sent. Thank you!";
    form.reset();
    form.dispatchEvent(new CustomEvent("ledger:subscribed", { bubbles: true }));
  });
});

// Signup dialog. The button links to the footer form, so it still works without this script.
{
  const dialog = document.querySelector("#signup-dialog");
  const opener = document.querySelector(".signup-open");
  const footer = document.querySelector(".site-footer");

  if (dialog && opener && typeof dialog.showModal === "function") {
    const open = () => {
      if (!dialog.open) dialog.showModal();
    };
    const openFromHash = () => {
      if (window.location.hash === "#signup") open();
    };

    opener.addEventListener("click", (event) => {
      event.preventDefault();
      open();
    });
    dialog.querySelector(".signup-close").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      const inside = event.clientX >= box.left && event.clientX <= box.right
        && event.clientY >= box.top && event.clientY <= box.bottom;
      if (!inside) dialog.close();
    });
    dialog.addEventListener("close", () => {
      if (window.location.hash === "#signup") {
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
      }
    });
    window.addEventListener("hashchange", openFromHash);
    openFromHash();
  }

  if (opener) {
    const key = "ledger-subscribed";
    const hide = () => { opener.hidden = true; };
    try { if (window.localStorage.getItem(key)) hide(); } catch { /* storage unavailable */ }
    document.addEventListener("ledger:subscribed", () => {
      hide();
      try { window.localStorage.setItem(key, "1"); } catch { /* storage unavailable */ }
    });
    // Step aside while the footer form is on screen.
    if (footer && "IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        opener.classList.toggle("is-tucked", entry.isIntersecting);
      }).observe(footer);
    }
  }
}
