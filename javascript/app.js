localStorage.setItem("userLogin","admin@gmail.com")
let userLogin = localStorage.getItem("userLogin")

let adminName = "John"

let demo = document.getElementById('demo')
console.log(userLogin)
demo.innerHTML = `name : ${adminName} email :$(userLogin)`