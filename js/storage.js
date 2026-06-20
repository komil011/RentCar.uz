// Dastlabki avtomobillar ro'yxati (LocalStorage bo'sh bo'lgan holatda foydalanish uchun)
const defaultCars = [
    {
        id: "car-1",
        name: "BMW M4 Competition",
        brand: "BMW",
        price: 150,
        year: 2023,
        fuel: "Petrol",
        transmission: "Automatic",
        seats: 4,
        image: "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=800&q=80",
        images: [
            "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1607853202273-797f1c22a38e?auto=format&fit=crop&w=800&q=80"
        ],
        description: "Luks toifadagi dynamic haydash va beqiyos quvvat timsoli bo'lgan sport kupesi.",
        specs: { "Ot kuchi": "510 HP", "Tezlanish": "3.8s (0-100 km/s)", "Dvigatel": "3.0L Twin-Turbo" },
        available: true,
        popular: true
    },
    {
        id: "car-2",
        name: "Mercedes-Benz C300 Coupe",
        brand: "Mercedes-Benz",
        price: 130,
        year: 2022,
        fuel: "Petrol",
        transmission: "Automatic",
        seats: 4,
        image: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=800&q=80",
        images: [
            "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80"
        ],
        description: "Elegent dizayn va maksimal darajadagi boshqaruv qulayligi uyg'unlashgan nemis premium kupesi.",
        specs: { "Ot kuchi": "255 HP", "Tezlanish": "5.9s (0-100 km/s)", "Dvigatel": "2.0L Turbo" },
        available: true,
        popular: true
    },
    {
        id: "car-3",
        name: "Porsche 911 Carrera",
        brand: "Porsche",
        price: 250,
        year: 2023,
        fuel: "Petrol",
        transmission: "Automatic",
        seats: 4,
        image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
        images: [
            "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=800&q=80"
        ],
        description: "Dunyoga mashhur sportkar timsoli. Haqiqiy tezlik ishqibozlari uchun eng to'g'ri tanlov.",
        specs: { "Ot kuchi": "379 HP", "Tezlanish": "4.0s (0-100 km/s)", "Dvigatel": "3.0L Flat-6 Twin-Turbo" },
        available: true,
        popular: true
    },
    {
        id: "car-4",
        name: "Tesla Model S Plaid",
        brand: "Tesla",
        price: 200,
        year: 2023,
        fuel: "Electric",
        transmission: "Automatic",
        seats: 5,
        image: "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=800&q=80",
        images: [
            "https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=800&q=80"
        ],
        description: "Cheksiz quvvat va kelajak texnologiyalariga ega bo'lgan 1020 ot kuchiga ega elektr sedan.",
        specs: { "Ot kuchi": "1020 HP", "Tezlanish": "1.99s (0-100 km/s)", "Dvigatel": "Electric (Tri-Motor)" },
        available: true,
        popular: false
    }
];

// LocalStorage Helper funksiyalari
const Storage = {
    init() {
        if (!localStorage.getItem('cars')) {
            localStorage.setItem('cars', JSON.stringify(defaultCars));
        }
        if (!localStorage.getItem('bookings')) {
            localStorage.setItem('bookings', JSON.stringify([]));
        }
        if (!localStorage.getItem('users')) {
            localStorage.setItem('users', JSON.stringify([]));
        }
    },

    getCars() {
        return JSON.parse(localStorage.getItem('cars'));
    },

    getCarById(id) {
        return this.getCars().find(car => car.id === id);
    },

    getBookings() {
        return JSON.parse(localStorage.getItem('bookings'));
    },

    addBooking(booking) {
        const bookings = this.getBookings();
        bookings.push(booking);
        localStorage.setItem('bookings', JSON.stringify(bookings));
    },

    cancelBooking(bookingId) {
        const bookings = this.getBookings();
        const updated = bookings.map(b => b.id === bookingId ? { ...b, status: 'Cancelled' } : b);
        localStorage.setItem('bookings', JSON.stringify(updated));
    },

    getUsers() {
        return JSON.parse(localStorage.getItem('users'));
    },

    registerUser(user) {
        const users = this.getUsers();
        users.push(user);
        localStorage.setItem('users', JSON.stringify(users));
    },

    getCurrentUser() {
        return JSON.parse(localStorage.getItem('currentUser')) || null;
    },

    setCurrentUser(user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
    },

    logout() {
        localStorage.removeItem('currentUser');
    }
};

Storage.init();

    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value.trim();
            const password = document.getElementById('loginPassword').value.trim();

            // KAFOLATLANGAN ADMIN TEKSHIRUVI:
            // Agar admin kirmoqchi bo'lsa va u ro'yxatda hali bo'lmasa, uni joyida yaratamiz
            if (email === 'admin@luxedrive.uz' && password === 'admin123') {
                const users = Storage.getUsers() || [];
                const adminExists = users.some(u => u.email === email);
                if (!adminExists) {
                    users.push({
                        name: "Administrator",
                        email: "admin@luxedrive.uz",
                        phone: "+998901234567",
                        password: "admin123"
                    });
                    localStorage.setItem('users', JSON.stringify(users));
                }
            }

            const users = Storage.getUsers();
            const user = users.find(u => u.email === email && u.password === password);
            if (user) {
                Storage.setCurrentUser(user);
                alert("Xush kelibsiz!");
                window.location.href = 'index.html';
            } else {
                alert("Parol yoki login xato!");
            }
        });
    }