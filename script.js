
// SHEGUARD - Women Safety System

// Get HTML elements
const contactForm = document.getElementById("contactForm");
const contactList = document.getElementById("contactList");
const sosButton = document.getElementById("sosButton");
const locationButton = document.getElementById("locationButton");
const sosStatus = document.getElementById("sosStatus");
const locationResult = document.getElementById("locationResult");

// Store emergency contacts
let contacts = [];

// Load saved contacts
try {
    const savedContacts = JSON.parse(
        localStorage.getItem("sheguardContacts") || "[]"
    );

    if (Array.isArray(savedContacts)) {
        contacts = savedContacts.filter(contact =>
            contact &&
            typeof contact.name === "string" &&
            typeof contact.phone === "string"
        );
    }
} catch (error) {
    contacts = [];
}

// Save contacts
function saveContacts() {
    localStorage.setItem(
        "sheguardContacts",
        JSON.stringify(contacts)
    );
}

// Display emergency contacts
function displayContacts() {

    contactList.innerHTML = "";

    contacts.forEach((contact, index) => {

        const li = document.createElement("li");

        const details = document.createElement("span");

        details.textContent =
            contact.name + " - " + contact.phone;

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-button";

        deleteButton.addEventListener("click", function() {

            contacts.splice(index, 1);

            saveContacts();

            displayContacts();

        });

        li.appendChild(details);
        li.appendChild(deleteButton);

        contactList.appendChild(li);

    });
}

// Add emergency contact
contactForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document
        .getElementById("contactName")
        .value.trim();

    let phone = document
        .getElementById("contactPhone")
        .value.replace(/\D/g, "");

    if (!name) {
        alert("Please enter contact name.");
        return;
    }

    // Validate Indian mobile number
    if (phone.length === 10) {

        phone = "91" + phone;

    } else if (
        phone.length !== 12 ||
        !phone.startsWith("91")
    ) {

        alert("Please enter a valid Indian mobile number.");

        return;
    }

    contacts.push({
        name: name,
        phone: phone
    });

    saveContacts();

    displayContacts();

    contactForm.reset();

    alert("Emergency contact added successfully!");

});

// Get current location
function getCurrentLocation(callback) {

    if (!navigator.geolocation) {

        alert("Location is not supported by your browser.");

        return;
    }

    navigator.geolocation.getCurrentPosition(

        function(position) {

            const latitude = position.coords.latitude;

            const longitude = position.coords.longitude;

            callback(latitude, longitude);

        },

        function(error) {

            if (error.code === error.PERMISSION_DENIED) {

                alert("Please allow location permission.");

            } else if (error.code === error.TIMEOUT) {

                alert("Location request timed out. Try again.");

            } else {

                alert("Unable to get your location.");

            }

        },

        {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 0
        }

    );

}

// Get and display current location
locationButton.addEventListener("click", function() {

    locationResult.textContent = "Getting your location...";

    getCurrentLocation(function(latitude, longitude) {

        const mapLink =
            `https://www.google.com/maps?q=${latitude},${longitude}`;

        locationResult.innerHTML = "";

        const link = document.createElement("a");

        link.href = mapLink;

        link.target = "_blank";

        link.rel = "noopener";

        link.textContent = "View My Current Location";

        locationResult.appendChild(link);

    });

});

// Emergency SOS
sosButton.addEventListener("click", function() {

    if (contacts.length === 0) {

        alert("Please add an emergency contact first!");

        return;
    }

    const confirmed = confirm(
        "Do you want to start the emergency SOS process?"
    );

    if (!confirmed) {
        return;
    }

    sosStatus.textContent = "Getting your current location...";

    getCurrentLocation(function(latitude, longitude) {

        const contact = contacts[0];

        const mapLink =
            `https://www.google.com/maps?q=${latitude},${longitude}`;

        const message =
            "🚨 EMERGENCY! I need help immediately. " +
            "Please contact me. My current location: " +
            mapLink;

        const whatsappURL =
            "https://wa.me/" +
            contact.phone +
            "?text=" +
            encodeURIComponent(message);

        sosStatus.textContent =
            "Opening WhatsApp for " + contact.name + "...";

        window.location.href = whatsappURL;

    });

});

// Load contacts when website opens
displayContacts();
                       
