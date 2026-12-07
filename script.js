const STORAGE_KEY = "cherishclickBookings";

const PACKAGE_PRICES = {
    "Mini Click": 2500,
    "Party Click": 4000,
    "The Full Frame": 6000
};

const STUDIO_ADDRESS = "San Jose, Plaridel, Bulacan, Philippines";

function getBookings() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
}

function saveBookings(bookings) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
}

function money(value) {
    return "₱" + Number(value).toLocaleString("en-PH");
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (character) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[character];
    });
}

function createReference() {
    return "CC-" + Date.now().toString().slice(-8);
}

function setMessage(element, message, type) {
    element.textContent = message;
    element.className = "form-message " + type;
}

function initializeCustomerPage() {
    const bookingForm = document.getElementById("bookingForm");

    if (!bookingForm) return;

    const packageSelect = document.getElementById("package");
    const priceInput = document.getElementById("price");
    const locationSelect = document.getElementById("eventLocation");
    const studioSection = document.getElementById("studioSection");
    const homeSection = document.getElementById("homeSection");
    const eventAddress = document.getElementById("eventAddress");
    const findLocationButton = document.getElementById("findLocationButton");
    const mapSection = document.getElementById("mapSection");
    const mapFrame = document.getElementById("mapFrame");
    const openMaps = document.getElementById("openMaps");
    const formMessage = document.getElementById("formMessage");
    const lookupForm = document.getElementById("lookupForm");
    const lookupMessage = document.getElementById("lookupMessage");
    const customerBookingResult = document.getElementById("customerBookingResult");

    const dateInput = document.getElementById("date");
    dateInput.min = new Date().toISOString().split("T")[0];

    packageSelect.addEventListener("change", function () {
        const price = PACKAGE_PRICES[this.value];
        priceInput.value = price ? money(price) : "";
    });

    document.querySelectorAll(".choose-package").forEach(function (button) {
        button.addEventListener("click", function () {
            packageSelect.value = this.dataset.package;
            packageSelect.dispatchEvent(new Event("change"));
            document.getElementById("booking").scrollIntoView({ behavior: "smooth" });
        });
    });

    locationSelect.addEventListener("change", function () {
        studioSection.classList.add("hidden");
        homeSection.classList.add("hidden");

        eventAddress.required = false;

        if (this.value === "Studio Location") {
            studioSection.classList.remove("hidden");
        } else if (this.value === "Home Service") {
            homeSection.classList.remove("hidden");
            eventAddress.required = true;
        }

        mapSection.classList.add("hidden");
    });

    findLocationButton.addEventListener("click", function () {
        const address = eventAddress.value.trim();

        if (!address) {
            alert("Please enter your complete event address.");
            return;
        }

        const mapQuery = encodeURIComponent(address);
        mapFrame.src = "https://www.google.com/maps?q=" + mapQuery + "&output=embed";
        openMaps.href = "https://www.google.com/maps/search/?api=1&query=" + mapQuery;
        mapSection.classList.remove("hidden");
    });

    function showCustomerBooking(booking) {
        customerBookingResult.innerHTML = `
            <div class="customer-result-card">
                <h3>Your Reservation Details</h3>
                <p>Your booking information is shown below.</p>

                <div class="customer-details-grid">
                    <div class="customer-detail">
                        <small>Reference Number</small>
                        <strong>${escapeHTML(booking.reference)}</strong>
                    </div>

                    <div class="customer-detail">
                        <small>Customer Name</small>
                        <strong>${escapeHTML(booking.name)}</strong>
                    </div>

                    <div class="customer-detail">
                        <small>Event Type</small>
                        <strong>${escapeHTML(booking.eventType)}</strong>
                    </div>

                    <div class="customer-detail">
                        <small>Event Date</small>
                        <strong>${escapeHTML(booking.date)}</strong>
                    </div>

                    <div class="customer-detail">
                        <small>Event Time</small>
                        <strong>${escapeHTML(booking.time)}</strong>
                    </div>

                    <div class="customer-detail">
                        <small>Package</small>
                        <strong>${escapeHTML(booking.package)}</strong>
                    </div>

                    <div class="customer-detail">
                        <small>Package Price</small>
                        <strong>${money(booking.price)}</strong>
                    </div>

                    <div class="customer-detail">
                        <small>Number of Guests</small>
                        <strong>${escapeHTML(booking.guests)}</strong>
                    </div>

                    <div class="customer-detail">
                        <small>Event Location</small>
                        <strong>${escapeHTML(booking.location)}</strong>
                    </div>

                    <div class="customer-detail">
                        <small>Event Address</small>
                        <strong>${escapeHTML(booking.eventAddress || STUDIO_ADDRESS)}</strong>
                    </div>

                    <div class="customer-detail">
                        <small>Booking Status</small>
                        <strong class="status-text">${escapeHTML(booking.status)}</strong>
                    </div>

                    <div class="customer-detail">
                        <small>Additional Requests</small>
                        <strong>${escapeHTML(booking.requests || "None")}</strong>
                    </div>
                </div>
            </div>
        `;
    }

    bookingForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const selectedPackage = packageSelect.value;
        const selectedLocation = locationSelect.value;
        const address = selectedLocation === "Studio Location"
            ? STUDIO_ADDRESS
            : eventAddress.value.trim();

        if (!PACKAGE_PRICES[selectedPackage]) {
            setMessage(formMessage, "Please select a package.", "error");
            return;
        }

        if (selectedLocation === "Home Service" && !address) {
            setMessage(formMessage, "Please enter your event address.", "error");
            return;
        }

        if (!selectedLocation) {
            setMessage(formMessage, "Please select your event location.", "error");
            return;
        }

        const newBooking = {
            reference: createReference(),
            name: document.getElementById("name").value.trim(),
            phone: document.getElementById("contact").value.trim(),
            email: document.getElementById("email").value.trim(),
            eventType: document.getElementById("event").value,
            package: selectedPackage,
            date: document.getElementById("date").value,
            time: document.getElementById("time").value,
            guests: document.getElementById("guests").value,
            price: PACKAGE_PRICES[selectedPackage],
            location: selectedLocation,
            eventAddress: address,
            requests: document.getElementById("requests").value.trim(),
            status: "Pending",
            createdAt: new Date().toISOString()
        };

        const bookings = getBookings();

        const conflict = bookings.some(function (booking) {
            return booking.date === newBooking.date &&
                booking.time === newBooking.time &&
                booking.status !== "Cancelled";
        });

        if (conflict) {
            setMessage(formMessage, "This date and time already have a reservation. Please choose another schedule.", "error");
            return;
        }

        bookings.push(newBooking);
        saveBookings(bookings);

        document.getElementById("lookupReference").value = newBooking.reference;
        document.getElementById("lookupEmail").value = newBooking.email;

        setMessage(formMessage, "Booking submitted successfully! Your reference number is " + newBooking.reference, "success");

        showCustomerBooking(newBooking);
        bookingForm.reset();
        priceInput.value = "";
        studioSection.classList.add("hidden");
        homeSection.classList.add("hidden");
        mapSection.classList.add("hidden");

        document.getElementById("check-booking").scrollIntoView({ behavior: "smooth" });
    });

    lookupForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const reference = document.getElementById("lookupReference").value.trim().toLowerCase();
        const email = document.getElementById("lookupEmail").value.trim().toLowerCase();

        const booking = getBookings().find(function (item) {
            return String(item.reference).toLowerCase() === reference &&
                String(item.email).toLowerCase() === email;
        });

        if (!booking) {
            customerBookingResult.innerHTML = "";
            setMessage(lookupMessage, "No reservation found. Please check your reference number and email address.", "error");
            return;
        }

        setMessage(lookupMessage, "Reservation found!", "success");
        showCustomerBooking(booking);
    });
}

document.addEventListener("DOMContentLoaded", initializeCustomerPage);
 
