// 🔥 YOUR RENDER BACKEND
const BACKEND_URL = "https://delicious-cakes-backend-1.onrender.com";

// ================= LOAD CAKES =================
async function loadCakes() {
    try {
        const response = await fetch(`${BACKEND_URL}/api/products`);

        if (!response.ok) {
            throw new Error("Products API failed");
        }

        const cakes = await response.json();
        const cakeSelect = document.getElementById("cakeType");

        if (!cakeSelect) return;

        cakeSelect.innerHTML = '<option value="">Choose Cake</option>';

        if (!cakes || cakes.length === 0) {
            addCustomOption(cakeSelect);
            return;
        }

        cakes.forEach(cake => {
            const option = document.createElement("option");
            option.value = cake.name;
            option.textContent = `${cake.name} - ₹${cake.price}`;
            cakeSelect.appendChild(option);
        });

        addCustomOption(cakeSelect);

    } catch (error) {
        console.log("⚠️ Backend sleeping or API error:", error);
        loadFallbackCakes();
    }
}

function addCustomOption(selectElement) {
    const customOption = document.createElement("option");
    customOption.value = "Custom Cake";
    customOption.textContent = "Custom Cake";
    selectElement.appendChild(customOption);
}

function loadFallbackCakes() {
    const cakeSelect = document.getElementById("cakeType");
    if (!cakeSelect) return;

    cakeSelect.innerHTML = `
        <option value="">Choose Cake</option>
        <option value="Black Forest">Black Forest</option>
        <option value="Chocolate Truffle">Chocolate Truffle</option>
        <option value="Red Velvet">Red Velvet</option>
        <option value="Butterscotch">Butterscotch</option>
        <option value="Custom Cake">Custom Cake</option>
    `;
}

// ================= SHOW QR =================
function showQR() {
    const name = document.getElementById("name").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const cakeType = document.getElementById("cakeType").value;
    const kg = document.getElementById("kg").value;

    if (!name || !phone || !cakeType || !kg) {
        alert("Please fill all required details!");
        return;
    }

    const advance = kg === "1" ? 200 : 350;

    document.getElementById("payAmount").innerText =
        `Advance Amount: ₹${advance}`;

    document.getElementById("qrSection").style.display = "block";
}

// ================= CONFIRM PAYMENT =================
async function confirmPayment() {
    const name = document.getElementById("name").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const email = document.getElementById("email").value.trim();
    const location = document.getElementById("location").value.trim();
    const cakeType = document.getElementById("cakeType").value;
    const cakeKg = document.getElementById("kg").value;

    if (!name || !phone || !email || !location || !cakeType || !cakeKg) {
        alert("Please complete all fields before confirming payment!");
        return;
    }

    const advanceAmount = cakeKg === "1" ? 200 : 350;

    const orderData = {
        name,
        phone,
        email,
        location,
        cakeType,
        cakeKg,
        advanceAmount,
        paymentMethod: "UPI QR",
        paymentStatus: "Advance Paid",
        orderStatus: "Pending",
        orderDate: new Date()
    };

try {
    const response = await fetch(`${BACKEND_URL}/api/orders`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(orderData)
    });

    if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || "Server error");
    }

    await response.json();

    alert(
        `🎉 Order Placed Successfully!\n\n` +
        `Advance Paid: ₹${advanceAmount}\n` +
        `Order Status: Pending\n\n` +
        `Admin will contact you soon.`
    );

    resetOrderForm();

} catch (error) {
    console.error("Order Error:", error);
    alert("❌ Failed to place order: " + error.message);
}
}

function resetOrderForm() {
    document.getElementById("orderForm").reset();
    document.getElementById("qrSection").style.display = "none";
    document.getElementById("amountText").innerText = "";
}

// ================= AUTO LOAD =================
document.addEventListener("DOMContentLoaded", loadCakes);