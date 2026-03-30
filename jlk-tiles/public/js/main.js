document.addEventListener('DOMContentLoaded', () => {
    // 1. Scroll Animations (IntersectionObserver)
    const fadeElements = document.querySelectorAll('.fade-up');
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    fadeElements.forEach(el => observer.observe(el));

    // 2. Navbar Scroll Effect & Mobile Menu
    const navbar = document.querySelector('.navbar');
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }

    if (mobileBtn && navLinks) {
        mobileBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }

    // 3. Highlight Current Page in Navbar
    const currentPath = window.location.pathname;
    const navItems = document.querySelectorAll('.nav-links a.nav-item');
    navItems.forEach(item => {
        const href = item.getAttribute('href');
        if (currentPath.includes(href) && href !== '/') {
            item.classList.add('active');
        } else if (currentPath === '/' || currentPath.endsWith('index.html')) {
            if (href === 'index.html' || href === '/') {
                item.classList.add('active');
            }
        }
    });

    // 4. Products Filter Logic
    const filterBtns = document.querySelectorAll('.filter-btn');
    const productCards = document.querySelectorAll('.product-card');

    if (filterBtns.length > 0 && productCards.length > 0) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Remove active class
                filterBtns.forEach(b => b.classList.remove('btn-primary'));
                filterBtns.forEach(b => b.classList.add('btn-outline'));
                
                // Add active to clicked
                btn.classList.remove('btn-outline');
                btn.classList.add('btn-primary');

                const filter = btn.dataset.filter;

                productCards.forEach(card => {
                    if (filter === 'all' || card.dataset.category === filter) {
                        card.style.display = 'block';
                        setTimeout(() => card.style.opacity = '1', 10);
                    } else {
                        card.style.display = 'none';
                        card.style.opacity = '0';
                    }
                });
            });
        });
    }

    // 5. Enquiry Modal Logic
    const enquiryModal = document.getElementById('enquiryModal');
    const enquiryBtns = document.querySelectorAll('.enquire-btn');
    const modalClose = document.querySelector('.modal-close');
    const productInput = document.getElementById('enquiry-product');

    if (enquiryModal && modalClose) {
        enquiryBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const productName = e.target.dataset.product;
                if (productInput) productInput.value = productName;
                enquiryModal.classList.add('active');
            });
        });

        modalClose.addEventListener('click', () => {
            enquiryModal.classList.remove('active');
        });

        enquiryModal.addEventListener('click', (e) => {
            if (e.target === enquiryModal) {
                enquiryModal.classList.remove('active');
            }
        });
    }

    // Utility to handle form submissions
    function handleFormSubmission(formId, endpoint) {
        const form = document.getElementById(formId);
        if (!form) return;

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());
            const submitBtn = form.querySelector('button[type="submit"]');
            const alertBox = form.querySelector('.alert');
            const originalText = submitBtn.textContent;

            submitBtn.disabled = true;
            submitBtn.textContent = 'Submitting...';
            if (alertBox) alertBox.style.display = 'none';

            try {
                const response = await fetch(endpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });
                
                const result = await response.json();

                if (alertBox) {
                    alertBox.style.display = 'block';
                    if (result.success) {
                        alertBox.className = 'alert alert-success';
                        alertBox.textContent = result.message;
                        form.reset();
                    } else {
                        alertBox.className = 'alert alert-error';
                        alertBox.textContent = result.message || 'An error occurred.';
                    }
                } else if (result.success) {
                    alert(result.message);
                    form.reset();
                } else {
                    alert(result.message || 'An error occurred.');
                }
            } catch (error) {
                console.error('Error submitting form:', error);
                if (alertBox) {
                    alertBox.style.display = 'block';
                    alertBox.className = 'alert alert-error';
                    alertBox.textContent = 'Network error. Please try again.';
                } else {
                    alert('Network error. Please try again.');
                }
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
                
                // Hide modal and alert after 3 seconds on success
                if (alertBox && alertBox.classList.contains('alert-success')) {
                    setTimeout(() => {
                        if (enquiryModal) enquiryModal.classList.remove('active');
                        alertBox.style.display = 'none';
                    }, 3000);
                }
            }
        });
    }

    // Initialize forms
    handleFormSubmission('enquiryForm', '/api/enquiry');
    handleFormSubmission('contactForm', '/api/contact');
    handleFormSubmission('serviceRequestForm', '/api/service-request');
});
