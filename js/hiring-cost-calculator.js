// Function to toggle popup modal
function toggleRequestReport(action) {
    var popup = document.getElementById("popupModal");
    if (action === 'open') {
        popup.style.display = "flex";
    } else {
        popup.style.display = "none";
    }
}

// Exchange rate
const USD_TO_AUD = 1.5926;
// Initialize total savings and costs
let totalPhSavings = 0;
let totalUsSavings = 0;
let totalAuSavings = 0;
let totalPhCost = 0;
let totalUsCost = 0;
let totalAuCost = 0;

document.addEventListener("DOMContentLoaded", function () {
    // Initially show placeholders and hide the table and total savings
    document.getElementById("job-roles-table").style.display = "none";
    document.getElementById("total-savings").style.display = "none";
    document.getElementById("empty-placeholder").style.display = "block"; // Show empty placeholder
});

// Open and close modal functions
function openAddTeamMemberModal() {
    document.getElementById("add-team-member-modal").style.display = "flex";
}

function closeAddTeamMemberModal() {
    document.getElementById("add-team-member-modal").style.display = "none";
}

// Add a job role when a list item is clicked
document.querySelectorAll("#roles-list li").forEach(function (item) {
    item.addEventListener("click", function () {
        var roleName = item.querySelector("strong").innerText;
        var phCost = parseFloat(item.getAttribute("data-ph-cost"));
        var usCost = parseFloat(item.getAttribute("data-us-cost"));
        var auCost = parseFloat(item.getAttribute("data-au-cost"));

        addJobRoleToTable(roleName, phCost, usCost, auCost);
        closeAddTeamMemberModal();
    });
});

function addJobRoleToTable(roleName, phUsdCost, usCost, auCost) {
    var table = document.getElementById("job-roles-list");
    var row = table.insertRow();

    row.insertCell(0).innerText = roleName;
    row.insertCell(1).innerHTML = `
        <div class="quantity-wrapper">
            <div class="quantity">
                <button class="minus" onclick="decrementStaff(this)">-</button>
                <span class="staff-count">1</span>
                <button class="plus" onclick="incrementStaff(this)">+</button>
            </div>
        </div>`;
    
    let phAudCost = phUsdCost * USD_TO_AUD;
    
    row.insertCell(2).innerText = formatNumber(phUsdCost);
    row.cells[2].classList.add("ph-usd-cost", "usd-column");
    
    row.insertCell(3).innerText = formatNumber(phAudCost);
    row.cells[3].classList.add("ph-aud-cost", "aud-column");
    
    row.insertCell(4).innerText = formatNumber(usCost);
    row.cells[4].classList.add("us-cost", "usd-column");
    
    let savingsUS = usCost - phUsdCost;
    row.insertCell(5).innerText = formatNumber(savingsUS);
    row.cells[5].classList.add("saving-us", "usd-column");
    
    row.insertCell(6).innerText = ((savingsUS / usCost) * 100).toFixed(2) + "%";
    row.cells[6].classList.add("saving-percent-us", "usd-column");
    
    row.insertCell(7).innerText = formatNumber(auCost);
    row.cells[7].classList.add("aud-cost", "aud-column");
    
    let savingsAU = auCost - phAudCost;
    row.insertCell(8).innerText = formatNumber(savingsAU);
    row.cells[8].classList.add("savings-aud", "aud-column");
    
    row.insertCell(9).innerText = ((savingsAU / auCost) * 100).toFixed(2) + "%";
    row.cells[9].classList.add("savings-aud-percent", "aud-column");
    
    row.insertCell(10).innerHTML = '<button class="removerolebtn" onclick="removeRole(this)">&times;</button>';

    updateTotalSavings();
    showJobRolesTable();
    applyCurrencyVisibility();
}
document.addEventListener("DOMContentLoaded", function () {
    let currencySwitcher = document.getElementById("currency-switcher");
    if (currencySwitcher) {
        currencySwitcher.addEventListener("change", applyCurrencyVisibility);
        applyCurrencyVisibility(); // Run initially to apply the correct state
    }
});

// Function to format numbers
function formatNumber(num) {
    return isNaN(num) ? "N/A" : new Intl.NumberFormat('en-US', {
        style: 'decimal', minimumFractionDigits: 2, maximumFractionDigits: 2
    }).format(num);
}

function applyCurrencyVisibility() {
    let currencySwitcher = document.getElementById("currency-switcher");
    if (!currencySwitcher) return;

    let selectedCurrency = currencySwitcher.value;
    let isUSD = selectedCurrency === "us";

    // Update PH cost table header
    let phHeader = document.querySelector("th.ph-cost-header");
    if (phHeader) {
        phHeader.textContent = isUSD ? "PH (USD)" : "PH (AUD)";
    }

    // Toggle visibility of currency-specific columns
    document.querySelectorAll(".usd-column").forEach(el => {
        el.style.display = isUSD ? "table-cell" : "none";
    });

    document.querySelectorAll(".aud-column").forEach(el => {
        el.style.display = isUSD ? "none" : "table-cell";
    });

    // Convert estimated monthly cost
    let estimatedCost = document.getElementById("estimated-cost");
    if (estimatedCost) {
        let usdToAudRate = 1.5; // Exchange rate
        let phpValue = 1056.44; // Base PHP value

        let convertedCost = isUSD ? `₱${phpValue.toFixed(2)}` : `AU$ ${(phpValue / usdToAudRate).toFixed(2)}`;
        estimatedCost.textContent = convertedCost;
    }
}







// Function to handle incrementing staff count
function incrementStaff(button) {
    var row = button.closest('tr');
    var staffCountElement = row.querySelector('.staff-count');
    var staffCount = parseInt(staffCountElement.innerText);

    staffCountElement.innerText = staffCount + 1;
    updateRowCosts(row);
    updateTotalSavings();
}

// Function to handle decrementing staff count
function decrementStaff(button) {
    var row = button.closest('tr');
    var staffCountElement = row.querySelector('.staff-count');
    var staffCount = parseInt(staffCountElement.innerText);

    if (staffCount > 1) {
        staffCountElement.innerText = staffCount - 1;
        updateRowCosts(row);
        updateTotalSavings();
    }
}

// Function to update row-level costs dynamically
function updateRowCosts(row) {
    var staffCount = parseInt(row.querySelector('.staff-count').innerText);
    
    var phCostPerStaff = parseFloat(row.cells[2].innerText.replace(/,/g, ''));
    var phAudCostPerStaff = parseFloat(row.cells[3].innerText.replace(/,/g, ''));
    var usCostPerStaff = parseFloat(row.cells[4].innerText.replace(/,/g, ''));
    var auCostPerStaff = parseFloat(row.cells[7].innerText.replace(/,/g, ''));

    // Ensure values are valid
    if (isNaN(phCostPerStaff) || isNaN(phAudCostPerStaff) || isNaN(usCostPerStaff) || isNaN(auCostPerStaff)) return;

    // Updated total costs
    var totalPhCost = staffCount * phCostPerStaff;
    var totalPhAudCost = staffCount * phAudCostPerStaff;
    var totalUsCost = staffCount * usCostPerStaff;
    var totalAuCost = staffCount * auCostPerStaff;

    // Updated savings calculations
    var savingsUS = totalUsCost - totalPhCost;
    var savingsAU = totalAuCost - totalPhAudCost;

    var savingsUSPercent = totalUsCost > 0 ? ((savingsUS / totalUsCost) * 100).toFixed(2) : "0.00";
    var savingsAUPercent = totalAuCost > 0 ? ((savingsAU / totalAuCost) * 100).toFixed(2) : "0.00";

    // Update the row with new values
    row.cells[5].innerText = formatNumber(savingsUS);
    row.cells[6].innerText = savingsUSPercent + "%";
    row.cells[8].innerText = formatNumber(savingsAU);
    row.cells[9].innerText = savingsAUPercent + "%";
}

// Function to update total savings
function updateTotalSavings() {
    let totalPhUsdCost = 0, totalPhAudCost = 0, totalUsCost = 0, totalAuCost = 0;

    document.querySelectorAll("#job-roles-list tr").forEach(row => {
        let staffCount = parseInt(row.querySelector(".staff-count").innerText);
        
        let phUsdCost = parseFloat(row.cells[2].innerText.replace(/,/g, '')) * staffCount;
        let phAudCost = parseFloat(row.cells[3].innerText.replace(/,/g, '')) * staffCount;
        let usCost = parseFloat(row.cells[4].innerText.replace(/,/g, '')) * staffCount;
        let auCost = parseFloat(row.cells[7].innerText.replace(/,/g, '')) * staffCount;

        totalPhUsdCost += phUsdCost;
        totalPhAudCost += phAudCost;
        totalUsCost += usCost;
        totalAuCost += auCost;
    });

    let selectedCurrency = document.getElementById("currency-switcher").value;
    let isUSD = selectedCurrency === "us";

    let selectedTotalCost = isUSD ? totalUsCost : totalAuCost;
    let totalSavings = selectedTotalCost - (isUSD ? totalPhUsdCost : totalPhAudCost);
    let totalSavingsPercent = selectedTotalCost > 0 ? (totalSavings / selectedTotalCost) * 100 : 0;
    let currencySymbol = isUSD ? "US$" : "AU$";

    document.getElementById("ph-savings").innerHTML = `<span class="currency">${currencySymbol}</span> ${formatNumber(totalSavings)}`;
    document.getElementById("total-savings-percent").innerText = totalSavingsPercent.toFixed(2) + "%";
    document.getElementById("estimated-monthly-cost").innerHTML = `${currencySymbol} ${formatNumber(isUSD ? totalPhUsdCost : totalPhAudCost)}`;
    document.getElementById("total-us-cost").innerHTML = `<span class="currency">${currencySymbol}</span> ${formatNumber(selectedTotalCost)}`;
}




// Show job roles table and hide placeholders
function showJobRolesTable() {
    var table = document.getElementById("job-roles-table");
    var totalSavings = document.getElementById("total-savings");
    var noDataImage = document.getElementById("no-data-image");
    var emptyPlaceholder = document.getElementById("empty-placeholder");

    if (table) {
        table.style.display = "table";
    }

    if (totalSavings) {
        totalSavings.style.display = "block";
    }

    if (noDataImage) {
        noDataImage.style.display = "none";
    }

    if (emptyPlaceholder) {
        emptyPlaceholder.style.display = "none";
    }
}

// Remove a role from the table
function removeRole(button) {
    var row = button.closest("tr");
    var phCost = parseFloat(row.cells[2].innerText.replace(',', ''));
    var usCost = parseFloat(row.cells[3].innerText.replace(',', ''));
    var auCost = parseFloat(row.cells[6].innerText.replace(',', ''));

    row.remove();

    updateTotalSavings();
    checkIfTableIsEmpty();
}

function checkIfTableIsEmpty() {
    var tableBody = document.getElementById("job-roles-list");
    var table = document.getElementById("job-roles-table");
    var totalSavings = document.getElementById("total-savings");
    var placeholder = document.getElementById("empty-placeholder");

    if (tableBody.rows.length === 0) {
        table.style.display = "none";
        totalSavings.style.display = "none";
        placeholder.style.display = "block";
    } else {
        table.style.display = "table";
        totalSavings.style.display = "block";
        placeholder.style.display = "none";
    }
}

// Function to toggle currency visibility
function updateCurrency(selectElement) {
    if (!selectElement) return;

    let selectedCurrency = selectElement.value;
    let isUSD = selectedCurrency === "us";

    document.querySelectorAll(".usd-column").forEach(el => {
        el.style.display = isUSD ? "" : "none";
    });

    document.querySelectorAll(".aud-column").forEach(el => {
        el.style.display = isUSD ? "none" : "";
    });

    updateTotalSavings();
}

// Attach event listener in case the `onchange` attribute is missing
document.addEventListener("DOMContentLoaded", function () {
    let currencySelect = document.querySelector("#currency-switcher");
    if (currencySelect) {
        currencySelect.addEventListener("change", function () {
            updateCurrency(currencySelect);
        });
    }

    document.querySelectorAll(".aud-column").forEach(el => el.style.display = "none"); // Hide AU by default
});




// Ensure table updates correctly on load
document.addEventListener("DOMContentLoaded", function () {
    document.getElementById("job-roles-table").style.display = "none";
    document.getElementById("total-savings").style.display = "none";
    document.getElementById("empty-placeholder").style.display = "block";

    // Hide AU-related columns initially
    document.querySelectorAll(".aud-column").forEach(el => el.style.display = "none");
});


function filterRoles(event) {
    let searchText = event.target.value.toLowerCase();
    let roles = document.querySelectorAll("#roles-list li");

    roles.forEach(role => {
        let roleName = role.querySelector("strong").textContent.toLowerCase();
        if (roleName.includes(searchText)) {
            role.style.display = "";
        } else {
            role.style.display = "none";
        }
    });
}
