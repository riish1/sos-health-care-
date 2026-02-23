// User data structure
let currentUser = {
    username: "",
    emergencyContacts: [
        { name: "Parent", phone: "+1234567890" },
        { name: "Guardian", phone: "+1987654321" }
    ],
    emergencyMessage: "EMERGENCY! I need help immediately. My current location is: [LOCATION]",
    rating: 0
};

// DOM Elements
const loginForm = document.getElementById('loginForm');
const sosButton = document.getElementById('sosButton');
const emergencyMessage = document.getElementById('emergencyMessage');
const contactsList = document.getElementById('contactsList');
const contactName = document.getElementById('contactName');
const contactPhone = document.getElementById('contactPhone');
const confirmationModal = document.getElementById('confirmationModal');
const contentPanel = document.getElementById('content-panel');
const contentTitle = document.getElementById('content-title');

// Initialize the app
function init() {
    checkAuth();
    setupEventListeners();
    
    // If on emergency page, load data
    if (document.querySelector('.emergency-page')) {
        loadEmergencyData();
    }
}

// Check authentication state
function checkAuth() {
    const sessionUser = sessionStorage.getItem('sosAlertUser');
    
    if (sessionUser && window.location.pathname.endsWith('index.html')) {
        window.location.href = 'emergency.html';
    } else if (!sessionUser && !window.location.pathname.endsWith('index.html')) {
        window.location.href = 'index.html';
    }
    
    if (sessionUser) {
        currentUser = JSON.parse(sessionUser);
    }
}

// Setup event listeners
function setupEventListeners() {
    // Login form
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const username = document.getElementById('username').value;
            if (username) {
                currentUser.username = username;
                // Use sessionStorage instead of localStorage
                sessionStorage.setItem('sosAlertUser', JSON.stringify(currentUser));
                window.location.href = 'emergency.html';
            }
        });
    }
    
    // SOS Button
    if (sosButton) {
        sosButton.addEventListener('click', triggerEmergencyAlert);
    }
}

// Show content section in panel
function showSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Show selected section
    const section = document.getElementById(sectionId);
    section.classList.add('active');
    
    // Set panel title based on section
    switch(sectionId) {
        case 'emergency-section':
            contentTitle.textContent = 'Emergency Message';
            break;
        case 'contacts-section':
            contentTitle.textContent = 'Emergency Contacts';
            break;
        case 'rate-section':
            contentTitle.textContent = 'Rate Us';
            break;
        case 'about-section':
            contentTitle.textContent = 'About';
            break;
    }
    
    // Show content panel
    contentPanel.classList.add('active');
}

// Hide content panel
function hideContentPanel() {
    contentPanel.classList.remove('active');
}

// Load emergency data into UI
function loadEmergencyData() {
    if (emergencyMessage) {
        emergencyMessage.value = currentUser.emergencyMessage;
    }
    
    if (contactsList) {
        renderContactsList();
    }
}

// Render contacts list
function renderContactsList() {
    contactsList.innerHTML = '';
    
    currentUser.emergencyContacts.forEach((contact, index) => {
        const contactElement = document.createElement('div');
        contactElement.className = 'contact-item';
        contactElement.innerHTML = `
            <div>
                <strong>${contact.name}</strong>
                <div>${contact.phone}</div>
            </div>
            <span class="material-icons" onclick="removeContact(${index})">delete</span>
        `;
        contactsList.appendChild(contactElement);
    });
}

// Add new contact
function addContact() {
    const name = contactName.value.trim();
    const phone = contactPhone.value.trim();
    
    if (name && phone) {
        currentUser.emergencyContacts.push({ name, phone });
        saveUserData();
        renderContactsList();
        
        // Clear inputs
        contactName.value = '';
        contactPhone.value = '';
        
        // Show success
        alert('Contact added successfully!');
    } else {
        alert('Please enter both name and phone number');
    }
}

// Remove contact
function removeContact(index) {
    if (confirm('Are you sure you want to remove this contact?')) {
        currentUser.emergencyContacts.splice(index, 1);
        saveUserData();
        renderContactsList();
    }
}

// Save emergency message
function saveMessage() {
    currentUser.emergencyMessage = emergencyMessage.value;
    saveUserData();
    alert('Emergency message saved!');
}

// Rate the app
function rateApp(rating) {
    currentUser.rating = rating;
    saveUserData();
    
    // Update star display
    const stars = document.querySelectorAll('.rating-stars span');
    stars.forEach((star, index) => {
        star.textContent = index < rating ? 'star' : 'star_border';
    });
}

// Save user data to sessionStorage
function saveUserData() {
    sessionStorage.setItem('sosAlertUser', JSON.stringify(currentUser));
}

// Trigger emergency alert
function triggerEmergencyAlert() {
    if (currentUser.emergencyContacts.length === 0) {
        showConfirmation("No emergency contacts added!", false);
        return;
    }
    
    // Get user's location
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            position => sendAlerts(position),
            error => handleLocationError(error)
        );
    } else {
        showConfirmation("Geolocation is not supported by this browser.", false);
    }
}

// Send alerts with location
function sendAlerts(position) {
    const lat = position.coords.latitude;
    const lng = position.coords.longitude;
    const locationLink = `https://www.google.com/maps?q=${lat},${lng}`;
    
    // Replace [LOCATION] in message with actual location
    const fullMessage = currentUser.emergencyMessage.replace(
        '[LOCATION]', 
        `Google Maps: ${locationLink} (Lat: ${lat.toFixed(4)}, Lng: ${lng.toFixed(4)})`
    );
    
    // Simulate sending to each contact
    currentUser.emergencyContacts.forEach((contact) => {
        console.log(`Sending to ${contact.phone}:\n${fullMessage}`);
    });
    
    // Show confirmation
    const contactNames = currentUser.emergencyContacts.map(c => c.name).join(', ');
    showConfirmation(`Emergency alert sent to: ${contactNames} with your location.`);
}

// Handle location errors
function handleLocationError(error) {
    let errorMessage = "Error getting location: ";
    switch(error.code) {
        case error.PERMISSION_DENIED:
            errorMessage += "Location permission denied.";
            break;
        case error.POSITION_UNAVAILABLE:
            errorMessage += "Location information unavailable.";
            break;
        case error.TIMEOUT:
            errorMessage += "Location request timed out.";
            break;
        default:
            errorMessage += "Unknown error occurred.";
    }
    showConfirmation(errorMessage, false);
}

// Show confirmation modal
function showConfirmation(message, isSuccess = true) {
    const confirmationMessage = document.getElementById('confirmationMessage');
    confirmationMessage.textContent = message;
    
    const modalIcon = document.querySelector('.modal-icon');
    modalIcon.textContent = isSuccess ? 'check_circle' : 'error';
    modalIcon.style.color = isSuccess ? '#2ecc71' : '#e74c3c';
    
    confirmationModal.classList.add('active');
}

// Close modal
function closeModal() {
    confirmationModal.classList.remove('active');
}

// Logout user
function logout() {
    sessionStorage.removeItem('sosAlertUser');
    window.location.href = 'index.html';
}

// Make functions available globally
window.showSection = showSection;
window.hideContentPanel = hideContentPanel;
window.addContact = addContact;
window.removeContact = removeContact;
window.saveMessage = saveMessage;
window.rateApp = rateApp;
window.closeModal = closeModal;
window.logout = logout;

// Initialize the app
document.addEventListener('DOMContentLoaded', init);