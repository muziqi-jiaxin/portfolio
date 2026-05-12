(function() {
    document.addEventListener('DOMContentLoaded', function() {
        const lenis = new Lenis({
            duration: 1.0,
            easing: function(t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
            smoothWheel: true,
            wheelMultiplier: 1,
            touchMultiplier: 1.5,
            syncTouch: true,
            autoRaf: true
        });

        var cursorEl = document.getElementById('cursor');
        var cursorDot = cursorEl.querySelector('.cursor-dot');
        var cursorRing = cursorEl.querySelector('.cursor-ring');
        var mouseX = 0, mouseY = 0;
        var ringX = 0, ringY = 0;

        document.addEventListener('mousemove', function(e) {
            mouseX = e.clientX;
            mouseY = e.clientY;
            cursorDot.style.left = mouseX + 'px';
            cursorDot.style.top = mouseY + 'px';
        });

        function updateCursor() {
            ringX += (mouseX - ringX) * 0.15;
            ringY += (mouseY - ringY) * 0.15;
            cursorRing.style.left = ringX + 'px';
            cursorRing.style.top = ringY + 'px';
            requestAnimationFrame(updateCursor);
        }
        updateCursor();

        var hoverTargets = 'a, button, .work-item, .category-btn, .lightbox-thumb, .modal-close, .lightbox-close, .lightbox-prev, .lightbox-next';
        document.addEventListener('mouseover', function(e) {
            if (e.target.closest(hoverTargets)) document.body.classList.add('hovering');
        });
        document.addEventListener('mouseout', function(e) {
            if (e.target.closest(hoverTargets)) document.body.classList.remove('hovering');
        });

        document.addEventListener('mousedown', function() { document.body.classList.add('clicking'); });
        document.addEventListener('mouseup', function() { document.body.classList.remove('clicking'); });

        const nav = document.querySelector('.nav');
        const workItems = document.querySelectorAll('.work-item');
        const heroContent = document.querySelector('.hero-content');
        const allImages = document.querySelectorAll('.work-image img');

        allImages.forEach(img => {
            if (img.complete) {
                img.classList.add('loaded');
                img.closest('.work-image')?.classList.add('loaded');
            } else {
                img.addEventListener('load', () => {
                    img.classList.add('loaded');
                    img.closest('.work-image')?.classList.add('loaded');
                });
                img.addEventListener('error', () => {
                    img.classList.add('loaded');
                    img.closest('.work-image')?.classList.add('loaded');
                });
            }
        });

        let ticking = false;

        lenis.on('scroll', ({ scroll }) => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    if (scroll > 100) nav.classList.add('nav--scrolled');
                    else nav.classList.remove('nav--scrolled');

                    if (heroContent && scroll < window.innerHeight * 1.5) {
                        heroContent.style.opacity = Math.max(1 - (scroll / window.innerHeight) * 1.2, 0);
                        heroContent.style.transform = 'translateY(' + scroll * 0.4 + 'px)';
                    }

                    ticking = false;
                });
                ticking = true;
            }
        });

        new IntersectionObserver((entries) => {
            entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add('visible'); });
        }, { threshold: 0.1, rootMargin: '0px 0px -80px 0px' }).observeEntries?.(workItems) || workItems.forEach(item =>
            new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); }), { threshold: 0.1, rootMargin: '0px 0px -80px 0px' }).observe(item)
        );

        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) lenis.scrollTo(target, { offset: -80, duration: 1.4 });
            });
        });

        document.querySelectorAll('a[data-external], a[href^="mailto:"], a[href^="tel:"]').forEach(link => {
            link.addEventListener('click', function(e) {
                e.stopPropagation();
                window.location.href = this.getAttribute('href');
            });
        });

        document.querySelectorAll('.skill-tag').forEach((tag, i) => {
            tag.style.cssText = 'opacity:0;transform:translateY(20px)';
            setTimeout(() => {
                tag.style.transition = 'all 0.6s ease';
                tag.style.opacity = '1';
                tag.style.transform = 'translateY(0)';
            }, i * 80 + 300);
        });

        const stats = document.querySelectorAll('.stat');
        const aboutSection = document.querySelector('.about');

        if (aboutSection) new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    stats.forEach((stat, i) => {
                        stat.style.cssText = 'opacity:0;transform:translateY(30px)';
                        setTimeout(() => {
                            stat.style.transition = 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1)';
                            stat.style.opacity = '1';
                            stat.style.transform = 'translateY(0)';
                        }, i * 150);
                    });
                    this.disconnect();
                }
            });
        }, { threshold: 0.3 }).observe(aboutSection);

        const modal = document.getElementById('pdfModal');
        const pdfFrame = document.getElementById('pdfFrame');

        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const filter = this.dataset.filter;
                document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
                this.classList.add('active');

                document.querySelectorAll('.category-section').forEach(section => {
                    if (filter === 'all' || section.id === 'category-' + filter) {
                        section.classList.remove('hidden');
                        requestAnimationFrame(() => section.classList.add('visible'));
                    } else {
                        section.classList.remove('visible');
                        setTimeout(() => section.classList.add('hidden'), 400);
                    }
                });
            });
        });

        document.querySelectorAll('.category-section').forEach(section =>
            new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting && !e.target.classList.contains('hidden')) e.target.classList.add('visible'); }), { threshold: 0.05 }).observe(section)
        );

        workItems.forEach(item => item.addEventListener('click', function() {
            const pdfSrc = this.dataset.pdf;
            if (pdfSrc) {
                pdfFrame.src = pdfSrc;
                modal.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        }));

        function closeModal() {
            modal.classList.remove('active');
            document.body.style.overflow = '';
            setTimeout(() => { pdfFrame.src = ''; }, 350);
        }

        modal?.querySelector('.modal-close')?.addEventListener('click', closeModal);
        modal?.querySelector('.modal-backdrop')?.addEventListener('click', closeModal);

        document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal?.classList.contains('active')) closeModal(); });

        const lightbox = {
            el: document.getElementById('albumLightbox'),
            image: null,
            loader: null,
            title: null,
            counter: null,
            thumbs: null,
            images: [],
            currentIndex: 0,

            init() {
                this.image = this.el.querySelector('.lightbox-image');
                this.loader = this.el.querySelector('.lightbox-loader');
                this.title = this.el.querySelector('.lightbox-title');
                this.counter = this.el.querySelector('.lightbox-counter');
                this.thumbs = this.el.querySelector('.lightbox-thumbs');

                this.el.querySelector('.lightbox-close').addEventListener('click', () => this.close());
                this.el.querySelector('.lightbox-backdrop').addEventListener('click', () => this.close());
                this.el.querySelector('.lightbox-prev').addEventListener('click', () => this.prev());
                this.el.querySelector('.lightbox-next').addEventListener('click', () => this.next());

                let touchStartX = 0, touchEndX = 0;
                this.el.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
                this.el.addEventListener('touchend', e => {
                    touchEndX = e.changedTouches[0].screenX;
                    var diff = touchStartX - touchEndX;
                    if (Math.abs(diff) > 60) diff > 0 ? this.next() : this.prev();
                }, { passive: true });
            },

            open(images, title, startIndex) {
                this.images = images;
                this.currentIndex = startIndex || 0;
                this.title.textContent = title || '';
                this.buildThumbs();
                this.show(this.currentIndex);
                this.el.classList.add('active');
                document.body.style.overflow = 'hidden';
            },

            close() {
                this.el.classList.remove('active');
                document.body.style.overflow = '';
                this.image.src = '';
                this.thumbs.innerHTML = '';
            },

            goTo(index) {
                index = ((index % this.images.length) + this.images.length) % this.images.length;
                this.currentIndex = index;
                this.show(index);
            },

            prev() { this.goTo(this.currentIndex - 1); },
            next() { this.goTo(this.currentIndex + 1); },

            show(index) {
                this.image.classList.remove('loaded');
                this.loader.classList.add('active');
                this.updateCounter();
                this.updateThumbs();
                this.image.src = this.images[index];
            },

            updateCounter() {
                this.counter.textContent = (this.currentIndex + 1) + ' / ' + this.images.length;
            },

            buildThumbs() {
                this.thumbs.innerHTML = '';
                this.images.forEach((src, i) => {
                    var thumb = document.createElement('div');
                    thumb.className = 'lightbox-thumb' + (i === this.currentIndex ? ' active' : '');
                    thumb.innerHTML = '<img src="' + src + '" alt="' + (i + 1) + '">';
                    thumb.addEventListener('click', () => this.goTo(i));
                    this.thumbs.appendChild(thumb);
                });
            },

            updateThumbs() {
                Array.from(this.thumbs.children).forEach(function(t, i) {
                    t.classList.toggle('active', i === lightbox.currentIndex);
                });
                var activeThumb = this.thumbs.querySelector('.active');
                if (activeThumb) activeThumb.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
            }
        };

        lightbox.init();

        lightbox.image.addEventListener('load', function() {
            this.classList.add('loaded');
            lightbox.loader.classList.remove('active');
        });

        lightbox.image.addEventListener('error', function() {
            this.classList.add('loaded');
            lightbox.loader.classList.remove('active');
        });

        workItems.forEach(item => item.addEventListener('click', function() {
            var pdfSrc = this.dataset.pdf;
            var albumSrcs = this.dataset.album;

            if (albumSrcs) {
                var title = this.querySelector('.work-title')?.textContent || '';
                var images = albumSrcs.split('|');
                lightbox.open(images, title, parseInt(this.dataset.albumStart) || 0);
            } else if (pdfSrc) {
                pdfFrame.src = pdfSrc;
                modal.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        }));

        document.addEventListener('keydown', function(e) {
            if (!lightbox.el.classList.contains('active')) return;
            if (e.key === 'Escape') lightbox.close();
            else if (e.key === 'ArrowLeft') lightbox.prev();
            else if (e.key === 'ArrowRight') lightbox.next();
        });
    });
})();
