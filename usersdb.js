// Initialize users array from localStorage or create it if it doesn't exist
function getUsers() {
  const usersJSON = localStorage.getItem('users');
  return usersJSON ? JSON.parse(usersJSON) : [];
}

// Save users array to localStorage
function saveUsers(users) {
  localStorage.setItem('users', JSON.stringify(users));
}

// Function to handle user sign-up
function signUp(newUser) {
  const users = getUsers();
  users.push(newUser);
  saveUsers(users);
  // Update profiles in localStorage
  initUserProfiles();
}

// Initialize profiles based on current users
function initUserProfiles() {
  const users = getUsers();
  const profiles = {};
  users.forEach(user => {
    profiles[user.username] = user;
  });
  localStorage.setItem('userProfiles', JSON.stringify(profiles));
}

function viewProfileByUsername(username) {
    const user = users.find(u => u.username === username);
    if (user) {
      localStorage.setItem('selectedProfile', JSON.stringify(user));
      window.location.href = 'view-profile.html';
    } else {
      alert("User not found!");
    }
}
