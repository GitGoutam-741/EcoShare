 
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
            document.body.className = currentTheme === 'dark' ? 'dark-theme' : '';
            updateThemeIcon();
        }

        function toggleTheme() {
            currentTheme = currentTheme === 'light' ? 'dark' : 'light';
            document.body.className = currentTheme === 'dark' ? 'dark-theme' : '';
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

        // Confirm reservation
        function confirmReservation(itemId) {
            const name = document.getElementById('reserverName').value;
            const contact = document.getElementById('reserverContact').value;
            
            if (!name || !contact) {
                showNotification('Please fill in all fields', 'error');
                return;
            }
            
            // Remove item from available list (simulate reservation)
            foodItems = foodItems.filter(f => f.id !== itemId);
            renderFoodItems();
            closeModal();
            
            // Update analytics
            analytics.peopleServed += 1;
            updateAnalytics();
            
            showNotification('Food item reserved successfully! You will receive pickup details shortly.', 'success');
        }

        // Show food details
        function showFoodDetails(itemId) {
            const item = foodItems.find(f => f.id === itemId);
            if (!item) return;
            
            const timeLeft = getTimeLeft(item.availableUntil);
            const freshnessStatus = getFreshnessStatus(item);
            
            showModal(`
                <h3>${item.name}</h3>
                <div class="mb-4">
                    <p><strong>Type:</strong> ${item.type.charAt(0).toUpperCase() + item.type.slice(1)}</p>
                    <p><strong>Quantity:</strong> ${item.quantity}</p>
                    <p><strong>Location:</strong> ${item.location}</p>
                    <p><strong>Available until:</strong> ${timeLeft}</p>
                    <p><strong>Safe to eat for:</strong> ${item.safeHours} hours</p>
                    <p><strong>Status:</strong> <span class="food-tag ${freshnessStatus.class}">${freshnessStatus.text}</span></p>
                    <p><strong>Listed on:</strong> ${item.listedAt.toLocaleDateString()} at ${item.listedAt.toLocaleTimeString()}</p>
                    ${item.notes ? `<p><strong>Notes:</strong> ${item.notes}</p>` : ''}
                </div>
                <button class="btn btn-primary" onclick="closeModal(); reserveFood(${itemId})">Reserve This Item</button>
            `);
        }

        // Check expired items
        function checkExpiredItems() {
            const originalLength = foodItems.length;
            foodItems = foodItems.filter(item => item.availableUntil > new Date());
            
            if (foodItems.length !== originalLength) {
                renderFoodItems();
                showNotification('Some expired items have been automatically removed', 'warning');
            }
        }

        // Update analytics
        function updateAnalytics() {
            // Simulate calculations based on food items
            analytics.foodSaved += Math.floor(Math.random() * 5) + 1;
            analytics.carbonSaved = Math.floor(analytics.foodSaved * 2.3); // Rough calculation
            analytics.waterSaved = Math.floor(analytics.foodSaved * 15.5); // Rough calculation
            
            document.getElementById('foodSaved').textContent = analytics.foodSaved;
            document.getElementById('carbonSaved').textContent = analytics.carbonSaved;
            document.getElementById('peopleServed').textContent = analytics.peopleServed;
            document.getElementById('waterSaved').textContent = analytics.waterSaved;
        }

        // Send notifications to users
        function sendNotificationToUsers(foodItem) {
            // Simulate sending notifications
            console.log(`Notification sent: New food item available - ${foodItem.name}`);
        }

        // Modal functions
        function showModal(content) {
            document.getElementById('modalContent').innerHTML = content;
            document.getElementById('modal').style.display = 'block';
        }

        function closeModal() {
            document.getElementById('modal').style.display = 'none';
        }

        // Notification function
        function showNotification(message, type = 'success') {
            const notification = document.getElementById('notification');
            const messageElement = document.getElementById('notificationMessage');
            
            messageElement.textContent = message;
            notification.className = `notification ${type}`;
            notification.classList.add('show');
            
            setTimeout(() => {
                notification.classList.remove('show');
            }, 4000);
        }

        // Add event reminder
        function addEventReminder() {
            showModal(`
                <h3>Add Event Reminder</h3>
                <div class="form-group">
                    <label for="eventName">Event Name</label>
                    <input type="text" id="eventName" placeholder="e.g., Tech Symposium 2024" required>
                </div>
                <div class="form-group">
                    <label for="eventDate">Event Date</label>
                    <input type="date" id="eventDate" required>
                </div>
                <div class="form-group">
                    <label for="eventLocation">Event Location</label>
                    <input type="text" id="eventLocation" placeholder="e.g., Main Auditorium" required>
                </div>
                <div class="form-group">
                    <label for="expectedAttendees">Expected Attendees</label>
                    <input type="number" id="expectedAttendees" placeholder="e.g., 200" required>
                </div>
                <button class="btn btn-primary" onclick="confirmEventReminder()">Add Reminder</button>
            `);
        }

        // Confirm event reminder
        function confirmEventReminder() {
            const name = document.getElementById('eventName').value;
            const date = document.getElementById('eventDate').value;
            const location = document.getElementById('eventLocation').value;
            const attendees = document.getElementById('expectedAttendees').value;
            
            if (!name || !date || !location || !attendees) {
                showNotification('Please fill in all fields', 'error');
                return;
            }
            
            // Add to events list
            const eventsList = document.getElementById('eventsList');
            eventsList.innerHTML = `
                <div class="food-item">
                    <div class="food-info">
                        <h4>${name}</h4>
                        <p><strong>Date:</strong> ${new Date(date).toLocaleDateString()}</p>
                        <p><strong>Location:</strong> ${location}</p>
                        <p><strong>Expected Attendees:</strong> ${attendees}</p>
                        <p><strong>Status:</strong> <span class="food-tag tag-warning">Reminder Set</span></p>
                    </div>
                </div>
            `;
            
            closeModal();
            showNotification('Event reminder added successfully!', 'success');
        }

        // Close modal when clicking outside
        window.onclick = function(event) {
            const modal = document.getElementById('modal');
            if (event.target === modal) {
                closeModal();
            }
        }
    