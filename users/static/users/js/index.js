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



async function getUsers() {
    try {
        // FETCH API
        const token = localStorage.getItem("accessToken")
        console.log(token)

        if (!token) {
            window.location.href = "/sign-in"
            return;
        }

        const response =await fetch("/api/users/", {
            method: "GET", 
            headers: {
                "Content-Type" : "application/json",
                "authorization": `Bearer ${token}`
            }
        })

        const data = await response.json()
        const data_div = document.querySelector("#data")

        data_div.innerHTML = data.users.map((user, i) => {
            return `
                <div key=${i}>
                    <div class="card" style="max-width: 320px;">
                        <div class="card-body">
                            <h1 class="card-title">${user.first_name}</h1>
                            <p class="card-subtitle fg-3">${user.email}</p>
                            <p class="card-text">Some quick example text to build on the card title and make up the bulk of the card’s content.</p>
                            <a href="#">${user.username}</a>
                        </div>
                    </div>
                </div>    
            `
        })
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
            setTimeout(() => {
                window.location.href = "/users/"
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

if (window.location.pathname === "/users/"){
    getUsers()
}