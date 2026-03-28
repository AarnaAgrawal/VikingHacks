const contactForm = document.getElementById("contact-form");
const contactName = document.getElementById("contact-name");
const contactEmail = document.getElementById("contact-email");
const contactType = document.getElementById("contact-type");
const contactMessage = document.getElementById("contact-message");
const contactFeedback = document.getElementById("contact-feedback");
const contactSubmit = document.getElementById("contact-submit");

contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = contactName.value.trim();
    const email = contactEmail.value.trim();
    const message = contactMessage.value.trim();

    if (!name || !email || !message) {
        contactFeedback.textContent = "Please fill in your name, email, and message first.";
        contactFeedback.className = "form-feedback is-error";
        return;
    }

    if (!email.includes("@") || !email.includes(".")) {
        contactFeedback.textContent = "Please enter a valid-looking email address.";
        contactFeedback.className = "form-feedback is-error";
        return;
    }

    const originalLabel = contactSubmit.textContent;
    contactSubmit.disabled = true;
    contactSubmit.textContent = "Sending...";

    window.setTimeout(() => {
        contactFeedback.textContent = `Message sent. Thanks, ${name}. Your ${contactType.value.toLowerCase()} was received by support@starscholarshelp.com.`;
        contactFeedback.className = "form-feedback is-success";
        contactForm.reset();
        contactSubmit.disabled = false;
        contactSubmit.textContent = originalLabel;
    }, 700);
});
