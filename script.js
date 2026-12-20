console.log("SCRIPT STARTED");
import {createClient} from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";
const supabaseUrl = "https://gxmgctbwmucuriyqijht.supabase.co";
const supabaseKey = "sb_publishable_xTlo46IJXMcjvKlpwfreBQ_UKlSr9x8";
const supabase = createClient(supabaseUrl, supabaseKey);
supabase.auth.onAuthStateChange(function(event, session) {
    console.log("Auth event:", event);
    console.log("Session:", session);

    if (event === "PASSWORD_RECOVERY") {
        document.getElementById("auth-section").style.display = "none";
        document.getElementById("reset-password-section").style.display = "block";
    }
    if(session && (event === "SIGNED_IN" || event === "INITIAL_SESSION")){
        document.getElementById("auth-section").style.display = "none";
        document.getElementById("logout-section").style.display = "block";
        setTimeout(function(){
            fetchProjects();
        }, 0);
    }
    else if(event == "SIGNED_OUT"){
        document.getElementById("auth-section").style.display = "block";
        document.getElementById("logout-section").style.display = "none";
        projects=[];
        renderProjects();
    }
});
const logoutButton = document.getElementById("logout-button");
logoutButton.addEventListener("click", async function(){
    const { error } = await supabase.auth.signOut();
    if (error){
        alert ("Error logging out: " + error.message)
    } 
});
window.supabase = supabase;
console.log("Supabase client created:", window.supabase);
const signupForm = document.getElementById("signup-form");
const loginForm = document.getElementById("login-form");
signupForm.addEventListener("submit", async function(event) {
    event.preventDefault();
    const email = document.getElementById("signup-email").value;
    const password = document.getElementById("signup-password").value;
    const { data, error } = await supabase.auth.signUp({
        email: email,
        password: password
    });
    if (error) {
        alert("Error signing up: " + error.message);
    } else {
        "Successfully signed up! Please check your email to confirm your account.";
    }
})
loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();
    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;
    const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password
    });
    if (error) {
        alert("Error logging in: " + error.message);
    } else {
        alert("Successfully logged in!");
    }
});
const resetPasswordForm = document.getElementById("reset-password-form");
resetPasswordForm.addEventListener("sumbit", async function(event){
    event.preventDefault();
    const newPassword = document.getElementById("new-password").value;
    const { data, error } = await supabase.auth.updateUser({
        password: newPassword
    });
    if (error){
        alert("Error updating password:" + error.message);
    } else{
        alert("Password Reset Successful");
        resetPasswordForm.reset();
    }
})
const forgotPasswordLink = document.getElementById("forgot-password");
forgotPasswordLink.addEventListener("click", async function(event) {
    event.preventDefault();
    const email = document.getElementById("login-email").value;
    const { data, error } = await supabase.auth.resetPasswordForEmail(email,{
        redirectTo: "https://localhost:5500/index.html"
    });
    if (error) {
        alert("Error resetting password: " + error.message);
    } else {
        alert("Password reset email sent!");
    }
});

const backlogCount = document.getElementById("backlog-count");
const inProgressCount = document.getElementById("in-progress-count");
const reviewCount = document.getElementById("review-count");
const completedCount = document.getElementById("completed-count");
const button = document.querySelector(".create-project-button");
const backlogColumn = document.querySelector("#backlog-column");
const inProgressColumn = document.querySelector("#in-progress-column");
const reviewColumn = document.querySelector("#review-column");
const completedColumn = document.querySelector("#completed-column");
const projectNameInput = document.querySelector("#project-name");
const projectCategoryInput = document.querySelector("#project-category");
const projectNotesInput = document.querySelector("#project-notes");
const completedEmpty = document.querySelector("#completed-empty");
const defaultProjects = [
    {
        name: "Portfolio Website",
        category: "Web",
        notes: "Homepage layout done, need to add projects section",
        status: "in-progress"
    },
    {
        name: "Poster Design For Tech Fest",
        category: "Design",
        notes: "Creating the first draft",
        status: "backlog"
    },
    {
        name: "IoT Weather Station",
        category: "Hardware",
        notes: "Calibrating sensors",
        status: "review"
    }
];
function updateProjectCounts() {
    backlogCount.textContent = projects.filter(function(project) {
        return project.status === "backlog";
    }).length;

    inProgressCount.textContent = projects.filter(function(project) {
        return project.status === "in-progress";
    }).length;

    reviewCount.textContent = projects.filter(function(project) {
        return project.status === "review";
    }).length;

    completedCount.textContent = projects.filter(function(project) {
        return project.status === "completed";
    }).length;
}
let projects= [];
function saveProjects() {
    localStorage.setItem("projects", JSON.stringify(projects));
}
async function fetchProjects(){
    const { data, error } = await supabase.from("projects").select("*");
    if (error) {
        console.log("error:", error);
        return;
    }
    projects = data;
    renderProjects();
}
function updateEmptyMessage() {
    if (completedColumn.querySelector(".project-card")) {
        completedEmpty.style.display = "none";
    } else {
        completedEmpty.style.display = "block";
    }
}
function createProjectCard(project) {

    const card = document.createElement("article");

    card.className = "project-card";

    card.innerHTML = `
        <h3>${project.name}</h3>
        <span class="category ${project.category.toLowerCase()}">${project.category}</span>
        <p>${project.notes}</p>
        <select class="project-status">
            <option value="backlog" ${project.status === "backlog" ? "selected" : ""}>Backlog</option>
            <option value="in-progress" ${project.status === "in-progress" ? "selected" : ""}>In Progress</option>
            <option value="review" ${project.status === "review" ? "selected" : ""}>Review</option>
            <option value="completed" ${project.status === "completed" ? "selected" : ""}>Completed</option>
        </select>
        <button class="edit-project">Edit</button>
        <button class="delete-project">Delete</button>
    `;
    const statusSelect = card.querySelector(".project-status");
    const editButton = card.querySelector(".edit-project");
    editButton.addEventListener("click", function() {
        const nameInput = document.createElement("input");
        nameInput.value = project.name;
        const projectTitle = card.querySelector("h3");
        projectTitle.replaceWith(nameInput);
        const notesInput = document.createElement("textarea");
        notesInput.value = project.notes;
        const projectNotes = card.querySelector("p");
        projectNotes.replaceWith(notesInput);
        const categoryInput = document.createElement("select");
        const categories = ["Design", "Web", "Hardware"];
        categories.forEach(function (category) {
            const option = document.createElement("option");
            option.value=category;
            option.textContent=category;
            if (category === project.category) {
                option.selected = true;
            }
            categoryInput.appendChild(option);
        });
        const projectCategory = card.querySelector(".category");
        projectCategory.replaceWith(categoryInput);
        editButton.style.display = "none";
        const saveButton = document.createElement("button");
        saveButton.textContent = "Save";
        saveButton.className = "save-project";
        const cancelButton = document.createElement("button");
        cancelButton.textContent = "Cancel";
        cancelButton.className = "cancel-edit";
        const editActions= document.createElement("div");
        editActions.className = "edit-actions";
        editActions.append(saveButton, cancelButton);
        card.appendChild(editActions);
        saveButton.addEventListener("click", async function() {
            const { error } = await supabase.from("projects").update({
                name: nameInput.value,
                notes: notesInput.value,
                category: categoryInput.value
        }).eq("id", project.id);
        if(error){
            alert ("Error updating project: " + error.message)
            return;
        }
        project.name = nameInput.value;
        project.notes = notesInput.value;
        project.category = categoryInput.value;
        const newTitle = document.createElement("h3");
        newTitle.textContent = project.name;
        nameInput.replaceWith(newTitle);
        const newNotes = document.createElement("p");
        newNotes.textContent = project.notes;
        notesInput.replaceWith(newNotes);
        const newCategory = document.createElement("span");
        newCategory.className = "category " + project.category.toLowerCase();
        newCategory.textContent = project.category;
        categoryInput.replaceWith(newCategory);
        editButton.style.display = "inline-block";
        editActions.remove();
    });
    cancelButton.addEventListener("click", function() {
        const oldTitle = document.createElement("h3");
        oldTitle.textContent = project.name;
        nameInput.replaceWith(oldTitle);
        const oldNotes = document.createElement("p");
        oldNotes.textContent = project.notes;
        notesInput.replaceWith(oldNotes);
        const oldCategory = document.createElement("span");
        oldCategory.className = "category " + project.category.toLowerCase();
        oldCategory.textContent = project.category;
        categoryInput.replaceWith(oldCategory);
        editButton.style.display = "inline-block";
        editActions.remove();
    });
    });
    const deleteButton = card.querySelector(".delete-project");
    deleteButton.addEventListener("click", async function() {
        if (confirm("Are you sure you want to delete this project?")) {
            const { error } = await supabase.from("projects").delete().eq("id", project.id)
            if (error){
                alert ("Error deleting project: " + error.message)
                return;
            }
            const projectIndex = projects.indexOf(project);
            projects.splice(projectIndex, 1);
            card.remove();
            updateEmptyMessage();
            updateProjectCounts();
        }
});
    statusSelect.addEventListener("change", async function () {
        const newStatus = statusSelect.value
        console.log("Status changed to: " + newStatus);
        project.status = newStatus;
        saveProjects();
        console.log(project);
        if (newStatus === "backlog") {
            backlogColumn.appendChild(card);
        } else if (newStatus === "in-progress") {
            inProgressColumn.appendChild(card);
        } else if (newStatus === "review") {
            reviewColumn.appendChild(card);
        } else if (newStatus === "completed") {
            completedColumn.appendChild(card);
        }
        updateEmptyMessage();
        updateProjectCounts();
    });
    return card;
}
function renderProjects(){
    document.querySelectorAll(".project-card").forEach(function(card) {
        card.remove();
    });
    projects.forEach(function (project) {

        const card = createProjectCard(project);

        if (project.status === "backlog") {
            backlogColumn.appendChild(card);
        } else if (project.status === "in-progress") {
            inProgressColumn.appendChild(card);
        }
        else if (project.status === "review") {
            reviewColumn.appendChild(card);
        }  
        else if (project.status === "completed") {
            completedColumn.appendChild(card);
        }
    });
    updateProjectCounts();
    updateEmptyMessage();
}
updateProjectCounts();
button.addEventListener("click", async function () {
    const { data: { user }, error  } = await supabase.auth.getUser();
    if(error || !user){
        alert("Please login before creating a project.")
        return;
    }
    if (projectNameInput.value.trim() === "") {
        projectNameInput.value = "";
        return;
    }
    const project= {
        name: projectNameInput.value,
        category: projectCategoryInput.value,
        notes: projectNotesInput.value,
        status: "backlog",
        user_id: user.id
    }
    const { data, error: insertError } = await supabase.from("projects").insert([project]).select();
    if(insertError){
        alert ("Error creating object:" + insertError.message)
        return;
    }
    projects.push(data[0]); 
    const card = createProjectCard(data[0]);
    backlogColumn.appendChild(card);
    updateProjectCounts();
    console.log("project counts updated");
    projectNameInput.value = "";
    projectCategoryInput.value = "design";
    projectNotesInput.value = "";
}); 