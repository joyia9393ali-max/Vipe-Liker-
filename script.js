// Initialize Lucide Icons
lucide.createIcons();

// Register GSAP ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

// --- Mobile Menu Toggle Logic ---
const menuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
const menuIcon = document.getElementById('menu-icon');
const closeIcon = document.getElementById('close-icon');
const mobileLinks = document.querySelectorAll('.mobile-nav-link');

function toggleMenu() {
    const isOpen = mobileMenu.classList.contains('translate-x-0');
    if (isOpen) {
        mobileMenu.classList.remove('translate-x-0');
        mobileMenu.classList.add('translate-x-full');
        menuIcon.classList.remove('hidden');
        closeIcon.classList.add('hidden');
    } else {
        mobileMenu.classList.add('translate-x-0');
        mobileMenu.classList.remove('translate-x-full');
        menuIcon.classList.add('hidden');
        closeIcon.classList.remove('hidden');
    }
}

menuBtn.addEventListener('click', toggleMenu);
mobileLinks.forEach(link => {
    link.addEventListener('click', toggleMenu);
});

// --- Cart Logic ---
const cartBtn = document.getElementById('cart-btn');
const closeCart = document.getElementById('close-cart');
const cartDrawer = document.getElementById('cart-drawer');
const cartItemsContainer = document.getElementById('cart-items');
const cartCountBadge = document.getElementById('cart-count');
const cartTotalEl = document.getElementById('cart-total');
const emptyCartMsg = document.getElementById('empty-cart-msg');
const addToCartBtns = document.querySelectorAll('.add-to-cart-btn');

let cart = [];

function toggleCart() {
    cartDrawer.classList.toggle('translate-x-0');
    cartDrawer.classList.toggle('translate-x-full');
}

function updateCartUI() {
    // Update Count
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountBadge.textContent = totalItems;
    cartCountBadge.classList.toggle('hidden', totalItems === 0);

    // Update Items List
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '';
        cartItemsContainer.appendChild(emptyCartMsg);
        cartTotalEl.textContent = '$0.00';
        return;
    }

    if (emptyCartMsg.parentNode) {
        emptyCartMsg.remove();
    }

    cartItemsContainer.innerHTML = cart.map((item, index) => `
        <div class="flex gap-4 bg-white/5 p-4 rounded-2xl border border-white/10 group">
            <img src="${item.img}" alt="${item.name}" class="w-20 h-20 object-contain bg-black/40 rounded-xl">
            <div class="flex-grow space-y-1">
                <h4 class="font-bold text-white">${item.name}</h4>
                <p class="text-green-400 font-bold">${item.price}</p>
                <div class="flex items-center gap-3 mt-2">
                    <button onclick="changeQty(${index}, -1)" class="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center hover:bg-green-500 hover:text-black transition-colors">-</button>
                    <span class="text-sm font-bold">${item.quantity}</span>
                    <button onclick="changeQty(${index}, 1)" class="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center hover:bg-green-500 hover:text-black transition-colors">+</button>
                </div>
            </div>
            <button onclick="removeFromCart(${index})" class="text-gray-500 hover:text-red-400 transition-colors self-start">
                <i data-lucide="trash-2" class="w-5 h-5"></i>
            </button>
        </div>
    `).join('');

    // Update Total
    const total = cart.reduce((sum, item) => {
        const price = parseFloat(item.price.replace('$', ''));
        return sum + (price * item.quantity);
    }, 0);
    cartTotalEl.textContent = `$${total.toFixed(2)}`;
    
    // Refresh Icons
    lucide.createIcons();
}

function addToCart(e) {
    const card = e.target.closest('.tilt-card');
    const product = {
        name: card.querySelector('.product-name').textContent,
        price: card.querySelector('.product-price').textContent,
        img: card.querySelector('.product-img').src,
        quantity: 1
    };

    const existingIndex = cart.findIndex(item => item.name === product.name);
    if (existingIndex > -1) {
        cart[existingIndex].quantity++;
    } else {
        cart.push(product);
    }

    updateCartUI();
    toggleCart(); // Open cart when item added
}

function changeQty(index, delta) {
    cart[index].quantity += delta;
    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }
    updateCartUI();
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartUI();
}

// Attach Global functions for onclick
window.changeQty = changeQty;
window.removeFromCart = removeFromCart;

cartBtn.addEventListener('click', toggleCart);
closeCart.addEventListener('click', toggleCart);
document.getElementById('start-shopping')?.addEventListener('click', toggleCart);

addToCartBtns.forEach(btn => {
    btn.addEventListener('click', addToCart);
});

// --- Device Detection ---
const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

// 1. Particle Background System
const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');

let particles = [];
const particleCount = 80;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class Particle {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 0.5;
        this.speedX = Math.random() * 0.5 - 0.25;
        this.speedY = Math.random() * 0.5 - 0.25;
        this.alpha = Math.random() * 0.5 + 0.1;
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;

        if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
            this.reset();
        }
    }

    draw() {
        ctx.fillStyle = `rgba(74, 222, 128, ${this.alpha})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

function initParticles() {
    particles = [];
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
        p.update();
        p.draw();
    });
    requestAnimationFrame(animateParticles);
}

initParticles();
animateParticles();

// 2. 3D Tilt Effect for Hero Image
const heroImage = document.querySelector('.hero-3d-image');
const heroContainer = document.getElementById('hero-image-container');

if (heroContainer && !isTouchDevice) {
    heroContainer.addEventListener('mousemove', (e) => {
        const { left, top, width, height } = heroContainer.getBoundingClientRect();
        const x = (e.clientX - left) / width - 0.5;
        const y = (e.clientY - top) / height - 0.5;

        gsap.to(heroImage, {
            rotationY: x * 30,
            rotationX: -y * 30,
            scale: 1.05,
            duration: 0.5,
            ease: 'power2.out'
        });
    });

    heroContainer.addEventListener('mouseleave', () => {
        gsap.to(heroImage, {
            rotationY: 0,
            rotationX: 0,
            scale: 1,
            duration: 0.8,
            ease: 'power3.out'
        });
    });
}

// 3. 3D Tilt Effect for Product Cards
const productCards = document.querySelectorAll('.tilt-card');

if (!isTouchDevice) {
    productCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const { left, top, width, height } = card.getBoundingClientRect();
            const x = (e.clientX - left) / width - 0.5;
            const y = (e.clientY - top) / height - 0.5;

            gsap.to(card, {
                rotationY: x * 20,
                rotationX: -y * 20,
                transformPerspective: 1000,
                duration: 0.4,
                ease: 'power2.out'
            });
        });

        card.addEventListener('mouseleave', () => {
            gsap.to(card, {
                rotationY: 0,
                rotationX: 0,
                duration: 0.6,
                ease: 'power3.out'
            });
        });
    });
}

// 3.5 3D Tilt for Lifestyle Images
const lifestyleImages = document.querySelectorAll('.lifestyle-img');
if (!isTouchDevice) {
    lifestyleImages.forEach(img => {
        img.addEventListener('mousemove', (e) => {
            const { left, top, width, height } = img.getBoundingClientRect();
            const x = (e.clientX - left) / width - 0.5;
            const y = (e.clientY - top) / height - 0.5;

            gsap.to(img, {
                rotationY: x * 15,
                rotationX: -y * 15,
                z: 20,
                duration: 0.5,
                ease: 'power2.out'
            });
        });

        img.addEventListener('mouseleave', () => {
            gsap.to(img, {
                rotationY: 0,
                rotationX: 0,
                z: 0,
                duration: 0.8,
                ease: 'power3.out'
            });
        });
    });
}

// 3.7 3D Tilt for Gallery Items
const galleryItems = document.querySelectorAll('.gallery-item');
if (!isTouchDevice) {
    galleryItems.forEach(item => {
        item.addEventListener('mousemove', (e) => {
            const { left, top, width, height } = item.getBoundingClientRect();
            const x = (e.clientX - left) / width - 0.5;
            const y = (e.clientY - top) / height - 0.5;

            gsap.to(item, {
                rotationY: x * 25,
                rotationX: -y * 25,
                scale: 1.1,
                z: 50,
                duration: 0.4,
                ease: 'power2.out'
            });
        });

        item.addEventListener('mouseleave', () => {
            gsap.to(item, {
                rotationY: 0,
                rotationX: 0,
                scale: 1,
                z: 0,
                duration: 0.6,
                ease: 'power3.out'
            });
        });
    });
}

// 4. GSAP Scroll Animations
// Hero parallax
gsap.to('.hero-content', {
    scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true
    },
    y: 100,
    opacity: 0.5
});

// Hero content fade and slide
gsap.from('.hero-content > *', {
    y: 50,
    opacity: 0,
    duration: 1,
    stagger: 0.2,
    ease: 'power4.out',
    delay: 0.5
});

// Hero image reveal
gsap.from('.hero-3d-image', {
    scale: 0.9,
    opacity: 0,
    duration: 1.5,
    ease: 'power2.out',
    delay: 0.8
});

// Feature cards reveal
gsap.from('#features .glass-card', {
    scrollTrigger: {
        trigger: '#features',
        start: 'top 80%',
    },
    y: 50,
    opacity: 0,
    duration: 0.8,
    stagger: 0.2,
    ease: 'power3.out'
});

// Lifestyle Section Reveal
gsap.from('#lifestyle .lifestyle-img', {
    scrollTrigger: {
        trigger: '#lifestyle',
        start: 'top 70%',
    },
    scale: 0.8,
    opacity: 0,
    duration: 1,
    stagger: 0.2,
    ease: 'power2.out'
});

gsap.from('#lifestyle h2, #lifestyle p', {
    scrollTrigger: {
        trigger: '#lifestyle',
        start: 'top 80%',
    },
    x: -50,
    opacity: 0,
    duration: 1,
    stagger: 0.2,
    ease: 'power3.out'
});

// Gallery items reveal
gsap.from('#gallery .gallery-item', {
    scrollTrigger: {
        trigger: '#gallery',
        start: 'top 85%',
    },
    scale: 0.5,
    opacity: 0,
    duration: 0.6,
    stagger: 0.1,
    ease: 'back.out(2)'
});

// Product cards reveal
gsap.from('#products .tilt-card-container', {
    scrollTrigger: {
        trigger: '#products',
        start: 'top 80%',
    },
    y: 50,
    opacity: 0,
    duration: 0.8,
    stagger: 0.1,
    ease: 'power3.out'
});

// Reviews section reveal
gsap.from('#reviews .glass-card', {
    scrollTrigger: {
        trigger: '#reviews',
        start: 'top 80%',
    },
    scale: 0.9,
    opacity: 0,
    duration: 0.8,
    stagger: 0.2,
    ease: 'back.out(1.7)'
});

// Sticky contact bar pulse effect
gsap.to('.animate-bounce-subtle', {
    boxShadow: '0 0 30px rgba(59, 130, 246, 0.6), 0 0 60px rgba(59, 130, 246, 0.3)',
    duration: 2,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut'
});

// Smooth scroll for nav links
document.querySelectorAll('nav a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            window.scrollTo({
                top: target.offsetTop - 80,
                behavior: 'smooth'
            });
        }
    });
});
