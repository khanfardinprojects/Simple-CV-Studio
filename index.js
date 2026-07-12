/* ======================================================
INTRO ANIMATION
(controls intro overlay on first visit)
====================================================== */

document.addEventListener("DOMContentLoaded", () => {


    const introOverlay = document.getElementById("introOverlay");

    if (!sessionStorage.getItem("introPlayed")) {

        setTimeout(() => {
            introOverlay.style.display = "none";
        }, 3000);

        sessionStorage.setItem("introPlayed", "true");

    } else {
        introOverlay.style.display = "none";
    }


});

/* ======================================================
SIDE PANEL (PROFILE PANEL CONTROL)
====================================================== */

const profileBtn = document.getElementById("profileBtn");
const sidePanel = document.getElementById("sidePanel");
const overlay = document.getElementById("overlay");
const closePanel = document.getElementById("closePanel");

profileBtn.addEventListener("click", () => {
    sidePanel.classList.add("active");
    overlay.classList.add("active");
});

closePanel.addEventListener("click", closeSidePanel);
overlay.addEventListener("click", closeSidePanel);

function closeSidePanel() {
    sidePanel.classList.remove("active");
    overlay.classList.remove("active");
}


// Listen Update
window.addEventListener("templatesUpdated", () => {
    updateCVCount();
});


// AUTHENTICATION LOGIC
// (login + dashboard rendering)
document.addEventListener("DOMContentLoaded", () => {

    const authContainer = document.getElementById("authContainer");
    const profileName = document.querySelector(".user-name");
    const profileEmail = document.querySelector(".user-email");


    // LOGIN VIEW
    function renderLogin() {

        authContainer.innerHTML = `
    <div class="account-card not-logged">

        <h3 class="login-title">Login to Continue</h3>

        <input type="email" id="email" placeholder="Email Address" class="auth-input">

        <div class="password-wrapper" style="position: relative">
            <input type="password" id="password" placeholder="Password" class="auth-input">
            <span class="toggle-password" id="togglePassword" style="position: absolute; top:14px; right:12px">
                <img src="assets/hide-pass-svg.svg" alt="Toggle" style="width:16px;">
            </span>
        </div>

        <button id="loginBtn" class="primary-btn small full-width">
            Login
        </button>

    </div> `;

        const passwordInput = document.getElementById("password");
        const togglePassword = document.getElementById("togglePassword");

        passwordInput.addEventListener("keypress", function (e) {

            if (e.key === "Enter") {
                document.getElementById("loginBtn").click();
            }

        });


        togglePassword.addEventListener("click", () => {

            if (passwordInput.type === "password") {

                passwordInput.type = "text";
                togglePassword.innerHTML = "<img src='assets/show-pass-svg.svg' style='width:16px'; >";

            } else {

                passwordInput.type = "password";
                togglePassword.innerHTML = "<img src='assets/hide-pass-svg.svg' style='width:16px'; >";

            }

        });


        document.getElementById("loginBtn").addEventListener("click", () => {

            const email = document.getElementById("email").value.trim();
            const password = passwordInput.value.trim();
            
            // Case 1: Nothing filled
            if (!email && !password) {

                showAlert("Please login to continue.", "error");
                return;

            }
            // Case 2: Only one field filled
            if (!email || !password) {

                showAlert("Please fill all fields.", "error");
                return;

            }
            // Case 3: Login success
            localStorage.setItem("token", "fake-token");
            localStorage.setItem("userEmail", email);
            localStorage.setItem("userName", email.split("@")[0]);

            showAlert("Login successful!", "success");

            setTimeout(() => location.reload(), 1000);

        });

    }



    /* =====================================
    DASHBOARD VIEW
    ===================================== */

    function openCVNameModal() {

        const modal = document.getElementById("cvNameModal");
        const nameInput = document.getElementById("cvHolderName");

        nameInput.value = "";
        modal.classList.add("active");
        nameInput.focus();

    }


    function renderDashboard() {


        const email = localStorage.getItem("userEmail");
        const name = localStorage.getItem("userName");

        const templates = JSON.parse(localStorage.getItem("templates")) || [];
        const savedCount = templates.length;

        authContainer.innerHTML = `
    <div class="account-card">

        <div class="account-header">
            <div class="avatar-circle">
                ${name ? name.charAt(0).toUpperCase() : "U"}
            </div>
            <div>
                <h3>Welcome back</h3>
                <p class="username">${name || "User"}</p>
            </div>
        </div>

        <div class="account-stats">
            <div class="stat-box">
                <span class="stat-number">${savedCount}</span>
                <span class="stat-label">Saved CVs</span>
            </div>
        </div>

        <div class="account-actions">
            <button class="secondary-btn panel-btn" id="myTemplatesBtn">My Templates</button>
            <button id="newCV" class="secondary-btn">Create New CV</button>
            <button class="logout-btn" id="logoutBtn">Logout</button>
        </div>

    </div>
            `;

        /* =============================
CREATE NEW CV BUTTON
============================= */

        const newCVBtn = document.getElementById("newCV");

        if (newCVBtn) {

            newCVBtn.addEventListener("click", openCVNameModal);

        }



        /* =====================================
        LOGOUT
        ===================================== */


        document.getElementById("logoutBtn").addEventListener("click", () => {

            localStorage.removeItem("token");
            localStorage.removeItem("userEmail");
            localStorage.removeItem("userName");

            location.reload();

        });


        /* =====================================
        UPDATE SIDE PANEL USER INFO
        ===================================== */


        const profileName = document.querySelector(".user-name");
        const profileEmail = document.querySelector(".user-email");

        if (profileName) profileName.textContent = name;
        if (profileEmail) profileEmail.textContent = email;


        /* =====================================
        MY TEMPLATES OVERLAY
        ===================================== */


        const myTemplatesBtn = document.getElementById("myTemplatesBtn");
        const templatesOverlay = document.getElementById("templatesOverlay");
        const closeTemplates = document.getElementById("closeTemplates");

        if (myTemplatesBtn) {

            myTemplatesBtn.addEventListener("click", () => {

                templatesOverlay.classList.add("active");
                renderTemplates();

            });

        }

        if (closeTemplates) {

            closeTemplates.addEventListener("click", () => {

                templatesOverlay.classList.remove("active");

            });

        }

        /* =====================================
        CREATE NEW CV MODAL
        ===================================== */

        const modal = document.getElementById("cvNameModal");
        const confirmBtn = document.getElementById("confirmCVName");
        const cancelBtn = document.getElementById("cancelCVName");
        const nameInput = document.getElementById("cvHolderName");

        nameInput.addEventListener("keypress", function (e) {

            if (e.key === "Enter") {
                confirmBtn.click();
            }

        });



        if (confirmBtn) {

            confirmBtn.onclick = () => {

                const name = nameInput.value.trim();

                if (!name) {

                    showAlert("Please enter the CV holder name.", "error");
                    return;

                }

                localStorage.setItem("cvHolderName", name);

                /* CLEAR OLD EDITING DATA */
                localStorage.removeItem("editingCV");

                modal.classList.remove("active");

                window.location.href = "./cv-maker/cv-maker.html";

            };

        }

        if (cancelBtn) {

            cancelBtn.onclick = () => {

                modal.classList.remove("active");

            };

        }

    }


    /* =====================================
    LOGIN STATE CHECK
    ===================================== */


    if (localStorage.getItem("token")) {

        renderDashboard();

    } else {

        renderLogin();

    }


    /* =====================================
    CONTINUE CV
    ===================================== */


    const continueBtn = document.getElementById("continueCV");

    if (continueBtn) {

        continueBtn.addEventListener("click", () => {

            window.location.href = "./cv-maker/cv-maker.html";

        });

    }



    /* =====================================
    START BUILDING BUTTON
    ===================================== */


    const startBuildingBtn = document.getElementById("startCVBtn1");

    if (startBuildingBtn) {

        startBuildingBtn.addEventListener("click", () => {

            if (localStorage.getItem("token")) {

                openCVNameModal();

            } else {

                showAlert("Please login to continue.", "error");

            }

        });

    }



    /* ======================================================
    CUSTOM ALERT SYSTEM
    ====================================================== */

    function showAlert(message, type = "error") {


        const alertBox = document.getElementById("customAlert");

        alertBox.textContent = message;
        alertBox.className = "custom-alert show";

        if (type === "error") {
            alertBox.classList.add("alert-error");
        } else {
            alertBox.classList.add("alert-success");
        }

        setTimeout(() => {
            alertBox.classList.remove("show");
        }, 2500);


    }

    /* ======================================================
    TEMPLATE STORAGE LOGIC
    ====================================================== */

    const templates = JSON.parse(localStorage.getItem("templates")) || [];
    const savedCount = templates.length;

    function saveTemplate() {


        let templates = JSON.parse(localStorage.getItem("templates")) || [];

        const newTemplate = {

            id: Date.now(),
            name: localStorage.getItem("cvHolderName") || "My CV",
            data: cvData,
            date: new Date().toLocaleDateString()

        };

        if (templates.length >= 5) {
            alert("You can create only 5 templates. Delete older ones to create new.");
            return;
        }

        templates.push(newTemplate);

        localStorage.setItem("templates", JSON.stringify(templates));


    }

    console.log("no save")

    /* ======================================================
    TEMPLATE RENDERING
    ====================================================== */

    function renderTemplates() {


        const container = document.getElementById("templatesList");

        if (!container) {
            console.log("templatesList not ready yet");
            return;
        }

        container.innerHTML = "";

        setTimeout(() => {

            const templates = JSON.parse(localStorage.getItem("templates")) || [];

            container.innerHTML = "";

            if (templates.length === 0) {
                showEmptyState();
                return;
            }

            templates.forEach((tpl, index) => {

                const card = document.createElement("div");

                card.className = "template-card";

                card.innerHTML = `
        <h3>${tpl.name.replace("Resume", "CV")}</h3>
        <p>Saved: ${tpl.date}</p>

        <button onclick="continueEditing(${tpl.id})">
        Continue Editing
        </button>

        <button onclick="deleteTemplate(${tpl.id})">
        Delete
        </button>
        `;

                container.appendChild(card);

            });

        }, 400);


    }

    /* ======================================================
    EMPTY TEMPLATE STATE
    ====================================================== */

    function showEmptyState() {


        const container = document.getElementById("templatesList");

        container.innerHTML = `


        <div class="empty-state">

        <img src="assets/empty-cv.svg" width="120">

        <h3>No CV Templates Yet</h3>

        <p>Create your first CV to see it here.</p>

        <button id="createCVBtn" class="primary-btn">
        Create New CV
        </button>

        </div>

        `;


        const createBtn = document.getElementById("createCVBtn");

        if (createBtn) {

            createBtn.addEventListener("click", openCVNameModal);

        }


    }

    /* ======================================================
    CONTINUE EDITING TEMPLATE
    ====================================================== */

    window.continueEditing = function (id) {

        const templates = JSON.parse(localStorage.getItem("templates")) || [];

        const selected = templates.find(t => t.id === id);

        localStorage.setItem("editingCV", JSON.stringify(selected.data));
        localStorage.setItem("currentCVId", id); // IMPORTANT

        window.location.href = "./cv-maker/cv-maker.html";

    }

    // CV Count Update
    function updateCVCount() {

        const templates = JSON.parse(localStorage.getItem("templates")) || [];
        const countElement = document.querySelector(".stat-number");

        if (countElement) {
            countElement.textContent = templates.length;
        }

    }

    /* ======================================================
    DELETE TEMPLATE
    ====================================================== */

    window.deleteTemplate = function (id) {

        let templates = JSON.parse(localStorage.getItem("templates")) || [];

        templates = templates.filter(t => t.id !== id);

        localStorage.setItem("templates", JSON.stringify(templates));

        renderTemplates();
        updateCVCount();

    }

});