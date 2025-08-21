
    
        // Global variables
        let foodItems = [];
        let currentTheme = localStorage.getItem('theme') || 'light';
        let analytics = {
            foodSaved: 0,
            carbonSaved: 0,
            peopleServed: 0,
            waterSaved: 0
        };

        // Initialize the application
        document.addEventListener('DOMContentLoaded', function() {
            initializeTheme();
            loadFoodItems();
            updateAnalytics();
            initializeEventListeners();
            checkExpiredItems();
            setInterval(checkExpiredItems, 60000); // Check every minute
        });

        // Theme Management
        function initializeTheme() {
            document.documentElement.setAttribute('data-theme', currentTheme);
            updateThemeIcon();
        }

        function toggleTheme() {
            currentTheme = currentTheme === 'light' ? 'dark' : 'light';
            document.documentElement.setAttribute('data-theme', currentTheme);
            localStorage.setItem('theme', currentTheme);
            updateThemeIcon();
        }

        function updateThemeIcon() {
            const themeIcon = document.getElementById('themeIcon');
            themeIcon.textContent = currentTheme === 'light' ? '🌙' : '☀️';
        }

        // Event Listeners
        function initializeEventListeners() {
            document.getElementById('themeToggle').addEventListener('click', toggleTheme);
            document.getElementById('foodForm').addEventListener('submit', handleFoodSubmission);
            
            // Smooth scrolling for navigation links
            document.querySelectorAll('a[href^="#"]').forEach(link => {
                link.addEventListener('click', function(e) {
                    e.preventDefault();
                    const target = document.querySelector(this.getAttribute('href'));
                    if (target) {
                        target.scrollIntoView({ behavior: 'smooth' });
                    }
                });
            });
        }

        // Food Form Submission
        function handleFoodSubmission(e) {
            e.preventDefault();
            
            const formData = {
                id: Date.now(),
                type: document.getElementById('foodType').value,
                name: document.getElementById('foodName').value,
                quantity: document.getElementById('quantity').value,
                location: document.getElementById('location').value,
                availableUntil: new Date(document.getElementById('availableUntil').value),
                safeHours: parseInt(document.getElementById('safeHours').value),
                notes: document.getElementById('notes').value,
                listedAt: new Date()
            };

            // Add to food items array
            foodItems.push(formData);
            saveFoodItems();
            renderFoodItems();
            updateAnalytics();
            
            // Reset form
            document.getElementById('foodForm').reset();
            
            // Show success notification
            showNotification('Food item listed successfully!', 'success');
            
            // Send notifications to users
            sendNotificationToUsers(formData);
        }

        // Save food items to localStorage simulation
        function saveFoodItems() {
            // In a real app, this would save to a database
            // For demo purposes, we'll use in-memory storage
        }

        // Load food items
        function loadFoodItems() {
            // In a real app, this would load from a database
            // For demo, we'll start with some sample data
            if (foodItems.length === 0) {
                foodItems = [
                    {
                        id: 1,
                        type: 'meals',
                        name: 'Vegetable Biryani',
                        quantity: '15 portions',
                        location: 'Main Canteen',
                        availableUntil: new Date(Date.now() + 4 * 60 * 60 * 1000),
                        safeHours: 6,
                        notes: 'Freshly prepared, contains nuts',
                        listedAt: new Date()
                    },
                    {
                        id: 2,
                        type: 'snacks',
                        name: 'Sandwiches',
                        quantity: '8 pieces',
                        location: 'Block A Cafeteria',
                        availableUntil: new Date(Date.now() + 2 * 60 * 60 * 1000),
                        safeHours: 4,
                        notes: 'Vegetarian, no onion',
                        listedAt: new Date()
                    }
                ];
            }
            renderFoodItems();
        }

        // Render food items
        function renderFoodItems() {
            const container = document.getElementById('foodItems');
            const currentItems = foodItems.filter(item => item.availableUntil > new Date());
            
            if (currentItems.length === 0) {
                container.innerHTML = '<div class="text-center"><p>No food items currently available. Check back later!</p></div>';
                return;
            }

            container.innerHTML = currentItems.map(item => {
                const timeLeft = getTimeLeft(item.availableUntil);
                const freshnessStatus = getFreshnessStatus(item);
                
                return `
                    <div class="food-item">
                        <div class="food-info">
                            <h4>${item.name}</h4>
                            <div class="food-meta">
                                <span class="food-tag ${freshnessStatus.class}">${freshnessStatus.text}</span>
                                <span class="food-tag tag-fresh">${item.quantity}</span>
                                <span class="food-tag tag-fresh">📍 ${item.location}</span>
                            </div>
                            <p><strong>Available until:</strong> ${timeLeft}</p>
                            <p><strong>Safe for:</strong> ${item.safeHours} hours</p>
                            ${item.notes ? `<p><strong>Notes:</strong> ${item.notes}</p>` : ''}
                        </div>
                        <div class="flex gap-2">
                            <button class="btn btn-primary" onclick="reserveFood(${item.id})">Reserve</button>
                            <button class="btn btn-secondary" onclick="showFoodDetails(${item.id})">Details</button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        // Get freshness status
        function getFreshnessStatus(item) {
            const hoursLeft = (item.availableUntil - new Date()) / (1000 * 60 * 60);
            
            if (hoursLeft > 4) {
                return { class: 'tag-fresh', text: 'Fresh' };
            } else if (hoursLeft > 1) {
                return { class: 'tag-warning', text: 'Pick up soon' };
            } else {
                return { class: 'tag-urgent', text: 'Urgent pickup' };
            }
        }

        // Get time left display
        function getTimeLeft(date) {
            const diff = date - new Date();
            const hours = Math.floor(diff / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            
            if (hours > 0) {
                return `${hours}h ${minutes}m`;
            } else {
                return `${minutes}m`;
            }
        }

        // Reserve food
        function reserveFood(itemId) {
            const item = foodItems.find(f => f.id === itemId);
            if (!item) return;
            
            showModal(`
                <h3>Reserve Food Item</h3>
                <p><strong>${item.name}</strong></p>
                <p><strong>Location:</strong> ${item.location}</p>
                <p><strong>Quantity:</strong> ${item.quantity}</p>
                <div class="form-group">
                    <label for="reserverName">Your Name</label>
                    <input type="text" id="reserverName" placeholder="Enter your name" required>
                </div>
                <div class="form-group">
                    <label for="reserverContact">Contact Number</label>
                    <input type="tel" id="reserverContact" placeholder="Enter your contact number" required>
                </div>
                <button class="btn btn-primary" onclick="confirmReservation(${itemId})">Confirm Reservation</button>
            `);
        }