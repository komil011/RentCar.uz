document.addEventListener('DOMContentLoaded', () => {
    // Mobil Menyuni Boshqarish
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            hamburger.querySelector('i').classList.toggle('fa-bars');
            hamburger.querySelector('i').classList.toggle('fa-xmark');
        });
    }

    // Tizim holatini yangilash (Navbarda Login/Register yoki Profile ko'rsatish)
    updateNavbarAuth();

    function updateNavbarAuth() {
        const currentUser = Storage.getCurrentUser();
        const navAuth = document.getElementById('navAuth');
        const navMyBookings = document.getElementById('navMyBookings');

        if (!navAuth) return;

        if (currentUser) {
            if (navMyBookings) navMyBookings.style.display = 'inline-block';
            navAuth.innerHTML = `
                <span style="font-weight: 500; color: var(--text-color); margin-right: 1rem;">
                    <i class="fa-regular fa-user"></i> ${currentUser.name}
                </span>
                <button id="logoutBtn" class="btn btn-outline" style="padding: 0.4rem 1rem;">Chiqish</button>
            `;

            document.getElementById('logoutBtn').addEventListener('click', () => {
                Storage.logout();
                window.location.href = 'index.html';
            });
        } else {
            if (navMyBookings) navMyBookings.style.display = 'none';
            navAuth.innerHTML = `
                <a href="login.html" class="btn btn-outline" style="padding: 0.4rem 1rem; margin-right: 0.5rem;">Kirish</a>
                <a href="register.html" class="btn btn-primary" style="padding: 0.4rem 1rem; color: #fff;">Ro'yxatdan o'tish</a>
            `;
        }
    }

    // Scroll to Top tugmasi
    const scrollTopBtn = document.getElementById('scrollToTop');
    if (scrollTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                scrollTopBtn.style.display = 'flex';
            } else {
                scrollTopBtn.style.display = 'none';
            }
        });

        scrollTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // Dark Mode (Mavzu o'zgartirgich)
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        // Avvalgi holatni tekshirish
        const currentTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', currentTheme);
        updateThemeIcon(currentTheme);

        themeToggle.addEventListener('click', () => {
            let theme = document.documentElement.getAttribute('data-theme');
            let newTheme = theme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            updateThemeIcon(newTheme);
        });
    }

    function updateThemeIcon(theme) {
        const icon = themeToggle.querySelector('i');
        if (theme === 'dark') {
            icon.className = 'fa-solid fa-sun';
        } else {
            icon.className = 'fa-solid fa-moon';
        }
    }

    // ==========================================
    // 1. BOSH SAHIFA (HOME PAGE) LOGIKASI
    // ==========================================
    if (document.getElementById('popularCarsGrid')) {
        const popularCars = Storage.getCars().filter(car => car.popular);
        const popularGrid = document.getElementById('popularCarsGrid');
        
        popularCars.forEach(car => {
            popularGrid.appendChild(createCarCard(car));
        });

        // Bosh sahifadagi qidiruv formasi
        document.getElementById('heroSearchForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const location = document.getElementById('searchLocation').value;
            const pickup = document.getElementById('searchPickupDate').value;
            const returnDate = document.getElementById('searchReturnDate').value;

            // Ma'lumotlarni vaqtincha saqlash
            localStorage.setItem('searchParams', JSON.stringify({ location, pickup, returnDate }));
            window.location.href = 'cars.html';
        });
    }

    // ==========================================
    // 2. AVTOMOBILLAR SAHIFASI (CARS CATALOG)
    // ==========================================
    if (document.getElementById('catalogCarsGrid')) {
        const catalogGrid = document.getElementById('catalogCarsGrid');
        const searchInput = document.getElementById('filterSearch');
        const brandSelect = document.getElementById('filterBrand');
        const fuelSelect = document.getElementById('filterFuel');
        const transSelect = document.getElementById('filterTransmission');
        const sortSelect = document.getElementById('filterSort');
        const resetBtn = document.getElementById('resetFilters');

        function renderCatalog() {
            let cars = Storage.getCars();

            // Qidiruv
            if (searchInput.value) {
                const term = searchInput.value.toLowerCase();
                cars = cars.filter(car => car.name.toLowerCase().includes(term) || car.brand.toLowerCase().includes(term));
            }

            // Marka
            if (brandSelect.value) {
                cars = cars.filter(car => car.brand === brandSelect.value);
            }

            // Yoqilg'i
            if (fuelSelect.value) {
                cars = cars.filter(car => car.fuel === fuelSelect.value);
            }

            // Uzatma
            if (transSelect.value) {
                cars = cars.filter(car => car.transmission === transSelect.value);
            }

            // Saralash
            if (sortSelect.value === 'asc') {
                cars.sort((a, b) => a.price - b.price);
            } else if (sortSelect.value === 'desc') {
                cars.sort((a, b) => b.price - a.price);
            }

            catalogGrid.innerHTML = '';
            if (cars.length === 0) {
                catalogGrid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-muted);">Mos keladigan avtomobil topilmadi.</div>`;
                return;
            }

            cars.forEach(car => {
                catalogGrid.appendChild(createCarCard(car));
            });
        }

        // Event listenerlar qo'shish
        [searchInput, brandSelect, fuelSelect, transSelect, sortSelect].forEach(element => {
            element.addEventListener('change', renderCatalog);
            element.addEventListener('input', renderCatalog);
        });

        resetBtn.addEventListener('click', () => {
            searchInput.value = '';
            brandSelect.value = '';
            fuelSelect.value = '';
            transSelect.value = '';
            sortSelect.value = 'default';
            renderCatalog();
        });

        // Agar bosh sahifadan qidiruv amalga oshirilgan bo'lsa
        const searchParams = JSON.parse(localStorage.getItem('searchParams'));
        if (searchParams) {
            localStorage.removeItem('searchParams'); // ishlatib bo'lgach tozalaymiz
        }

        renderCatalog();
    }

    // ==========================================
    // 3. DETAL SAHIFASI (DETAILS PAGE)
    // ==========================================
    if (document.getElementById('detailsContainer')) {
        const carId = localStorage.getItem('selectedCarId') || 'car-1';
        const car = Storage.getCarById(carId);
        const container = document.getElementById('detailsContainer');

        if (car) {
            container.innerHTML = `
                <div class="details-grid">
                    <div class="gallery-container">
                        <div class="main-img">
                            <img src="${car.image}" alt="${car.name}" id="mainCarImage">
                        </div>
                        <div class="thumb-grid" id="thumbGrid">
                            <!-- Rasmlar galereyasi JS orqali to'ldiriladi -->
                        </div>
                    </div>
                    <div class="details-content">
                        <h1>${car.name}</h1>
                        <div class="details-price">$${car.price} <span>/ kun</span></div>
                        <p style="color: var(--text-muted); margin-bottom: 2rem;">${car.description}</p>
                        
                        <h3>Texnik Xususiyatlari</h3>
                        <div class="specs-grid">
                            <div class="spec-item">
                                <i class="fa-solid fa-calendar"></i>
                                <div>
                                    <small>Yil</small>
                                    <p>${car.year}</p>
                                </div>
                            </div>
                            <div class="spec-item">
                                <i class="fa-solid fa-gas-pump"></i>
                                <div>
                                    <small>Yoqilg'i</small>
                                    <p>${car.fuel}</p>
                                </div>
                            </div>
                            <div class="spec-item">
                                <i class="fa-solid fa-gears"></i>
                                <div>
                                    <small>Uzatma qutisi</small>
                                    <p>${car.transmission}</p>
                                </div>
                            </div>
                            <div class="spec-item">
                                <i class="fa-solid fa-couch"></i>
                                <div>
                                    <small>O'rindiqlar</small>
                                    <p>${car.seats} ta</p>
                                </div>
                            </div>
                        </div>

                        <button id="bookNowBtn" class="btn btn-primary btn-block" style="padding: 1rem 2rem;">Bron qilish</button>
                    </div>
                </div>
            `;

            // Galereya logikasi
            const mainImg = document.getElementById('mainCarImage');
            const thumbGrid = document.getElementById('thumbGrid');
            car.images.forEach((imgUrl, idx) => {
                const thumb = document.createElement('div');
                thumb.className = `thumb-img ${idx === 0 ? 'active' : ''}`;
                thumb.innerHTML = `<img src="${imgUrl}" alt="">`;
                thumb.addEventListener('click', () => {
                    mainImg.src = imgUrl;
                    document.querySelectorAll('.thumb-img').forEach(t => t.classList.remove('active'));
                    thumb.classList.add('active');
                });
                thumbGrid.appendChild(thumb);
            });

            // Bron qilish tugmasi
            document.getElementById('bookNowBtn').addEventListener('click', () => {
                const currentUser = Storage.getCurrentUser();
                if (!currentUser) {
                    alert("Iltimos, avval tizimga kiring!");
                    window.location.href = 'login.html';
                } else {
                    window.location.href = 'booking.html';
                }
            });
        }
    }

    // ==========================================
    // 4. BRON QILISH SAHIFASI (BOOKING PAGE)
    // ==========================================
    if (document.getElementById('bookingForm')) {
        const carId = localStorage.getItem('selectedCarId') || 'car-1';
        const car = Storage.getCarById(carId);
        const currentUser = Storage.getCurrentUser();

        if (!currentUser) {
            window.location.href = 'login.html';
            return;
        }

        // Sarlavhani to'ldirish
        const summaryCard = document.getElementById('bookingSummaryCard');
        if (car && summaryCard) {
            updateSummaryCard(car, 1); // Boshlang'ich 1 kun uchun hisoblash
        }

        // Foydalanuvchi ma'lumotlarini formaga to'ldirish
        document.getElementById('bookingName').value = currentUser.name;
        document.getElementById('bookingPhone').value = currentUser.phone;
        document.getElementById('bookingEmail').value = currentUser.email;

        // Sanalar o'zgarganda narxni qayta hisoblash
        const pickupInput = document.getElementById('bookingPickupDate');
        const returnInput = document.getElementById('bookingReturnDate');

        // Ertangi kunni boshlang'ich sana qilib belgilash
        const today = new Date().toISOString().split('T')[0];
        pickupInput.min = today;
        returnInput.min = today;

        [pickupInput, returnInput].forEach(input => {
            input.addEventListener('change', () => {
                if (pickupInput.value && returnInput.value) {
                    const pickupDate = new Date(pickupInput.value);
                    const returnDate = new Date(returnInput.value);
                    const diffTime = Math.abs(returnDate - pickupDate);
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;

                    updateSummaryCard(car, diffDays);
                }
            });
        });

        // Formani tasdiqlash
        document.getElementById('bookingForm').addEventListener('submit', (e) => {
            e.preventDefault();

            const pickupDate = pickupInput.value;
            const returnDate = returnInput.value;

            if (new Date(pickupDate) >= new Date(returnDate)) {
                alert("Qaytarish sanasi olish sanasidan keyin bo'lishi kerak!");
                return;
            }

            const pickupDateObj = new Date(pickupDate);
            const returnDateObj = new Date(returnDate);
            const diffTime = Math.abs(returnDateObj - pickupDateObj);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
            const totalPrice = car.price * diffDays;

            const booking = {
                id: 'booking-' + Date.now(),
                carId: car.id,
                carName: car.name,
                carImage: car.image,
                pickupDate,
                returnDate,
                totalPrice,
                status: 'Confirmed',
                userEmail: currentUser.email
            };

            Storage.addBooking(booking);
            alert("Bron muvaffaqiyatli amalga oshirildi!");
            window.location.href = 'my-bookings.html';
        });

        function updateSummaryCard(car, days) {
            const totalPrice = car.price * days;
            summaryCard.innerHTML = `
                <h3>Ijara Tafsiloti</h3>
                <div class="summary-car">
                    <img src="${car.image}" alt="${car.name}">
                    <div>
                        <h4>${car.name}</h4>
                        <p style="font-size: 0.85rem; color: var(--text-muted);">${car.brand}</p>
                    </div>
                </div>
                <div class="summary-row">
                    <span>Kunlik ijara:</span>
                    <strong>$${car.price}</strong>
                </div>
                <div class="summary-row">
                    <span>Kunlar soni:</span>
                    <strong>${days} kun</strong>
                </div>
                <div class="summary-total">
                    <span>Jami:</span>
                    <span>$${totalPrice}</span>
                </div>
            `;
        }
    }

    // ==========================================
    // 5. MENING BRONLARIM SAHIFASI
    // ==========================================
    if (document.getElementById('myBookingsList')) {
        const list = document.getElementById('myBookingsList');
        const currentUser = Storage.getCurrentUser();

        if (!currentUser) {
            window.location.href = 'login.html';
            return;
        }

        function renderMyBookings() {
            const bookings = Storage.getBookings().filter(b => b.userEmail === currentUser.email);
            list.innerHTML = '';

            if (bookings.length === 0) {
                list.innerHTML = `<div class="text-center" style="padding: 3rem; color: var(--text-muted);">Sizda hozircha faol bronlar mavjud emas.</div>`;
                return;
            }

            bookings.forEach(booking => {
                const item = document.createElement('div');
                item.className = 'booking-item';
                item.innerHTML = `
                    <img src="${booking.carImage}" alt="${booking.carName}">
                    <div>
                        <h3>${booking.carName}</h3>
                        <p style="font-size: 0.85rem; color: var(--text-muted);">Muddati: ${booking.pickupDate} dan / ${booking.returnDate} gacha</p>
                        <p style="font-weight: 600; margin-top: 0.5rem; color: var(--primary-color);">Jami to'lov: $${booking.totalPrice}</p>
                    </div>
                    <div style="text-align: right; display: flex; flex-direction: column; gap: 0.5rem; align-items: flex-end;">
                        <span class="status-badge ${booking.status === 'Confirmed' ? 'status-confirmed' : 'status-cancelled'}">
                            ${booking.status === 'Confirmed' ? 'Faol' : 'Bekor qilingan'}
                        </span>
                        ${booking.status === 'Confirmed' ? `<button class="btn btn-danger btn-cancel" data-id="${booking.id}" style="padding: 0.25rem 0.75rem; font-size: 0.8rem;">Bekor qilish</button>` : ''}
                    </div>
                `;
                list.appendChild(item);
            });

            // Bekor qilish tugmalari faolligi
            document.querySelectorAll('.btn-cancel').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = e.target.getAttribute('data-id');
                    if (confirm("Ushbu bronni bekor qilishni xohlaysizmi?")) {
                        Storage.cancelBooking(id);
                        renderMyBookings();
                    }
                });
            });
        }

        renderMyBookings();
    }

    // ==========================================
    // 6. KIRISH VA RO'YXATDAN O'TISH (AUTH)
    // ==========================================
    if (document.getElementById('loginForm')) {
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;

            const users = Storage.getUsers();
            const user = users.find(u => u.email === email && u.password === password);

            if (user) {
                Storage.setCurrentUser(user);
                alert("Tizimga muvaffaqiyatli kirdingiz!");
                window.location.href = 'index.html';
            } else {
                alert("Elektron pochta yoki parol noto'g'ri!");
            }
        });
    }

    if (document.getElementById('registerForm')) {
        document.getElementById('registerForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('regName').value;
            const email = document.getElementById('regEmail').value;
            const phone = document.getElementById('regPhone').value;
            const password = document.getElementById('regPassword').value;
            const confirmPass = document.getElementById('regConfirmPassword').value;

            if (password.length < 6) {
                alert("Parol uzunligi kamida 6 ta belgidan iborat bo'lishi kerak!");
                return;
            }

            if (password !== confirmPass) {
                alert("Parollar bir-biriga mos kelmadi!");
                return;
            }

            const users = Storage.getUsers();
            if (users.find(u => u.email === email)) {
                alert("Ushbu elektron pochta allaqachon ro'yxatdan o'tgan!");
                return;
            }

            const newUser = { name, email, phone, password };
            Storage.registerUser(newUser);
            Storage.setCurrentUser(newUser);

            alert("Siz muvaffaqiyatli ro'yxatdan o'tdingiz!");
            window.location.href = 'index.html';
        });
    }

    // ==========================================
    // 7. ALOQA (CONTACT)
    // ==========================================
    if (document.getElementById('contactForm')) {
        document.getElementById('contactForm').addEventListener('submit', (e) => {
            e.preventDefault();
            alert("Xabaringiz muvaffaqiyatli yuborildi. Tez orada siz bilan bog'lanamiz!");
            document.getElementById('contactForm').reset();
        });
    }

    // Yordamchi Funksiya: Avtomobil kartasini yaratish
    function createCarCard(car) {
        const card = document.createElement('div');
        card.className = 'car-card';
        card.innerHTML = `
            <div class="car-card-img">
                <img src="${car.image}" alt="${car.name}">
                <span class="car-badge">${car.year}</span>
            </div>
            <div class="car-card-content">
                <h3 class="car-card-title">${car.name}</h3>
                <div class="car-card-specs">
                    <span><i class="fa-solid fa-gas-pump"></i> ${car.fuel}</span>
                    <span><i class="fa-solid fa-gears"></i> ${car.transmission}</span>
                    <span><i class="fa-solid fa-couch"></i> ${car.seats} ta o'rindiq</span>
                    <span><i class="fa-solid fa-car"></i> Luks</span>
                </div>
                <div class="car-card-footer">
                    <div class="car-card-price">$${car.price} <span>/ kun</span></div>
                    <button class="btn btn-primary view-details-btn" data-id="${car.id}">Batafsil</button>
                </div>
            </div>
        `;

        // Batafsil tugmasi klik voqeasi
        card.querySelector('.view-details-btn').addEventListener('click', () => {
            localStorage.setItem('selectedCarId', car.id);
            window.location.href = 'details.html';
        });

        return card;
    }
    function updateNavbarAuth() {
        const currentUser = Storage.getCurrentUser();
        const navAuth = document.getElementById('navAuth');
        const navMyBookings = document.getElementById('navMyBookings');

        if (!navAuth) return;

        if (currentUser) {
            // Agar kirgan foydalanuvchi admin bo'lsa
            if (currentUser.email === 'admin@luxedrive.uz') {
                if (navMyBookings) {
                    navMyBookings.style.display = 'inline-block';
                    navMyBookings.href = 'admin.html';
                    navMyBookings.innerText = 'Admin Panel';
                }
            } else {
                if (navMyBookings) {
                    navMyBookings.style.display = 'inline-block';
                    navMyBookings.href = 'my-bookings.html';
                    navMyBookings.innerText = 'Mening bronlarim';
                }
            }
            
            navAuth.innerHTML = `
                <span style="font-weight: 500; color: var(--text-color); margin-right: 1rem;">
                    <i class="fa-regular fa-user"></i> ${currentUser.name}
                </span>
                <button id="logoutBtn" class="btn btn-outline" style="padding: 0.4rem 1rem;">Chiqish</button>
            `;

            document.getElementById('logoutBtn').addEventListener('click', () => {
                Storage.logout();
                window.location.href = 'index.html';
            });
        } else {
            if (navMyBookings) navMyBookings.style.display = 'none';
            navAuth.innerHTML = `
                <a href="login.html" class="btn btn-outline" style="padding: 0.4rem 1rem; margin-right: 0.5rem;">Kirish</a>
                <a href="register.html" class="btn btn-primary" style="padding: 0.4rem 1rem; color: #fff;">Ro'yxatdan o'tish</a>
            `;
        }
    }
})
