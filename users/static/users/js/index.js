const handleSubmit = async (event) => {
    event.preventDefault();
    const username = document.querySelector("#username").value
    const email = document.querySelector("#email").value
    const first_name = document.querySelector("#first_name").value
    const last_name = document.querySelector("#last_name").value
    const password = document.querySelector("#password").value
    const message = document.querySelector("#message")
    const button = document.getElementById("btn")


    const formData = {
        username: username,
        email: email,
        first_name: first_name,
        last_name: last_name,
        password: password,
    }

    button.textContent = "loading...."
    
    try {
        const res = await fetch("/api/register/", {
            method: "POST",
            credentials : "include",
            headers: {
                "Content-Type" : "application/json",
            },
            body: JSON.stringify(formData)
        })


        const data = await res.json()

        if(data.success == true){
            message.style.color = "blue"
            message.textContent = data.message
            button.textContent= "Create Account"
            setTimeout(() => {
                window.location.href = "/sign-in/"
            }, 3000);
        } else{
            message.style.color = "#ff1000"
            message.textContent = data.message
            button.textContent= "Create Account"
        }

        console.log(data)
    } catch (error) {
        console.log(error)
    } finally{
        setTimeout(() => {
            message.textContent = ""
        }, 5000);
    }
}

async function getUser() {
    const userID = localStorage.getItem("user_id")
    const userData = document.querySelector("#userData")
    const token = localStorage.getItem("accessToken")

    if(!token) {
        setTimeout(() => {
            window.location.href = "/sign-in"
        }, 1000);
    }
    try {
        const res = await fetch(`/api/user/${userID}`, {
            method: "GET",
            headers: {
                "Content-Type" : "application/json",
                "authorization": `Bearer ${token}`
            },          
        })

        const data = await res.json()

        userData.innerHTML = `
            <input type="text" value=${data.email} id="email">
            <input type="text" value=${data.firstName} id="fname">
            <input type="text" value=${data.lastName} id="lname">

            <button id="updateBtn" type="submit">Submit</button>
        `
        
    } catch (error) {
        console.log(error)
    }
}


async function updateUser(event) {
    event.preventDefault()
    const userID = localStorage.getItem("user_id")
    const email = document.getElementById("email").value
    const fname = document.getElementById("fname").value
    const lname = document.getElementById("lname").value

    const formData = {
        firstname: fname,
        email: email,
        lastname: lname
    }

    // console.log(localStorage.getItem("accessToken"))
    try {
        const res= await fetch(`/api/update-user/${userID}/`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "authorization": `Bearer ${localStorage.getItem("accessToken")}`
            },
            body : JSON.stringify(formData)
        })

        const data = await res.json()
        console.log(data)
    } catch (error) {
        console.log(error)
    }
}




const LoginUser = async (event) => {
    event.preventDefault()
    const username = document.querySelector("#username").value
    const password = document.querySelector("#password").value
    const button = document.querySelector("#btn")
    const formData = {
        username: username,
        password: password
    }
    const message = document.querySelector("#message")


    button.textContent = "loading..."
    try {
        const res = await fetch("/api/sign-in/", {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(formData)
        })


        const data = await res.json()

        if(data.success === true){
            message.style.color = "blue"
            message.style.textTransform = "capitalize"
            message.textContent = data.message
            localStorage.setItem("accessToken", data.tokens.access_token)
            localStorage.setItem('user_id', data.user.id)
            setTimeout(() => {
                window.location.href = "/profile/"
            }, 5000)
        } else{
           
            message.style.color = "red"
            message.style.textTransform = "capitalize"
            message.textContent = data.message
        }

        console.log(data)
    } catch (error) {
        console.log(error)
    } finally{
         button.textContent = "Login to your account"
        setTimeout(() => {
            message.textContent = ""
        }, 5000);
    }
}

if (window.location.pathname === "/profile/"){
    getUser()
}




async function DeleteUser(btn,userid){
    console.log(userid)
    btn.innerHTML = `
                <div class="spinner-border" role="status">
                <span class="visually-hidden">Loading…</span>
                </div>
            `
    const response = await fetch(`/api/delete/user/${userid}/`, {
        method: "DELETE",
        headers: {
            "Content-Type": "application/json"
        }
    })

    const data = await response.json()

    if (data.success === true){
        document.getElementById("deletebtn").innerHTML = `
            <div class="divbtn">
                <button id="deletebtn" onclick="DeleteUser()" type="button" class="btn">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-trash" viewBox="0 0 16 16">
                        <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0z"/>
                        <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4zM2.5 3h11V2h-11z"/>
                    </svg>
                </button>
            </div>
        `
        setTimeout(() => {
            getAllUsers()
        }, 2000);
    }

    console.log(data)
}


async function getAllUsers() {
    const token = localStorage.getItem("accessToken")
    const allUsers= document.querySelector(".all-users")

    allUsers.innerHTML = "loading users profiles...."
    try {
        const response = await fetch('/api/users/', {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "authorization": `Bearer ${token}`
            }
        })


        if (response.status === 401) {
            window.location.href = "/sign-in/"
        }

        const data = await response.json()

        allUsers.innerHTML = data.users.map((user) => {
            return `
                <div class="card-01 fg-black position-relative">
                    <div class="divbtn">
                        <button id="deletebtn" onclick="DeleteUser(this, ${user.id})" type="button" class="btn">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-trash" viewBox="0 0 16 16">
                                <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0z"/>
                                <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4zM2.5 3h11V2h-11z"/>
                            </svg>
                        </button>

                    </div>
                    <div>
                        <svg xmlns="http://www.w3.org/2000/svg" width="150" height="150" fill="#000" class="bi bi-person-circle mt-8" viewBox="0 0 16 16">
                            <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0"/>
                            <path fill-rule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1"/>
                        </svg>
                        <div class="text-center ">
                            <span class="username">@${user.username}</span>
                            <p>${user.first_name} ${user.last_name}</p>
                        </div>
                    </div>
                </div>
            `
        }).join(" ")
       
        console.log(data)
    } catch (error) {
        console.log(error)
    }
}





if(window.location.pathname === "/all-users/"){
    getAllUsers()
}