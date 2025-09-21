// File: frontend/public/js/contact.js

document.addEventListener('DOMContentLoaded', function() {
    // Initialize EmailJS with your Public Key
    (function(){
        emailjs.init("poOsVjps82foS4jTo"); // 🔑 Your Public Key
    })();
  
    const contactForm = document.getElementById('contactForm');
    const statusMsg = document.getElementById('statusMsg');
  
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
  
        statusMsg.textContent = 'Sending...';
        statusMsg.style.color = 'black';
  
        // ✅ These IDs must exactly match your EmailJS template variables
        const templateParams = {
            from_name: document.getElementById('name').value,
            from_email: document.getElementById('email').value,
            subject: document.getElementById('subject').value,
            message: document.getElementById('message').value,
        };
  
        const serviceID = "service_vrx319u";    // 🔧 Your Service ID
        const templateID = "template_b6l1ofq";  // 🔧 Your Template ID
  
        emailjs.send(serviceID, templateID, templateParams)
            .then(function(response) {
               statusMsg.textContent = '✅ Thank you for contacting us, we’ll get back to you soon.';
               statusMsg.style.color = 'green';
               contactForm.reset();
            }, function(error) {
               statusMsg.textContent = '❌ Failed to send message. Please try again.';
               statusMsg.style.color = 'red';
               console.error('FAILED...', error);
            });
    });
  });
  