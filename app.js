// ==================================================
// RAE COOPERATIVE SOCIETY
// COMPLETE JAVASCRIPT BACKEND
// ==================================================


// ==================================================
// 1. SUPABASE CONFIGURATION
// ==================================================

const SUPABASE_URL =
"https://sxibzfbvujfcexgprrhp.supabase.co";

const SUPABASE_KEY =
"sb_publishable_3KeAP7M08Isb3GY8IWo7Lg_s54tECSx";

const client = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

window.supabaseClient = client;


// ==================================================
// 2. GENERAL MESSAGE FUNCTION
// ==================================================

function showMessage(elementId, message, success = false) {

    const element = document.getElementById(elementId);

    if (!element) return;

    element.textContent = message;

    element.style.color = success ? "green" : "red";
}


// ==================================================
// 3. MOBILE NAVIGATION
// ==================================================

const menuToggle = document.getElementById("menuToggle");

const navMenu = document.getElementById("navMenu");

if (menuToggle && navMenu) {

    menuToggle.addEventListener("click", () => {

        navMenu.classList.toggle("active");

    });

}


// ==================================================
// 4. FOOTER YEAR
// ==================================================

const yearElement = document.getElementById("year");

if (yearElement) {

    yearElement.textContent = new Date().getFullYear();

}


// ==================================================
// 5. FAQ ACCORDION
// ==================================================

document.querySelectorAll(".faq-question").forEach(button => {

    button.addEventListener("click", () => {

        const answer = button.nextElementSibling;

        if (answer) {

            answer.classList.toggle("active");

        }

    });

});


// ==================================================
// 6. PASSWORD VISIBILITY
// ==================================================

const togglePassword = document.getElementById("togglePassword");

if (togglePassword) {

    togglePassword.addEventListener("click", () => {

        const password = document.getElementById("loginPassword");

        if (password) {

            password.type =
                password.type === "password"
                ? "text"
                : "password";

        }

    });

}


// ==================================================
// 7. MEMBER REGISTRATION
// ==================================================

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async event => {

        event.preventDefault();

        const button = document.getElementById("registerButton");

        const getValue = name =>
            registerForm.querySelector(`[name="${name}"]`)
            ?.value.trim() || "";

        const fullName = getValue("fullName");

        const phone = getValue("phone");

        const email = getValue("email");

        const address = getValue("address");

        const state = getValue("state");

        const lga = getValue("lga");

        const occupation = getValue("occupation");

        const interest = getValue("interest");

        const referral = getValue("referral");

        const password =
            document.getElementById("registerPassword")?.value;

        const confirmPassword =
            document.getElementById("confirmPassword")?.value;

        const terms =
            document.getElementById("termsAgreement");

        if (!fullName || !phone || !email || !password) {

            showMessage(
                "registerMessage",
                "Please complete all required fields."
            );

            return;

        }

        if (password.length < 8) {

            showMessage(
                "registerMessage",
                "Password must contain at least 8 characters."
            );

            return;

        }

        if (password !== confirmPassword) {

            showMessage(
                "registerMessage",
                "Your passwords do not match."
            );

            return;

        }

        if (terms && !terms.checked) {

            showMessage(
                "registerMessage",
                "Please accept the terms and conditions."
            );

            return;

        }

        if (button) {

            button.disabled = true;

            button.textContent = "Creating account...";

        }

        try {

            const { data, error } = await client.auth.signUp({

                email: email,

                password: password,

                options: {

                    data: {

                        full_name: fullName,

                        phone: phone,

                        address: address,

                        state: state,

                        lga: lga,

                        occupation: occupation,

                        interest: interest,

                        referral: referral

                    },

                    emailRedirectTo:
                        window.location.origin + "/login.html"

                }

            });

            if (error) throw error;

            showMessage(
                "registerMessage",
                "Registration successful. Please check your email for confirmation. Your membership is subject to approval.",
                true
            );

            registerForm.reset();

        } catch (error) {

            showMessage(
                "registerMessage",
                error.message
            );

        } finally {

            if (button) {

                button.disabled = false;

                button.textContent = "Create Account";

            }

        }

    });

}


// ==================================================
// 8. MEMBER LOGIN
// ==================================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async event => {

        event.preventDefault();

        const email =
            document.getElementById("loginEmail")?.value.trim();

        const password =
            document.getElementById("loginPassword")?.value;

        try {

            showMessage(
                "loginMessage",
                "Signing in...",
                true
            );

            const { data, error } =
                await client.auth.signInWithPassword({

                    email: email,

                    password: password

                });

            if (error) throw error;

            showMessage(
                "loginMessage",
                "Login successful!",
                true
            );

            window.location.href = "dashboard.html";

        } catch (error) {

            showMessage(
                "loginMessage",
                error.message
            );

        }

    });

}


// ==================================================
// 9. MEMBER LOGOUT
// ==================================================

async function logoutMember() {

    const { error } = await client.auth.signOut();

    if (error) {

        alert(error.message);

        return;

    }

    window.location.href = "login.html";

}


// ==================================================
// 10. GET CURRENT USER
// ==================================================

async function getCurrentUser() {

    const { data, error } = await client.auth.getUser();

    if (error || !data.user) {

        return null;

    }

    return data.user;

}


// ==================================================
// 11. PROTECT MEMBER PAGES
// ==================================================

async function protectMemberPage() {

    const user = await getCurrentUser();

    if (!user) {

        window.location.href = "login.html";

        return null;

    }

    return user;

}


// ==================================================
// 12. GET MEMBER PROFILE
// ==================================================

async function getMemberProfile() {

    const user = await getCurrentUser();

    if (!user) return null;

    const { data, error } = await client
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

    if (error) {

        console.error(error.message);

        return null;

    }

    return data;

}


// ==================================================
// 13. FORGOT PASSWORD
// ==================================================

const forgotPasswordForm =
    document.getElementById("forgotPasswordForm");

if (forgotPasswordForm) {

    forgotPasswordForm.addEventListener("submit", async event => {

        event.preventDefault();

        const email =
            document.getElementById("recoveryEmail")
            ?.value.trim();

        try {

            const { error } =
                await client.auth.resetPasswordForEmail(

                    email,

                    {

                        redirectTo:
                            window.location.origin +
                            "/reset-password.html"

                    }

                );

            if (error) throw error;

            showMessage(
                "forgotMessage",
                "If an account exists, a password recovery link will be sent.",
                true
            );

        } catch (error) {

            showMessage(
                "forgotMessage",
                error.message
            );

        }

    });

}


// ==================================================
// 14. UPDATE MEMBER PASSWORD
// ==================================================

async function updateMemberPassword(newPassword) {

    if (!newPassword || newPassword.length < 8) {

        alert("Password must contain at least 8 characters.");

        return;

    }

    const { error } = await client.auth.updateUser({

        password: newPassword

    });

    if (error) {

        alert(error.message);

        return;

    }

    alert("Your password has been updated.");

    window.location.href = "login.html";

}


// ==================================================
// 15. RESET PASSWORD FORM
// ==================================================

const resetPasswordForm =
    document.getElementById("resetPasswordForm");

if (resetPasswordForm) {

    resetPasswordForm.addEventListener("submit", async event => {

        event.preventDefault();

        const password =
            document.getElementById("newPassword")?.value;

        const confirm =
            document.getElementById("confirmNewPassword")?.value;

        if (!password || password.length < 8) {

            showMessage(
                "resetMessage",
                "Password must contain at least 8 characters."
            );

            return;

        }

        if (password !== confirm) {

            showMessage(
                "resetMessage",
                "Passwords do not match."
            );

            return;

        }

        try {

            await updateMemberPassword(password);

        } catch (error) {

            showMessage(
                "resetMessage",
                error.message
            );

        }

    });

}


// ==================================================
// 16. MEMBERSHIP ENQUIRY
// ==================================================

const membershipForm =
    document.getElementById("membershipForm");

if (membershipForm) {

    membershipForm.addEventListener("submit", async event => {

        event.preventDefault();

        const getValue = name =>
            membershipForm.querySelector(`[name="${name}"]`)
            ?.value.trim() || "";

        const enquiry = {

            full_name: getValue("fullName"),

            phone: getValue("phone"),

            email: getValue("email"),

            occupation: getValue("occupation"),

            address: getValue("address"),

            state: getValue("state"),

            interest: getValue("interest"),

            message: getValue("additionalInformation")

        };

        try {

            const { error } = await client
                .from("membership_enquiries")
                .insert([enquiry]);

            if (error) throw error;

            showMessage(
                "membershipMessage",
                "Your membership enquiry has been submitted successfully.",
                true
            );

            membershipForm.reset();

        } catch (error) {

            showMessage(
                "membershipMessage",
                error.message
            );

        }

    });

}


// ==================================================
// 17. CONTACT FORM
// ==================================================

const contactForm =
    document.getElementById("contactForm");

if (contactForm) {

    contactForm.addEventListener("submit", async event => {

        event.preventDefault();

        const getValue = name =>
            contactForm.querySelector(`[name="${name}"]`)
            ?.value.trim() || "";

        const messageData = {

            name: getValue("name"),

            email: getValue("email"),

            phone: getValue("phone"),

            subject: getValue("subject"),

            message: getValue("message")

        };

        try {

            const { error } = await client
                .from("contact_messages")
                .insert([messageData]);

            if (error) throw error;

            showMessage(
                "contactMessageStatus",
                "Your message has been sent successfully.",
                true
            );

            contactForm.reset();

        } catch (error) {

            showMessage(
                "contactMessageStatus",
                error.message
            );

        }

    });

}


// ==================================================
// 18. CHECK ADMIN STATUS
// ==================================================

async function isAdmin() {

    const profile = await getMemberProfile();

    return profile?.role === "admin";

}


// ==================================================
// 19. ADMIN APPROVE MEMBER
// ==================================================

async function approveMember(applicationId, userId) {

    if (!(await isAdmin())) {

        alert("Access denied.");

        return;

    }

    const { error: applicationError } = await client
        .from("membership_applications")
        .update({

            status: "approved"

        })
        .eq("id", applicationId);

    if (applicationError) {

        alert(applicationError.message);

        return;

    }

    const { error: profileError } = await client
        .from("profiles")
        .update({

            status: "approved"

        })
        .eq("id", userId);

    if (profileError) {

        alert(profileError.message);

        return;

    }

    alert("Member approved successfully.");

}


// ==================================================
// 20. ADMIN REJECT APPLICATION
// ==================================================

async function rejectApplication(applicationId) {

    if (!(await isAdmin())) {

        alert("Access denied.");

        return;

    }

    const { error } = await client
        .from("membership_applications")
        .update({

            status: "rejected"

        })
        .eq("id", applicationId);

    if (error) {

        alert(error.message);

        return;

    }

    alert("Application rejected.");

}


// ==================================================
// 21. ADMIN GET APPLICATIONS
// ==================================================

async function getAllApplications() {

    if (!(await isAdmin())) {

        alert("Access denied.");

        return [];

    }

    const { data, error } = await client
        .from("membership_applications")
        .select("*")
        .order("created_at", {

            ascending: false

        });

    if (error) {

        console.error(error.message);

        return [];

    }

    return data;

}


// ==================================================
// 22. ADMIN GET ALL MEMBERS
// ==================================================

async function getAllMembers() {

    if (!(await isAdmin())) {

        alert("Access denied.");

        return [];

    }

    const { data, error } = await client
        .from("profiles")
        .select("*")
        .order("created_at", {

            ascending: false

        });

    if (error) {

        console.error(error.message);

        return [];

    }

    return data;

}


// ==================================================
// 23. GET CONTACT MESSAGES
// ==================================================

async function getContactMessages() {

    if (!(await isAdmin())) {

        alert("Access denied.");

        return [];

    }

    const { data, error } = await client
        .from("contact_messages")
        .select("*")
        .order("created_at", {

            ascending: false

        });

    if (error) {

        console.error(error.message);

        return [];

    }

    return data;

}


// ==================================================
// 24. GET MEMBERSHIP ENQUIRIES
// ==================================================

async function getMembershipEnquiries() {

    if (!(await isAdmin())) {

        alert("Access denied.");

        return [];

    }

    const { data, error } = await client
        .from("membership_enquiries")
        .select("*")
        .order("created_at", {

            ascending: false

        });

    if (error) {

        console.error(error.message);

        return [];

    }

    return data;

}


// ==================================================
// 25. DELETE CONTACT MESSAGE
// ==================================================

async function deleteContactMessage(messageId) {

    if (!(await isAdmin())) {

        alert("Access denied.");

        return;

    }

    const confirmed = confirm(
        "Are you sure you want to delete this message?"
    );

    if (!confirmed) return;

    const { error } = await client
        .from("contact_messages")
        .delete()
        .eq("id", messageId);

    if (error) {

        alert(error.message);

        return;

    }

    alert("Message deleted successfully.");

}


// ==================================================
// 26. UPDATE MEMBER PROFILE
// ==================================================

async function updateMemberProfile(updates) {

    const user = await getCurrentUser();

    if (!user) {

        alert("Please log in first.");

        return;

    }

    const { error } = await client
        .from("profiles")
        .update(updates)
        .eq("id", user.id);

    if (error) {

        alert(error.message);

        return;

    }

    alert("Profile updated successfully.");

}


// ==================================================
// 27. AUTHENTICATION STATE
// ==================================================

client.auth.onAuthStateChange((event, session) => {

    console.log(
        "RAE authentication event:",
        event
    );

    window.dispatchEvent(
        new CustomEvent("authStateChanged", {

            detail: {

                event,

                session

            }

        })
    );

});


// ==================================================
// 28. EXPORT FUNCTIONS
// ==================================================

window.RAE = {

    client,

    getCurrentUser,

    getMemberProfile,

    protectMemberPage,

    logoutMember,

    updateMemberPassword,

    updateMemberProfile,

    isAdmin,

    approveMember,

    rejectApplication,

    getAllApplications,

    getAllMembers,

    getContactMessages,

    getMembershipEnquiries,

    deleteContactMessage

};


// ==================================================
// END OF RAE JAVASCRIPT
// ==================================================

console.log("RAE Cooperative JavaScript loaded successfully.");