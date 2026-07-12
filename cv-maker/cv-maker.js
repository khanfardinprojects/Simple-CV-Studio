/* ======================================================
1 BUILDER INITIALIZATION
====================================================== */

console.log("CV Builder Loaded");

if (!localStorage.getItem("editingCV")) {
    localStorage.removeItem("currentCVId");
}

let isSaved = false;


/* ======================================================
2 CV DATA STATE
====================================================== */

const cvData = {

    personal: {
        fullName: "",
        role: "",
        email: "",
        phone: "",
        pin: "",
        profile: ""
    },

    summary: "",

    education: [],
    experience: [],

    skills: [""],
    languages: [""],
    interest: [""]

};


/* ======================================================
3 LOAD EXISTING TEMPLATE
====================================================== */

const editing = JSON.parse(localStorage.getItem("editingCV"));

if (editing) {
    Object.assign(cvData, editing);
}


/* ======================================================
4 TOPBAR ACTIONS
====================================================== */

const downloadBtn = document.getElementById("downloadBtn");

if (downloadBtn) {

    downloadBtn.addEventListener("click", () => {

        localStorage.setItem("recentCV", JSON.stringify(cvData));
        isSaved = true;

        const name = cvData.personal.fullName || "SimpleCV Studio";

        // change page title before printing
        document.title = name.replace(/\s+/g, "-") + "-CV-SimpleCVStudio";

        window.print();

        // restore title after print
        setTimeout(() => {
            document.title = "SimpleCV Studio -CV Maker";
        }, 1000);

    });

}

// ---------------------------------------------------

// const downloadBtn = document.getElementById("downloadBtn");

// if (downloadBtn) {

//     downloadBtn.addEventListener("click", () => {

//         const element = document.getElementById("previewPages");

//         const name = cvData.personal.fullName || "SimpleCVStudio";

//         const opt = {
//             margin: 0,
//             filename: name + "-CV.pdf",
//             image: { type: "jpeg", quality: 0.98 },
//             html2canvas: { scale: 2 },
//             jsPDF: { unit: "mm", format: "a4", orientation: "portrait" }
//         };

//         html2pdf().set(opt).from(element).save();

//     });

// }

// ===================================================

// Home
const homeBtn = document.getElementById("homeBtn");

homeBtn.addEventListener("click", () => {
    if (!isSaved) {
        const confirmLeave = confirm("Your CV is not saved, Click on SAVE icon to save your CV, Do you want to leave without saving?.");
        if (!confirmLeave) {
            return;
        }
    }

    isSaved = true;
    window.location.href = "../index.html";
})

// Mobile Preview
document.addEventListener("DOMContentLoaded", function () {

    const previewBtn = document.getElementById("mobilePreviewBtn");
    const mobileOverlay = document.getElementById("mobilePreviewOverlay");
    const previewContent = document.getElementById("mobilePreviewContent");
    const previewPages = document.getElementById("previewPages");

    if (!previewBtn) return;

    previewBtn.addEventListener("click", function () {

        previewContent.innerHTML = previewPages.innerHTML;
        mobileOverlay.classList.add("active");

    });

    previewContent.addEventListener("click", function (e) {

        if (e.target === previewContent) {
            mobileOverlay.classList.remove("active");
        }

    });

});

// Save Template
const saveBtn = document.getElementById("saveTemplateBtn");

if (saveBtn) {

    saveBtn.addEventListener("click", () => {

        let templates = JSON.parse(localStorage.getItem("templates")) || [];

        const currentId = localStorage.getItem("currentCVId");

        if (currentId) {

            // UPDATE EXISTING CV
            const index = templates.findIndex(t => t.id == currentId);

            if (index !== -1) {
                templates[index].data = cvData;
                templates[index].date = new Date().toLocaleDateString();
            }

        } else {

            // CREATE NEW CV
            if (templates.length >= 5) {
                showAlert("Maximum 5 CVs allowed. Delete old CV to create new.", "error");
                return;
            }

            const newTemplate = {
                id: Date.now(),
                name: (localStorage.getItem("cvHolderName") || "My CV") + " Resume",
                data: cvData,
                date: new Date().toLocaleDateString()
            };

            templates.push(newTemplate);

        }

        localStorage.setItem("templates", JSON.stringify(templates));

        localStorage.removeItem("currentCVId");

        window.dispatchEvent(new Event("templatesUpdated"));

        isSaved = true;

        showAlert("Your CV has been saved successfully!", "success");

    });



    // Show Alert
    function showAlert(message, type = "success") {

        const alertBox = document.getElementById("customAlert");

        if (!alertBox) return;

        alertBox.textContent = message;

        alertBox.className = "custom-alert show";

        if (type === "success") {
            alertBox.classList.add("alert-success");
        } else {
            alertBox.classList.add("alert-error");
        }

        setTimeout(() => {
            alertBox.classList.remove("show");
        }, 2500);

    }

}


/* ======================================================
5 SIDEBAR NAVIGATION
====================================================== */

const sidebarItems = document.querySelectorAll(".sidebar li");

sidebarItems.forEach(item => {

    item.addEventListener("click", () => {

        const id = item.getAttribute("data-target");
        const section = document.getElementById(id);

        section.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

        sidebarItems.forEach(i => i.classList.remove("active"));
        item.classList.add("active");

    });

});


/* ======================================================
6 AUTO HIGHLIGHT INPUT FOCUS
====================================================== */

document.addEventListener("focusin", function (e) {

    const parentCard = e.target.closest(".form-card");

    if (!parentCard) return;

    const sectionId = parentCard.id;

    sidebarItems.forEach(item => {

        item.classList.remove("active");

        if (item.getAttribute("data-target") === sectionId) {
            item.classList.add("active");
        }

    });

});


/* ======================================================
7 INPUT LISTENERS
====================================================== */

document.querySelectorAll("input, textarea").forEach(input => {

    input.addEventListener("input", handleInputChange);

});

function handleInputChange(e) {

    isSaved = false;

    const id = e.target.id;
    const value = e.target.value;

    if (cvData.personal.hasOwnProperty(id)) {
        cvData.personal[id] = value;
    }

    else if (id === "summary") {
        cvData.summary = value;
    }

    renderPreview();
}


/* ======================================================
8 FORM AUTO FILL
====================================================== */

function fillInputs() {

    document.getElementById("fullName").value = cvData.personal.fullName || "";
    document.getElementById("role").value = cvData.personal.role || "";
    document.getElementById("email").value = cvData.personal.email || "";
    document.getElementById("phone").value = cvData.personal.phone || "";
    document.getElementById("pin").value = cvData.personal.pin || "";
    document.getElementById("profile").value = cvData.personal.profile || "";

    document.getElementById("summary").value = cvData.summary || "";

}

fillInputs();


/* ======================================================
9 PREVIEW RENDER SYSTEM
====================================================== */

function renderPreview() {

    const pagesContainer = document.getElementById("previewPages");

    pagesContainer.innerHTML = `<div class="a4-paper"></div>`;

    const firstPage = pagesContainer.querySelector(".a4-paper");

    renderHeader(firstPage);
    renderSummary(firstPage);
    renderEducationPreview(firstPage);
    renderExperiencePreview(firstPage);
    renderSkillsPreview(firstPage);
    renderLanguagesPreview(firstPage);
    renderInterestPreview(firstPage);
}


/* ======================================================
10 HEADER PREVIEW
====================================================== */

function renderHeader(page) {

    const { fullName, role, email, phone, pin, profile } = cvData.personal;

    if (!fullName && !role && !email && !phone && !pin && !profile) return;

    page.innerHTML += `
        <div class="cv-section">
            <div class="cv-header">

                ${fullName ? `<h1>${fullName}</h1>` : ""}
                ${role ? `<h2>${role}</h2>` : ""}

                <div class="contact-row">
                    ${phone ? `<span>${phone}</span>` : ""}
                    ${email ? `<span>${email}</span>` : ""}
                    ${pin ? `<span>${pin}</span>` : ""}
                    ${profile ? `<span>${profile}</span>` : ""}
                </div>

            </div>
        </div>
    `;
}


/* ======================================================
11 SUMMARY PREVIEW
====================================================== */

function renderSummary(page) {

    if (!cvData.summary.trim()) return;

    page.innerHTML += `
        <div class="cv-section">
            <h3>Summary</h3>
            <p style="font-size:14px;font-weight:550">
                ${cvData.summary}
            </p>
        </div>
    `;
}

/* ======================================================
12 EDUCATION SYSTEM
====================================================== */

function addEducation() {

    const index = cvData.education.length;

    cvData.education.push({
        school: "",
        course: "",
        gpa: "",
        location: "",
        duration: ""
    });

    const container = document.getElementById("educationContainer");

    const block = document.createElement("div");
    block.classList.add("block");

    block.innerHTML = `

        <input placeholder="Institute Name"
        oninput="updateEducation(${index}, 'school', this.value)">

        <input placeholder="Course"
        oninput="updateEducation(${index}, 'course', this.value)">

        <input placeholder="Location"
        oninput="updateEducation(${index}, 'location', this.value)">

        <input placeholder="Duration (e.g : 2021 - 2023)"
        oninput="updateEducation(${index}, 'duration', this.value)">

        <input placeholder="GPA"
        oninput="updateEducation(${index}, 'gpa', this.value)">
    `;

    container.appendChild(block);
}

function updateEducation(index, field, value) {

    isSaved = false;

    cvData.education[index][field] = value;

    renderPreview();
}

function renderEducationPreview(page) {

    const valid = cvData.education.filter(e => e.school || e.course);

    if (valid.length === 0) return;

    let html = `<div class="cv-section"><h3>Education</h3>`;

    valid.forEach(e => {

        html += `

        <p><strong style="font-size:17px;font-weight:550;">${e.school}</strong></p>

        <p>${e.location || ""} ${e.duration ? "| " + e.duration : ""}</p>

        <p>${e.course}</p>

        ${e.gpa ? `<p style="margin-bottom:15px">GPA: ${e.gpa}</p>` : ""}

        `;

    });

    html += "</div>";

    page.innerHTML += html;
}


/* ======================================================
13 EXPERIENCE SYSTEM
====================================================== */

function addExperience() {

    const index = cvData.experience.length;

    cvData.experience.push({
        company: "",
        role: "",
        duration: "",
        location: "",
        description: ""
    });

    const container = document.getElementById("experienceContainer");

    const block = document.createElement("div");

    block.classList.add("block");

    block.innerHTML = `

        <input placeholder="Company Name"
        oninput="updateExperience(${index}, 'company', this.value)">

        <input placeholder="Role"
        oninput="updateExperience(${index}, 'role', this.value)">

        <input placeholder="Location"
        oninput="updateExperience(${index}, 'location', this.value)">

        <input placeholder="Duration (e.g: 2021 - 2023/Present)"
        oninput="updateExperience(${index}, 'duration', this.value)">

        <textarea placeholder="Description (Optional)"
        oninput="updateExperience(${index}, 'description', this.value)"></textarea>

    `;

    container.appendChild(block);
}

function updateExperience(index, field, value) {

    isSaved = false;

    cvData.experience[index][field] = value;

    renderPreview();
}

function renderExperiencePreview(page) {

    const valid = cvData.experience.filter(e => e.company || e.role);

    if (valid.length === 0) return;

    let html = `<div class="cv-section"><h3>Experience</h3>`;

    valid.forEach(e => {

        html += `

        <p style="font-size:17px;font-weight:550">
        <strong>${e.company} - ${e.role}</strong>
        </p>

        <p>${e.location || ""} ${e.duration ? "| " + e.duration : ""}</p>

        <p style="margin:10px 0 20px 0;font-size:14px;font-weight:550;">
        ${e.description}
        </p>

        `;

    });

    html += "</div>";

    page.innerHTML += html;
}


/* ======================================================
12 SKILLS
====================================================== */

function addSkillInput() {

    const index = cvData.skills.length;

    cvData.skills.push("");

    const container = document.getElementById("skillsContainer");

    const input = document.createElement("input");

    input.placeholder = "Enter skill";

    input.oninput = function () {

        isSaved = false;
        cvData.skills[index] = this.value;

        renderPreview();

    };

    container.appendChild(input);

}

function renderSkillsPreview(page) {

    const valid = cvData.skills.filter(s => s.trim() !== "");

    if (valid.length === 0) return;

    let html = `
        <div class="cv-section">
        <h3>Skills</h3>
        <ul style="padding-left:20px;">
    `;

    valid.forEach(skill => {
        html += `<li>${skill}</li>`;
    });

    html += `</ul></div>`;

    page.innerHTML += html;
}


/* ======================================================
13 LANGUAGES
====================================================== */

function addLanguageInput() {

    const index = cvData.languages.length;

    cvData.languages.push("");

    const container = document.getElementById("languagesContainer");

    const input = document.createElement("input");

    input.placeholder = "Enter language";

    input.oninput = function () {

        isSaved = false;
        cvData.languages[index] = this.value;

        renderPreview();

    };

    container.appendChild(input);
}

function renderLanguagesPreview(page) {

    const valid = cvData.languages.filter(l => l.trim() !== "");

    if (valid.length === 0) return;

    let html = `
        <div class="cv-section">
        <h3>Languages</h3>
        <ul style="padding-left:20px;">
    `;

    valid.forEach(lang => {
        html += `<li>${lang}</li>`;
    });

    html += `</ul></div>`;

    page.innerHTML += html;
}


/* ======================================================
14 INTEREST
====================================================== */

function addInterestInput() {

    const index = cvData.interest.length;

    cvData.interest.push("");

    const container = document.getElementById("interestContainer");

    const input = document.createElement("input");

    input.placeholder = "Enter interest";

    input.oninput = function () {

        isSaved = false;
        cvData.interest[index] = this.value;

        renderPreview();

    };

    container.appendChild(input);
}

function renderInterestPreview(page) {

    const valid = cvData.interest.filter(i => i.trim() !== "");

    if (valid.length === 0) return;

    let html = `
        <div class="cv-section">
        <h3>Interest</h3>
        <ul style="padding-left:20px;">
    `;

    valid.forEach(int => {
        html += `<li>${int}</li>`;
    });

    html += `</ul></div>`;

    page.innerHTML += html;
}


/* ======================================================
15 INITIALIZE DYNAMIC INPUTS
====================================================== */

document.addEventListener("DOMContentLoaded", () => {

    cvData.skills.forEach(() => addSkillInput());
    cvData.languages.forEach(() => addLanguageInput());
    cvData.interest.forEach(() => addInterestInput());

    renderPreview();

});


/* ======================================================
16 EXIT WARNING
====================================================== */

window.addEventListener("beforeunload", function (e) {

    if (!isSaved) {
        e.preventDefault();
        e.returnValue = "";
    }


});
