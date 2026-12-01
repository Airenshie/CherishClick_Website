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

form.addEventListener("submit", function(event) {
    event.preventDefault();

    const selectedPackage = packageInput.value;

    if (!prices[selectedPackage]) {
        alert("Please select a valid package.");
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
        phone: document.getElementById("contact").value,
        email: document.getElementById("email").value,
        eventType: document.getElementById("event").value,
        package: selectedPackage,
        date: date,
        time: time,
        location: document.getElementById("location").value,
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