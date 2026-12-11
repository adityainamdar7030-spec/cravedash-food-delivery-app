
        const restaurants = [
            {
                id: 1,
                name: "The Italian Oven",
                category: "Pizza",
                description: "Wood-fired pizza · Italian",
                price: 12.50,
                rating: 4.9,
                time: "20–30 min",
                image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=700&q=85"
            },
            {
                id: 2,
                name: "Stack & Sizzle",
                category: "Burger",
                description: "Smash burgers · American",
                price: 10.90,
                rating: 4.8,
                time: "25–35 min",
                image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=700&q=85"
            },
            {
                id: 3,
                name: "Noodle House",
                category: "Asian",
                description: "Ramen · Asian fusion",
                price: 14.00,
                rating: 4.7,
                time: "30–40 min",
                image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=700&q=85"
            },
            {
                id: 4,
                name: "Green & Grain",
                category: "Healthy",
                description: "Fresh bowls · Healthy",
                price: 11.75,
                rating: 4.9,
                time: "15–25 min",
                image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=700&q=85"
            },
            {
                id: 5,
                name: "Sushi Circle",
                category: "Asian",
                description: "Sushi · Japanese",
                price: 16.50,
                rating: 4.8,
                time: "25–35 min",
                image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=700&q=85"
            },
            {
                id: 6,
                name: "Sweet Theory",
                category: "Dessert",
                description: "Cakes · Bakery",
                price: 8.50,
                rating: 4.9,
                time: "20–30 min",
                image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=700&q=85"
            }
        ];

        let cart = JSON.parse(localStorage.getItem("cravedash-cart") || "[]");
        let activeCategory = "All";
        let searchTerm = "";

        const restaurantGrid = document.getElementById("restaurantGrid");
        const categoryList = document.getElementById("categoryList");
        const searchForm = document.getElementById("searchForm");
        const searchInput = document.getElementById("searchInput");
        const resultLabel = document.getElementById("resultLabel");
        const cartButton = document.getElementById("cartButton");
        const cartDrawer = document.getElementById("cartDrawer");
        const overlay = document.getElementById("overlay");
        const closeCart = document.getElementById("closeCart");
        const cartItems = document.getElementById("cartItems");
        const cartCount = document.getElementById("cartCount");
        const cartTotal = document.getElementById("cartTotal");
        const checkoutButton = document.getElementById("checkoutButton");
        const toast = document.getElementById("toast");

        function formatMoney(value) {
            return `$${value.toFixed(2)}`;
        }

        function renderRestaurants() {
            const filtered = restaurants.filter((item) => {
                const matchesCategory = activeCategory === "All" || item.category === activeCategory;
                const searchable = `${item.name} ${item.description} ${item.category}`.toLowerCase();
                return matchesCategory && searchable.includes(searchTerm.toLowerCase());
            });

            resultLabel.textContent = filtered.length
                ? `Showing ${filtered.length} delicious ${filtered.length === 1 ? "place" : "places"} near you.`
                : "No matches found. Try another search.";

            restaurantGrid.innerHTML = filtered.length ? filtered.map((item) => `
                <article class="restaurant-card">
                    <div class="card-image">
                        <img src="${item.image}" alt="${item.name} food" loading="lazy">
                        <button class="favorite" type="button" aria-label="Add ${item.name} to favorites" data-favorite="${item.id}">♡</button>
                        <span class="delivery-time">${item.time}</span>
                    </div>
                    <div class="card-body">
                        <div class="card-title-row">
                            <h3>${item.name}</h3>
                            <span class="rating">★ ${item.rating}</span>
                        </div>
                        <p class="card-meta">${item.description}</p>
                        <div class="card-footer">
                            <span class="price">From ${formatMoney(item.price)}</span>
                            <button class="add-button" type="button" data-add="${item.id}">Add to cart</button>
                        </div>
                    </div>
                </article>
            `).join("") : `<div class="empty-state"><h3>No restaurants found</h3><p>Try a different category or search term.</p></div>`;
        }

        function saveCart() {
            localStorage.setItem("cravedash-cart", JSON.stringify(cart));
        }

        function renderCart() {
            const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
            const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
            cartCount.textContent = itemCount;
            cartTotal.textContent = formatMoney(total);
            checkoutButton.disabled = cart.length === 0;

            cartItems.innerHTML = cart.length ? cart.map((item) => `
                <div class="cart-item">
                    <img src="${item.image}" alt="">
                    <div>
                        <h4>${item.name}</h4>
                        <p>${formatMoney(item.price)}</p>
                        <div class="quantity">
                            <button type="button" data-decrease="${item.id}" aria-label="Decrease ${item.name} quantity">−</button>
                            <span>${item.quantity}</span>
                            <button type="button" data-increase="${item.id}" aria-label="Increase ${item.name} quantity">+</button>
                        </div>
                    </div>
                    <button class="remove-button" type="button" data-remove="${item.id}" aria-label="Remove ${item.name}">×</button>
                </div>
            `).join("") : `<div class="empty-cart"><h3>Your cart is empty</h3><p>Add a meal to get started.</p></div>`;
        }

        function showToast(message) {
            toast.textContent = message;
            toast.classList.add("show");
            window.clearTimeout(showToast.timer);
            showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2400);
        }

        function addToCart(id) {
            const item = restaurants.find((restaurant) => restaurant.id === id);
            const existing = cart.find((cartItem) => cartItem.id === id);
            if (existing) {
                existing.quantity += 1;
            } else {
                cart.push({ ...item, quantity: 1 });
            }
            saveCart();
            renderCart();
            showToast(`${item.name} added to cart`);
        }

        function changeQuantity(id, change) {
            const item = cart.find((cartItem) => cartItem.id === id);
            if (!item) return;
            item.quantity += change;
            if (item.quantity <= 0) {
                cart = cart.filter((cartItem) => cartItem.id !== id);
            }
            saveCart();
            renderCart();
        }

        function openCart() {
            cartDrawer.classList.add("open");
            overlay.classList.add("open");
            cartDrawer.setAttribute("aria-hidden", "false");
        }

        function closeCartDrawer() {
            cartDrawer.classList.remove("open");
            overlay.classList.remove("open");
            cartDrawer.setAttribute("aria-hidden", "true");
        }

        categoryList.addEventListener("click", (event) => {
            const button = event.target.closest("[data-category]");
            if (!button) return;
            activeCategory = button.dataset.category;
            categoryList.querySelectorAll(".category").forEach((item) => item.classList.toggle("active", item === button));
            renderRestaurants();
        });

        searchForm.addEventListener("submit", (event) => {
            event.preventDefault();
            searchTerm = searchInput.value.trim();
            renderRestaurants();
            document.getElementById("restaurants").scrollIntoView({ behavior: "smooth" });
        });

        restaurantGrid.addEventListener("click", (event) => {
            const addButton = event.target.closest("[data-add]");
            const favoriteButton = event.target.closest("[data-favorite]");
            if (addButton) addToCart(Number(addButton.dataset.add));
            if (favoriteButton) {
                favoriteButton.classList.toggle("active");
                favoriteButton.textContent = favoriteButton.classList.contains("active") ? "♥" : "♡";
            }
        });

        cartItems.addEventListener("click", (event) => {
            const increase = event.target.closest("[data-increase]");
            const decrease = event.target.closest("[data-decrease]");
            const remove = event.target.closest("[data-remove]");
            if (increase) changeQuantity(Number(increase.dataset.increase), 1);
            if (decrease) changeQuantity(Number(decrease.dataset.decrease), -1);
            if (remove) {
                cart = cart.filter((item) => item.id !== Number(remove.dataset.remove));
                saveCart();
                renderCart();
            }
        });

        cartButton.addEventListener("click", openCart);
        closeCart.addEventListener("click", closeCartDrawer);
        overlay.addEventListener("click", closeCartDrawer);
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") closeCartDrawer();
        });

        document.getElementById("locationButton").addEventListener("click", () => {
            const location = window.prompt("Enter your delivery location:", document.getElementById("locationText").textContent);
            if (location && location.trim()) {
                document.getElementById("locationText").textContent = location.trim();
                showToast("Delivery location updated");
            }
        });

        document.getElementById("promoButton").addEventListener("click", () => {
            showToast("Offer claimed — use code CRAVE20");
        });

        checkoutButton.addEventListener("click", () => {
            cart = [];
            saveCart();
            renderCart();
            closeCartDrawer();
            showToast("Order placed! Your food is on the way.");
        });

        renderRestaurants();
        renderCart();
    