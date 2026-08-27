let name = document.getElementById('name')
let gender = document.getElementById('gender')
let email = document.getElementById('email')
let password = document.getElementById('password')
const form = document.getElementById('form-submit')

//Const users = []

let users = JSON.parse(localStorage.getItem('users') || '[]')

form-submit.addEvenListener('submit',function(){

    //Check validate
    if(!usersname === '' || email === ''){
        alert('username and email required')
        return;
    }

    let user = {
        name : usersname.value,
        gender : gender.value,
        email : email.value,
        password : password.value,
    }

    useReducer.push(user)
    localStorage.setItem('users',JSON.stringify(users))
})