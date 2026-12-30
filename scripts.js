
const form = document.getElementById("studentForm");

const nameInput = document.getElementById("studentName");
const rollInput = document.getElementById("studentRoll");
const courseInput = document.getElementById("studentCourse");
const marksInput = document.getElementById("studentMarks");

const tableBody = document.getElementById("studentTableBody");

const searchInput = document.getElementById("searchInput");

const totalStudents = document.getElementById("totalStudents");
const passedStudents = document.getElementById("passedStudents");
const failedStudents = document.getElementById("failedStudents");
const averageMarks = document.getElementById("averageMarks");

const message = document.getElementById("message");
const emptyMessage = document.getElementById("emptyMessage");

const formTitle = document.getElementById("formTitle");
const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");


// Load and validate Local Storage data

function loadStudents() {

    try {

        const savedData = JSON.parse(
            localStorage.getItem("students") || "[]"
        );

        if (!Array.isArray(savedData)) {
            return [];
        }

        return savedData
            .filter(function(student) {

                return student &&
                    typeof student === "object" &&
                    student.id !== undefined;

            })
            .map(function(student) {

                return {

                    id: String(student.id),

                    name: String(student.name ?? ""),

                    roll: String(student.roll ?? ""),

                    course: String(student.course ?? ""),

                    marks: Number(student.marks) || 0

                };

            });

    } catch (error) {

        console.error("Error loading students:", error);

        return [];

    }

}


let students = loadStudents();

let editId = null;


// Generate unique student ID

function generateId() {

    return Date.now().toString() +
        Math.random().toString(36).slice(2);

}


// Save students

function saveStudents() {

    localStorage.setItem(
        "students",
        JSON.stringify(students)
    );

}


// Get pass or fail status

function getStatus(marks) {

    return marks >= 35 ? "Pass" : "Fail";

}


// Display students

function displayStudents(data = students) {

    tableBody.innerHTML = "";

    emptyMessage.hidden = data.length !== 0;

    data.forEach(function(student) {

        const row = document.createElement("tr");


        // Name

        const nameCell = document.createElement("td");

        nameCell.textContent = student.name;

        row.appendChild(nameCell);


        // Roll number

        const rollCell = document.createElement("td");

        rollCell.textContent = student.roll;

        row.appendChild(rollCell);


        // Course

        const courseCell = document.createElement("td");

        courseCell.textContent = student.course;

        row.appendChild(courseCell);


        // Marks

        const marksCell = document.createElement("td");

        marksCell.textContent = student.marks;

        row.appendChild(marksCell);


        // Status

        const statusCell = document.createElement("td");

        const status = getStatus(student.marks);

        statusCell.textContent = status;

        statusCell.className =
            status === "Pass"
                ? "status-pass"
                : "status-fail";

        row.appendChild(statusCell);


        // Action buttons

        const actionCell = document.createElement("td");


        const editButton = document.createElement("button");

        editButton.textContent = "Edit";

        editButton.className = "edit-btn";

        editButton.dataset.id = student.id;


        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.className = "delete-btn";

        deleteButton.dataset.id = student.id;


        actionCell.append(editButton, deleteButton);

        row.appendChild(actionCell);


        tableBody.appendChild(row);

    });


    updateDashboard();

}


// Dashboard calculation

function updateDashboard() {

    const total = students.length;


    const passed = students.filter(function(student) {

        return student.marks >= 35;

    }).length;


    const failed = total - passed;


    const totalMarks = students.reduce(function(sum, student) {

        return sum + student.marks;

    }, 0);


    const average = total === 0
        ? 0
        : totalMarks / total;


    totalStudents.textContent = total;

    passedStudents.textContent = passed;

    failedStudents.textContent = failed;

    averageMarks.textContent = average.toFixed(1);

}


// Reset form

function resetForm() {

    form.reset();

    editId = null;

    formTitle.textContent = "Add New Student";

    submitBtn.textContent = "Add Student";

    cancelBtn.hidden = true;

    message.textContent = "";

}


// Display message

function showMessage(text, color = "green") {

    message.textContent = text;

    message.style.color = color;

}


// Add or update student

form.addEventListener("submit", function(event) {

    event.preventDefault();


    const name = nameInput.value.trim();

    const roll = rollInput.value.trim();

    const course = courseInput.value;

    const marks = Number(marksInput.value);


    // Validate empty fields

    if (
        !name ||
        !roll ||
        !course ||
        marksInput.value.trim() === ""
    ) {

        showMessage("Please fill all fields.", "red");

        return;

    }


    // Validate marks

    if (
        !Number.isFinite(marks) ||
        marks < 0 ||
        marks > 100
    ) {

        showMessage(
            "Marks must be between 0 and 100.",
            "red"
        );

        return;

    }


    // Check duplicate roll number safely

    const duplicateRoll = students.some(function(student) {

        const existingRoll = String(
            student.roll ?? ""
        ).toLowerCase();

        return existingRoll === roll.toLowerCase() &&
            student.id !== editId;

    });


    if (duplicateRoll) {

        showMessage(
            "Roll number already exists.",
            "red"
        );

        return;

    }


    // Update student

    if (editId !== null) {

        students = students.map(function(student) {

            if (student.id === editId) {

                return {

                    id: student.id,

                    name: name,

                    roll: roll,

                    course: course,

                    marks: marks

                };

            }

            return student;

        });

        showMessage("Student updated successfully!");


    } else {

        // Add new student

        const newStudent = {

            id: generateId(),

            name: name,

            roll: roll,

            course: course,

            marks: marks

        };

        students.push(newStudent);

        showMessage("Student added successfully!");

    }


    saveStudents();

    displayStudents();

    resetForm();

});


// Search students - corrected version

searchInput.addEventListener("input", function() {

    const searchValue = String(
        searchInput.value ?? ""
    ).toLowerCase().trim();


    const filteredStudents = students.filter(function(student) {

        const name = String(
            student.name ?? ""
        ).toLowerCase();

        const roll = String(
            student.roll ?? ""
        ).toLowerCase();

        const course = String(
            student.course ?? ""
        ).toLowerCase();


        return (
            name.includes(searchValue) ||
            roll.includes(searchValue) ||
            course.includes(searchValue)
        );

    });


    displayStudents(filteredStudents);

});


// Event delegation for edit and delete

tableBody.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button || !tableBody.contains(button)) {

        return;

    }


    const id = button.dataset.id;


    // Edit student

    if (button.classList.contains("edit-btn")) {

        const student = students.find(function(student) {

            return student.id === id;

        });


        if (!student) {

            showMessage("Student not found.", "red");

            return;

        }


        nameInput.value = student.name;

        rollInput.value = student.roll;

        courseInput.value = student.course;

        marksInput.value = student.marks;


        editId = student.id;


        formTitle.textContent = "Edit Student";

        submitBtn.textContent = "Update Student";

        cancelBtn.hidden = false;


        message.textContent = "";

        nameInput.focus();

    }


    // Delete student

    if (button.classList.contains("delete-btn")) {

        const confirmed = confirm(
            "Are you sure you want to delete this student?"
        );


        if (!confirmed) {

            return;

        }


        students = students.filter(function(student) {

            return student.id !== id;

        });


        saveStudents();

        displayStudents();


        if (editId === id) {

            resetForm();

        }


        showMessage("Student deleted successfully!");

    }

});


// Cancel edit

cancelBtn.addEventListener("click", function() {

    resetForm();

});


// Initial rendering

displayStudents();
