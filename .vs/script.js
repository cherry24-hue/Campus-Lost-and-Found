
let items = JSON.parse(localStorage.getItem("campusItems")) || [];

const itemForm = document.getElementById("itemForm");
const itemTable = document.getElementById("itemTable");
const itemModal = document.getElementById("itemModal");

function saveData() {
    localStorage.setItem("campusItems", JSON.stringify(items));
}

function renderItems() {
    const search = document.getElementById("searchInput").value.toLowerCase();
    const category = document.getElementById("categoryFilter").value;
    const status = document.getElementById("statusFilter").value;

    const filtered = items.filter(item => {
        const matchesSearch =
            item.name.toLowerCase().includes(search) ||
            item.location.toLowerCase().includes(search);

        const matchesCategory = category === "All" || item.category === category;
        const matchesStatus = status === "All" || item.status === status;

        return matchesSearch && matchesCategory && matchesStatus;
    });

    itemTable.innerHTML = "";

    document.getElementById("emptyState").style.display =
        filtered.length === 0 ? "block" : "none";

    filtered.forEach(item => {
        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.className = "item-title";
        nameCell.textContent = item.name;

        const categoryCell = document.createElement("td");
        categoryCell.textContent = item.category;

        const locationCell = document.createElement("td");
        locationCell.textContent = item.location;

        const dateCell = document.createElement("td");
        dateCell.textContent = item.date;

        const statusCell = document.createElement("td");
        const badge = document.createElement("span");
        badge.className = "status " + item.status;
        badge.textContent = item.status;
        statusCell.appendChild(badge);

        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.className = "action-btn edit-btn";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => editItem(item.id));

        const deleteButton = document.createElement("button");
        deleteButton.className = "action-btn delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => deleteItem(item.id));

        actionCell.append(editButton, deleteButton);
        row.append(nameCell, categoryCell, locationCell, dateCell, statusCell, actionCell);

        itemTable.appendChild(row);
    });

    updateDashboard();
}

function updateDashboard() {
    document.getElementById("totalCount").textContent = items.length;
    document.getElementById("lostCount").textContent =
        items.filter(item => item.status === "Lost").length;
    document.getElementById("foundCount").textContent =
        items.filter(item => item.status === "Found").length;
    document.getElementById("returnedCount").textContent =
        items.filter(item => item.status === "Returned").length;
}

function openModal() {
    itemForm.reset();
    document.getElementById("editId").value = "";
    document.getElementById("modalTitle").textContent = "Report an Item";
    itemModal.classList.add("show");
}

function closeModal() {
    itemModal.classList.remove("show");
}

function editItem(id) {
    const item = items.find(item => item.id === id);
    if (!item) return;

    document.getElementById("editId").value = item.id;
    document.getElementById("itemName").value = item.name;
    document.getElementById("itemCategory").value = item.category;
    document.getElementById("itemLocation").value = item.location;
    document.getElementById("itemDate").value = item.date;
    document.getElementById("itemStatus").value = item.status;
    document.getElementById("itemDescription").value = item.description;

    document.getElementById("modalTitle").textContent = "Edit Item";
    itemModal.classList.add("show");
}

itemForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const id = document.getElementById("editId").value;

    const item = {
        id: id ? Number(id) : Date.now(),
        name: document.getElementById("itemName").value.trim(),
        category: document.getElementById("itemCategory").value,
        location: document.getElementById("itemLocation").value.trim(),
        date: document.getElementById("itemDate").value,
        status: document.getElementById("itemStatus").value,
        description: document.getElementById("itemDescription").value.trim()
    };

    if (!item.name || !item.location || !item.date) {
        showToast("Please complete the required fields.");
        return;
    }

    if (id) {
        items = items.map(existing => existing.id === Number(id) ? item : existing);
        showToast("Item updated successfully!");
    } else {
        items.push(item);
        showToast("New item added successfully!");
    }

    saveData();
    renderItems();
    closeModal();
});

function deleteItem(id) {
    const confirmed = confirm("Are you sure you want to delete this item?");
    if (!confirmed) return;

    items = items.filter(item => item.id !== id);
    saveData();
    renderItems();
    showToast("Item deleted successfully!");
}

function setFilter(status) {
    document.getElementById("statusFilter").value = status;
    renderItems();
}

function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

document.getElementById("searchInput").addEventListener("input", renderItems);
document.getElementById("categoryFilter").addEventListener("change", renderItems);
document.getElementById("statusFilter").addEventListener("change", renderItems);

renderItems();
