const formInput = document.getElementById("formInput");

// global
let users = JSON.parse(localStorage.getItem("users")) || [];

formInput.addEventListener("submit", function (event) {
  event.preventDefault(); // non refresh

  const userId = document.getElementById("user_id").value;
  const username = document.getElementById("username");
  const gender = document.getElementById("gender");
  const email = document.getElementById("email");
  const password = document.getElementById("password");
  const role = document.getElementById("role");

  if (userId) {
    // Update existing user
    users = users.map((u) => {
      if (u.id == userId) {
        return {
          id: u.id,
          username: username.value,
          gender: gender.value,
          email: email.value,
          password: password.value,
          role: role.value,
        };
      }
      return u;
    });
  } else {
    // Create new user
    let user = {
      id: Date.now(), // 23456789
      username: username.value,
      gender: gender.value,
      email: email.value,
      password: password.value,
      role: role.value,
    };
    users.push(user);
  }

  localStorage.setItem("users", JSON.stringify(users));
  getUser();
  clear();
});

function clear() {
  document.getElementById("user_id").value = "";
  document.getElementById("username").value = "";
  document.getElementById("gender").value = "";
  document.getElementById("email").value = "";
  document.getElementById("password").value = "";
  document.getElementById("role").value = "";
}

function getUser() {
  const tableUser = document.getElementById("tableUser");
  let output = "";

  users.forEach((value, index) => {
    output += `
      <tr>
        <td>${value.id}</td>
        <td>${value.username}</td>
        <td>${value.gender}</td>
        <td>${value.email}</td>
        <td>${value.password}</td>
        <td>${value.role}</td>
        <td>
          <button style="background-color: red;" type="button" onclick="deleteUser(${value.id})">delete</button>
        <button style="background-color: lightseagreen;" type="button" onclick="editUser(${value.id})">edit</button>
        </td>
      </tr>
    `;
  });
  tableUser.innerHTML = output;
}

function deleteUser(id) {
  if (confirm("Are you sure want to delete row this ? ")) {
    // 1. Get the existing stringified data from localStorage
    const storedData = localStorage.getItem("users");

    if (storedData) {
      // 2. Parse the string back into a usable JavaScript array
      const dataArray = JSON.parse(storedData);

      // 3. Filter out the row matching the specific ID
      const updatedArray = dataArray.filter((row) => row.id != id);

      // 4. Update memory state and localStorage
      users = updatedArray;
      localStorage.setItem("users", JSON.stringify(updatedArray));
    }
    getUser();
  }
}

function editUser(id) {
  const userToEdit = users.find((user) => user.id == id);
  if (userToEdit) {
    document.getElementById("user_id").value = userToEdit.id;
    document.getElementById("username").value = userToEdit.username;
    document.getElementById("gender").value = userToEdit.gender;
    document.getElementById("email").value = userToEdit.email;
    document.getElementById("password").value = userToEdit.password;
    document.getElementById("role").value = userToEdit.role;
  }
}

// Initial render
getUser();