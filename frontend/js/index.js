document.addEventListener('DOMContentLoaded', () => {
    const exploreBtn = document.getElementById('exploreBtn');
    const citySearch = document.getElementById('citySearch');
    const cityDropdown = document.getElementById('cityDropdown');
    const dropdownItems = document.querySelectorAll('.dropdown-item');

    // Show dropdown on focus
    citySearch.addEventListener('focus', () => {
        cityDropdown.classList.remove('hidden');
    });

    // Handle city selection
    dropdownItems.forEach(item => {
        item.addEventListener('click', () => {
            const city = item.getAttribute('data-value');
            citySearch.value = city;
            cityDropdown.classList.add('hidden');
            // Trigger search immediately
            exploreBtn.click();
        });
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (!citySearch.contains(e.target) && !cityDropdown.contains(e.target)) {
            cityDropdown.classList.add('hidden');
        }
    });

    exploreBtn.addEventListener('click', (e) => {
        e.preventDefault();

        const query = citySearch.value.trim();

        if (!query) {
            return;
        }

        window.location.href = `./city.html?city=${encodeURIComponent(query)}`;
    });

    // Also trigger on Enter key
    citySearch.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            exploreBtn.click();
        }
    });
});
