const STORAGE_KEY = "cherishclickBookings";

const PACKAGE_PRICES = {
    "Mini Click": 2500,
    "Party Click": 4000,
    "The Full Frame": 6000
};

const STUDIO_ADDRESS = "San Jose, Plaridel, Bulacan, Philippines";

const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "cherishclick";

function getBookings() {
    try {
        const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

function saveBookings(bookings) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
}

function money(value) {
    return "₱" + Number(value || 0).toLocaleString("en-PH");
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function createReference() {
    let reference;

    do {
        reference = "CC-" + Math.floor(10000000 + Math.random() * 90000000);
    } while (getBookings().some(b => b.reference === reference));

    return reference;
}

function showMessage(element, message, type) {
    element.textContent = message;
    element.className = "form-message " + type;
}

function initializeCustomer() {

    const form = document.getElementById("bookingForm");
    const packageSelect = document.getElementById("package");
    const priceInput = document.getElementById("price");
    const locationSelect = document.getElementById("eventLocation");

    const studioSection = document.getElementById("studioSection");
    const homeSection = document.getElementById("homeSection");
    const eventAddress = document.getElementById("eventAddress");

    const mapSection = document.getElementById("mapSection");
    const mapFrame = document.getElementById("mapFrame");
    const openMaps = document.getElementById("openMaps");

    const formMessage = document.getElementById("formMessage");
    const lookupForm = document.getElementById("lookupForm");
    const lookupMessage = document.getElementById("lookupMessage");
    const customerResult = document.getElementById("customerBookingResult");

    const dateInput = document.getElementById("date");

    function localDate() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const day = String(now.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
    }

    dateInput.min = localDate();

    document.getElementById("contact").addEventListener("input", function() {
        this.value = this.value.replace(/\D/g, "").slice(0, 11);
    });

    packageSelect.addEventListener("change", function() {
        priceInput.value = PACKAGE_PRICES[this.value]
            ? money(PACKAGE_PRICES[this.value])
            : "";
    });

    document.querySelectorAll(".choose-package").forEach(button => {
        button.addEventListener("click", function() {
            packageSelect.value = this.dataset.package;
            packageSelect.dispatchEvent(new Event("change"));

            document.getElementById("booking").scrollIntoView({
                behavior: "smooth"
            });
        });
    });

    locationSelect.addEventListener("change", function() {

        studioSection.classList.add("hidden");
        homeSection.classList.add("hidden");
        mapSection.classList.add("hidden");

        eventAddress.required = false;

        if (this.value === "Studio Location") {
            studioSection.classList.remove("hidden");
        }

        if (this.value === "Home Service") {
            homeSection.classList.remove("hidden");
            eventAddress.required = true;
        }
    });

    document.getElementById("findLocationButton").addEventListener("click", function() {

        const address = eventAddress.value.trim();

        if (!address) {
            alert("Please enter your complete event address.");
            return;
        }

        const query = encodeURIComponent(address);

        mapFrame.src = "https://www.google.com/maps?q=" + query + "&output=embed";
        openMaps.href = "https://www.google.com/maps/search/?api=1&query=" + query;

        mapSection.classList.remove("hidden");
    });

    function showCustomerBooking(booking) {

        customerResult.innerHTML = `
            <div class="customer-result-card">
                <h3>Your Reservation Details</h3>
                <p>Here is your latest booking information.</p>

                <div class="customer-details-grid">

                    ${detail("Reference Number", booking.reference)}
                    ${detail("Customer Name", booking.name)}
                    ${detail("Contact Number", booking.phone)}
                    ${detail("Email Address", booking.email)}
                    ${detail("Event Type", booking.eventType)}
                    ${detail("Event Date", booking.date)}
                    ${detail("Event Time", booking.time)}
                    ${detail("Package", booking.package)}
                    ${detail("Package Price", money(booking.price))}
                    ${detail("Number of Guests", booking.guests)}
                    ${detail("Event Location", booking.location)}
                    ${detail("Event Address", booking.eventAddress)}
                    ${detail("Booking Status", booking.status)}
                    ${detail("Additional Requests", booking.requests || "None")}

                </div>
            </div>
        `;
    }

    function detail(label, value) {
        return `
            <div class="customer-detail">
                <small>${escapeHTML(label)}</small>
                <strong>${escapeHTML(value)}</strong>
            </div>
        `;
    }

    form.addEventListener("submit", function(event) {

        event.preventDefault();

        const selectedPackage = packageSelect.value;
        const selectedLocation = locationSelect.value;

        if (!PACKAGE_PRICES[selectedPackage]) {
            showMessage(formMessage, "Please select a valid package.", "error");
            return;
        }

        if (!selectedLocation) {
            showMessage(formMessage, "Please select your event location.", "error");
            return;
        }

        if (selectedLocation === "Home Service" && !eventAddress.value.trim()) {
            showMessage(formMessage, "Please enter your complete event address.", "error");
            return;
        }

        const eventDate = dateInput.value;

        if (eventDate < localDate()) {
            showMessage(formMessage, "Please choose a valid future event date.", "error");
            return;
        }

        const address = selectedLocation === "Studio Location"
            ? STUDIO_ADDRESS
            : eventAddress.value.trim();

        const booking = {
            reference: createReference(),
            name: document.getElementById("name").value.trim(),
            phone: document.getElementById("contact").value.trim(),
            email: document.getElementById("email").value.trim(),
            eventType: document.getElementById("event").value,
            package: selectedPackage,
            date: eventDate,
            time: document.getElementById("time").value,
            guests: document.getElementById("guests").value,
            price: PACKAGE_PRICES[selectedPackage],
            location: selectedLocation,
            eventAddress: address,
            requests: document.getElementById("requests").value.trim(),
            status: "Pending",
            createdAt: new Date().toISOString()
        };

        if (!/^\d{11}$/.test(booking.phone)) {
            showMessage(formMessage, "Please enter a valid 11-digit contact number.", "error");
            return;
        }

        const bookings = getBookings();

        const conflict = bookings.some(item =>
            item.date === booking.date &&
            item.time === booking.time &&
            item.status !== "Cancelled"
        );

        if (conflict) {
            showMessage(formMessage,
                "This date and time already have a reservation. Please choose another schedule.",
                "error");
            return;
        }

        bookings.push(booking);
        saveBookings(bookings);

        document.getElementById("lookupReference").value = booking.reference;
        document.getElementById("lookupEmail").value = booking.email;

        showMessage(
            formMessage,
            "Booking submitted successfully! Reference: " + booking.reference,
            "success"
        );

        showCustomerBooking(booking);

        form.reset();
        priceInput.value = "";

        studioSection.classList.add("hidden");
        homeSection.classList.add("hidden");
        mapSection.classList.add("hidden");
        eventAddress.required = false;

        document.getElementById("check-booking").scrollIntoView({
            behavior: "smooth"
        });

        renderAdminIfLoggedIn();
    });

    lookupForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const reference = document.getElementById("lookupReference").value.trim().toLowerCase();
        const email = document.getElementById("lookupEmail").value.trim().toLowerCase();

        const booking = getBookings().find(item =>
            String(item.reference).toLowerCase() === reference &&
            String(item.email).toLowerCase() === email
        );

        if (!booking) {
            customerResult.innerHTML = "";
            showMessage(lookupMessage,
                "No reservation found. Please check your reference number and email.",
                "error");
            return;
        }

        showMessage(lookupMessage, "Reservation found!", "success");
        showCustomerBooking(booking);
    });
}

let adminLoggedIn = false;

function initializeAdmin() {

    const customerSite = document.getElementById("customerSite");
    const adminArea = document.getElementById("adminArea");

    const loginPage = document.getElementById("admin-login");
    const dashboardPage = document.getElementById("admin-dashboard");

    const loginForm = document.getElementById("loginForm");
    const loginError = document.getElementById("loginError");

    const logoutButton = document.getElementById("logoutButton");
    const searchInput = document.getElementById("adminSearch");
    const tableBody = document.getElementById("bookingTableBody");
    const detailsBox = document.getElementById("bookingDetails");

    function navigate() {

        const isAdmin = location.hash === "#admin";

        customerSite.classList.toggle("hidden", isAdmin);
        adminArea.classList.toggle("hidden", !isAdmin);

        if (isAdmin) {
            showAdminPage();
        } else {
            window.scrollTo(0, 0);
        }
    }

    function showAdminPage() {

        loginPage.classList.toggle("active", !adminLoggedIn);
        dashboardPage.classList.toggle("active", adminLoggedIn);

        logoutButton.classList.toggle("hidden", !adminLoggedIn);

        if (adminLoggedIn) {
            document.getElementById("dashboardDate").textContent =
                new Date().toLocaleDateString("en-PH", {
                    year: "numeric",
                    month: "long",
                    day: "numeric"
                });

            renderDashboard();
        }
    }

    loginForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const username = document.getElementById("adminUsername").value.trim();
        const password = document.getElementById("adminPassword").value;

        if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {

            adminLoggedIn = true;
            loginError.textContent = "";

            loginForm.reset();
            showAdminPage();

        } else {
            loginError.textContent = "Incorrect username or password.";
        }
    });

    logoutButton.addEventListener("click", function() {

        adminLoggedIn = false;
        searchInput.value = "";
        detailsBox.classList.add("hidden");

        location.hash = "home";
        navigate();
    });
    
    function renderDashboard() {

        const bookings = getBookings();

        document.getElementById("totalBookings").textContent = bookings.length;

        document.getElementById("pendingBookings").textContent =
            bookings.filter(b => b.status === "Pending").length;

        document.getElementById("approvedBookings").textContent =
            bookings.filter(b => b.status === "Approved").length;

        document.getElementById("completedBookings").textContent =
            bookings.filter(b => b.status === "Completed").length;

        renderTable();
    }

    function renderTable() {

        const bookings = getBookings();
        const search = searchInput.value.trim().toLowerCase();

        const filtered = bookings.filter(booking => {

            return [
                booking.name,
                booking.reference,
                booking.email,
                booking.eventType,
                booking.package
            ].some(value => String(value || "").toLowerCase().includes(search));

        });

        if (!filtered.length) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="8" class="empty-state">
                        No booking records found.
                    </td>
                </tr>
            `;
            return;
        }

        tableBody.innerHTML = filtered.map(booking => `
            <tr>
                <td><strong>${escapeHTML(booking.reference)}</strong></td>

                <td>
                    <strong>${escapeHTML(booking.name)}</strong>
                    <small>${escapeHTML(booking.email)}</small>
                </td>

                <td>${escapeHTML(booking.eventType)}</td>
                <td>${escapeHTML(booking.package)}</td>
                <td>${escapeHTML(booking.date)}</td>
                <td><strong>${money(booking.price)}</strong></td>

                <td>
                    <select class="status-select"
                        data-reference="${escapeHTML(booking.reference)}">
                        ${["Pending", "Approved", "Completed", "Cancelled"].map(status => `
                            <option value="${status}"
                                ${booking.status === status ? "selected" : ""}>
                                ${status}
                            </option>
                        `).join("")}
                    </select>
                </td>

                <td class="action-buttons">
                    <button class="view-btn" data-view="${escapeHTML(booking.reference)}">View</button>
                    <button class="delete-btn" data-delete="${escapeHTML(booking.reference)}">Delete</button>
                </td>
            </tr>
        `).join("");
    }

    tableBody.addEventListener("change", function(event) {

        if (!event.target.matches(".status-select")) return;

        const reference = event.target.dataset.reference;
        const bookings = getBookings();

        const booking = bookings.find(b => b.reference === reference);

        if (booking) {
            booking.status = event.target.value;
            saveBookings(bookings);

            renderDashboard();

            if (!detailsBox.classList.contains("hidden")) {
                showBookingDetails(reference);
            }
        }
    });

    tableBody.addEventListener("click", function(event) {

        const viewButton = event.target.closest("[data-view]");
        const deleteButton = event.target.closest("[data-delete]");

        if (viewButton) {
            showBookingDetails(viewButton.dataset.view);
        }

        if (deleteButton) {

            const reference = deleteButton.dataset.delete;

            if (!confirm("Are you sure you want to delete this reservation?")) {
                return;
            }

            const updated = getBookings().filter(
                booking => booking.reference !== reference
            );

            saveBookings(updated);

            detailsBox.classList.add("hidden");
            renderDashboard();
        }
    });


    function showBookingDetails(reference) {

        const booking = getBookings().find(b => b.reference === reference);

        if (!booking) return;

        detailsBox.innerHTML = `
            <div class="details-heading">
                <div>
                    <p class="eyebrow">RESERVATION INFORMATION</p>
                    <h2>Booking Details</h2>
                </div>
                <button class="close-btn" id="closeDetails">✕</button>
            </div>

            <div class="customer-details-grid">
                ${adminDetail("Reference Number", booking.reference)}
                ${adminDetail("Customer Name", booking.name)}
                ${adminDetail("Contact Number", booking.phone)}
                ${adminDetail("Email Address", booking.email)}
                ${adminDetail("Event Type", booking.eventType)}
                ${adminDetail("Package", booking.package)}
                ${adminDetail("Package Price", money(booking.price))}
                ${adminDetail("Event Date", booking.date)}
                ${adminDetail("Start Time", booking.time)}
                ${adminDetail("Number of Guests", booking.guests)}
                ${adminDetail("Event Location", booking.location)}
                ${adminDetail("Complete Address", booking.eventAddress)}
                ${adminDetail("Status", booking.status)}
                ${adminDetail("Additional Requests", booking.requests || "None")}
            </div>
        `;

        detailsBox.classList.remove("hidden");

        document.getElementById("closeDetails").addEventListener("click", function() {
            detailsBox.classList.add("hidden");
        });

        detailsBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    function adminDetail(label, value) {
        return `
            <div class="customer-detail">
                <small>${escapeHTML(label)}</small>
                <strong>${escapeHTML(value)}</strong>
            </div>
        `;
    }

    searchInput.addEventListener("input", renderTable);

    window.addEventListener("hashchange", navigate);

    navigate();
}

function renderAdminIfLoggedIn() {
    if (adminLoggedIn && location.hash === "#admin") {
        document.getElementById("totalBookings").textContent = getBookings().length;
    }
}

document.addEventListener("DOMContentLoaded", function() {
    initializeCustomer();
    initializeAdmin();
});
