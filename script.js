const prices = {
    "Mini Click": 2500,
    "Party Click": 4000,
    "The Full Frame": 6000
};

const KEY = "cherishclickBookings";

const form = document.getElementById("bookingForm");
const packageInput = document.getElementById("package");
const priceDisplay = document.getElementById("price");
const bookingList = document.getElementById("bookingList");
const dateInput = document.getElementById("date");

const eventLocation = document.getElementById("eventLocation");
const studioSection = document.getElementById("studioSection");
const homeSection = document.getElementById("homeSection");

function getBookings() {
    try {
        const data = JSON.parse(localStorage.getItem(KEY) || "[]");
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

function saveBookings(bookings) {
    localStorage.setItem(KEY, JSON.stringify(bookings));
}

const today = new Date();
dateInput.min = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

function updatePrice() {
    const price = prices[packageInput.value] || 0;
    priceDisplay.textContent = "₱" + price.toLocaleString("en-PH");
}

packageInput.addEventListener("change", updatePrice);

function selectPackage(name) {
    if (!prices[name]) return;

    packageInput.value = name;
    updatePrice();

    document.getElementById("booking").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

document.querySelectorAll(".package-card button").forEach(button => {
    button.addEventListener("click", function() {
        const card = this.closest(".package-card");
        const name = card.querySelector("h3").textContent.trim();

        selectPackage(name);
    });
});

if (eventLocation && studioSection && homeSection) {

    eventLocation.addEventListener("change", function() {

        studioSection.classList.add("hidden");
        homeSection.classList.add("hidden");

        if (this.value === "Studio Location") {
            studioSection.classList.remove("hidden");
        }

        else if (this.value === "Home Service") {
            homeSection.classList.remove("hidden");
        }

    });

}

form.addEventListener("submit", function(event) {
    event.preventDefault();

    const selectedPackage = packageInput.value;

    if (!prices[selectedPackage]) {
        alert("Please select a valid package.");
        return;
    }

    const selectedLocation = eventLocation.value;

    if (!selectedLocation) {
        alert("Please select an event location.");
        eventLocation.focus();
        return;
    }

    let finalLocation = selectedLocation;
    let finalAddress = "";

    if (selectedLocation === "Studio Location") {
        finalAddress = "San Jose, Plaridel, Bulacan, Philippines";
    }

    else if (selectedLocation === "Home Service") {
        const addressInput = document.getElementById("eventAddress");

        if (!addressInput || !addressInput.value.trim()) {
            alert("Please enter your home service address.");
            addressInput?.focus();
            return;
        }

        finalAddress = addressInput.value.trim();
    }

    const contactNumber = document.getElementById("contact").value.trim();

    if (!/^[0-9]{11}$/.test(contactNumber)) {
        alert("Contact number must contain exactly 11 digits.");
        document.getElementById("contact").focus();
        return;
    }

    const bookings = getBookings();
    const date = dateInput.value;
    const time = document.getElementById("time").value;

    const alreadyBooked = bookings.some(booking =>
        booking.date === date &&
        booking.time === time &&
        booking.status !== "Cancelled"
    );

    if (alreadyBooked) {
        alert("This schedule is already booked. Please select another time.");
        return;
    }

    const booking = {
        reference: "CC" + Date.now().toString().slice(-7),
        name: document.getElementById("name").value,
        phone: contactNumber,
        email: document.getElementById("email").value,
        eventType: document.getElementById("event").value,
        package: selectedPackage,
        date: date,
        time: time,
        location: finalLocation,
        eventAddress: finalAddress,
        requests: document.getElementById("requests").value,
        price: prices[selectedPackage],
        status: "Pending"
    };

    bookings.push(booking);
    saveBookings(bookings);

    alert(
        "Booking submitted successfully!\nReference Number: " +
        booking.reference
    );

    form.reset();

    studioSection.classList.add("hidden");
    homeSection.classList.add("hidden");

    updatePrice();
    showBookings();
});

function showBookings() {
    const bookings = getBookings();

    bookingList.innerHTML = "";

    if (bookings.length === 0) {
        bookingList.innerHTML =
            '<p class="empty-message">No bookings yet.</p>';
        return;
    }

    bookings.forEach((booking, index) => {
        const card = document.createElement("div");
        card.className = "booking-card";

        const title = document.createElement("h3");
        title.textContent = booking.package;
        card.appendChild(title);

        const details = [
            "Reference: " + booking.reference,
            "Name: " + booking.name,
            "Contact: " + booking.phone,
            "Email: " + booking.email,
            "Event: " + booking.eventType,
            "Date: " + booking.date,
            "Time: " + booking.time,
            "Location: " + booking.location,
            "Address: " + (booking.eventAddress || "Not provided"),
            "Price: ₱" + Number(booking.price).toLocaleString("en-PH"),
            "Status: " + booking.status
        ];

        details.forEach(detail => {
            const p = document.createElement("p");
            p.textContent = detail;
            card.appendChild(p);
        });

        const cancelButton = document.createElement("button");
        cancelButton.type = "button";
        cancelButton.textContent = "Cancel Booking";

        cancelButton.addEventListener("click", function() {
            if (confirm("Are you sure you want to cancel this booking?")) {
                const updated = getBookings();

                const bookingToCancel = updated.findIndex(item =>
                    item.reference === booking.reference
                );

                if (bookingToCancel !== -1) {
                    updated[bookingToCancel].status = "Cancelled";
                    saveBookings(updated);
                    showBookings();
                }
            }
        });

        card.appendChild(cancelButton);
        bookingList.appendChild(card);
    });
}

window.addEventListener("storage", function(event) {
    if (event.key === KEY) {
        showBookings();
    }
});

updatePrice();
showBookings();
cutie purple lexshie🪻☪️
<div id="homeSection" class="location-panel hidden">
    <h3>Home Service</h3>
    <p>Enter the exact address where your event will be held.</p>

    <label for="eventAddress">Event Address</label>
    <input
        type="text"
        id="eventAddress"
        placeholder="House number, street, barangay, city"
    >
