function updateUsernameDisplay() {
	const usernameDisplay = document.getElementById('usernameDisplay');
	if (usernameDisplay) {
			const savedUsername = localStorage.getItem('username') || 'Guest';
			const usernameLabel = typeof translateText === 'function' ? translateText('Username:') : 'Username:';
			usernameDisplay.textContent = `${usernameLabel} ${savedUsername}`;
	}
}

document.addEventListener('DOMContentLoaded', updateUsernameDisplay);
