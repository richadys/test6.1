// ==========================
// User Authentication
// ==========================

// CREATE ACCOUNT
function createAccount() {
    const name = document.getElementById("newName").value.trim();
    const pass = document.getElementById("newPassword").value.trim();

    if (!name || !pass) {
        document.getElementById("create-msg").innerText = "Please fill all fields";
        return;
    }

    const userID = "USER-" + Math.floor(Math.random() * 999999);

    localStorage.setItem("userName", name);
    localStorage.setItem("userPassword", pass);
    localStorage.setItem("userID", userID);

    document.getElementById("create-msg").innerText =
        "Account created! Your ID: " + userID;

    setTimeout(() => {
        window.location.href = "home.html";
    }, 1500);
}

// LOGIN
function login() {
    const name = document.getElementById("loginName").value.trim();
    const pass = document.getElementById("loginPassword").value.trim();

    if (name === localStorage.getItem("userName") &&
        pass === localStorage.getItem("userPassword")) {
        window.location.href = "home.html";
    } else {
        document.getElementById("login-msg").innerText = "Incorrect details";
    }
}

// LOGOUT
function logout() {
    localStorage.clear();
    window.location.href = "login.html";
}

// ==========================
// Navigation & Mobile Menu
// ==========================

function goBack() {
    if (window.history.length > 1) {
        window.history.back();
    } else {
        window.location.href = 'index.html';
    }
}

function toggleMenu() {
    const menu = document.querySelector('.topbar-buttons');
    if(menu.style.display === 'flex'){
        menu.style.display = 'none';
    } else {
        menu.style.display = 'flex';
        menu.style.flexDirection = 'column'; // mobile-friendly
    }
}

// ==========================
// Bus Loading & Booking
// ==========================

function loadBuses() {
    const list = document.getElementById("bus-list");
    if(!list) return;
    list.innerHTML = "";

    const localBuses = JSON.parse(localStorage.getItem("buses")) || [];

    fetch("buses.json")
        .then(res => res.json())
        .then(jsonData => {
            const buses = [...jsonData, ...localBuses];

            buses.forEach(bus => {
                const card = document.createElement("div");
                card.classList.add("bus-card");
                card.setAttribute("data-name", bus.name);

                card.innerHTML = `
                    <h2>${bus.name}</h2>
                    <p><strong>Route:</strong> ${bus.route}</p>
                    <p><strong>Price:</strong> ${bus.price}</p>
                    <p><strong>Owner:</strong> ${bus.owner}</p>
                `;

                // Book button
                const btn = document.createElement("button");
                btn.classList.add("book-btn");
                btn.innerText = "Book Now";
                btn.addEventListener("click", () => book(bus.name));
                card.appendChild(btn);

                // Highlight selection on mobile
                card.addEventListener("click", () => selectBusForMobile(bus.name));

                list.appendChild(card);
            });
        })
        .catch(err => console.error("Failed to load buses.json", err));
}

// Highlight selected bus on mobile
function selectBusForMobile(busName) {
    document.querySelectorAll('.bus-card').forEach(card => card.classList.remove('selected'));
    const card = document.querySelector(`.bus-card[data-name="${busName}"]`);
    if(card) card.classList.add('selected');
}

// Book a bus
function book(busName) {
    const defaultContact = "0597087499";
    const userName = localStorage.getItem("userName");
    if(!userName) {
        alert("Please log in to book a bus.");
        window.location.href = "login.html";
        return;
    }

    const localBuses = JSON.parse(localStorage.getItem("buses")) || [];
    fetch("buses.json")
        .then(res => res.json())
        .then(jsonData => {
            const buses = [...jsonData, ...localBuses];
            const bus = buses.find(b => b.name === busName);
            if(!bus) {
                alert("Bus not found!");
                return;
            }

            // Call or SMS
            const choice = confirm(`Do you want to CALL the owner of ${busName}? OK = Call, Cancel = SMS`);
            if(choice) {
                window.location.href = `tel:${bus.contact || defaultContact}`;
            } else {
                const msg = `Hello, I want to book the bus: ${busName}`;
                window.location.href = `sms:${bus.contact || defaultContact}?body=${encodeURIComponent(msg)}`;
            }

            // Save booking for notifications
            const bookings = JSON.parse(localStorage.getItem("bookings")) || [];
            bookings.push({
                busName,
                owner: bus.owner,
                user: userName,
                date: new Date().toLocaleString(),
                route: bus.route,
                price: bus.price
            });
            localStorage.setItem("bookings", JSON.stringify(bookings));

            showNotification(`Booking recorded for ${busName}`);
        })
        .catch(err => console.error("Failed to fetch buses.json", err));
}

// ==========================
// Owner Notifications
// ==========================
function showOwnerNotifications() {
    const notifDiv = document.getElementById("owner-notifications");
    if(!notifDiv) return;

    const ownerName = localStorage.getItem("userName") || "";
    const bookings = JSON.parse(localStorage.getItem("bookings")) || [];
    const ownerBookings = bookings.filter(b => b.owner === ownerName);

    ownerBookings.forEach(b => {
        const p = document.createElement("p");
        p.innerText = `New booking for ${b.busName} by ${b.user} on ${b.date}`;
        notifDiv.appendChild(p);
    });

    // Remove shown notifications
    localStorage.setItem("bookings", JSON.stringify(bookings.filter(b => b.owner !== ownerName)));
}

// ==========================
// Notifications bar
// ==========================
function showNotification(msg){
    let bar = document.getElementById('notification-bar');
    if(!bar){
        bar = document.createElement('div');
        bar.id = 'notification-bar';
        bar.style.position = 'fixed';
        bar.style.bottom = '16px';
        bar.style.left = '50%';
        bar.style.transform = 'translateX(-50%)';
        bar.style.background = '#28a745';
        bar.style.color = 'white';
        bar.style.padding = '12px 20px';
        bar.style.borderRadius = '8px';
        bar.style.fontSize = '16px';
        bar.style.zIndex = '9999';
        document.body.appendChild(bar);
    }
    bar.innerText = msg;
    bar.style.display = 'block';
    setTimeout(() => { bar.style.display = 'none'; }, 3500);
}

// ==========================
// Service Worker
// ==========================
if("serviceWorker" in navigator){
    navigator.serviceWorker.register("service-worker.js")
        .then(()=>console.log("Service Worker Registered"))
        .catch(err=>console.log("SW registration failed:", err));
}

// ==========================
// Init
// ==========================
document.addEventListener('DOMContentLoaded', () => {
    loadBuses();
    showOwnerNotifications();
});
logo.src = "www/logo/logo.png";
