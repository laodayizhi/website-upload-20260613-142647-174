(function () {
    var menuButton = document.querySelector('[data-menu-toggle]');
    var mobilePanel = document.querySelector('[data-mobile-panel]');

    if (menuButton && mobilePanel) {
        menuButton.addEventListener('click', function () {
            mobilePanel.classList.toggle('open');
        });
    }

    var hero = document.querySelector('[data-hero]');

    if (hero) {
        var slides = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-slide]'));
        var dots = Array.prototype.slice.call(hero.querySelectorAll('[data-hero-dot]'));
        var prev = hero.querySelector('[data-hero-prev]');
        var next = hero.querySelector('[data-hero-next]');
        var index = 0;
        var timer = null;

        function showSlide(nextIndex) {
            if (!slides.length) {
                return;
            }

            index = (nextIndex + slides.length) % slides.length;

            slides.forEach(function (slide, i) {
                slide.classList.toggle('active', i === index);
            });

            dots.forEach(function (dot, i) {
                dot.classList.toggle('active', i === index);
            });
        }

        function restart() {
            if (timer) {
                window.clearInterval(timer);
            }

            timer = window.setInterval(function () {
                showSlide(index + 1);
            }, 5200);
        }

        if (prev) {
            prev.addEventListener('click', function () {
                showSlide(index - 1);
                restart();
            });
        }

        if (next) {
            next.addEventListener('click', function () {
                showSlide(index + 1);
                restart();
            });
        }

        dots.forEach(function (dot, i) {
            dot.addEventListener('click', function () {
                showSlide(i);
                restart();
            });
        });

        showSlide(0);
        restart();
    }

    var params = new URLSearchParams(window.location.search);
    var query = (params.get('q') || '').trim().toLowerCase();
    var searchInputs = document.querySelectorAll('[data-search-input], .nav-search input, .mobile-search input');

    searchInputs.forEach(function (input) {
        if (query && input.name === 'q') {
            input.value = query;
        }
    });

    var cards = Array.prototype.slice.call(document.querySelectorAll('[data-card-list] .movie-card'));
    var noResults = document.querySelector('[data-no-results]');
    var activeKind = 'all';

    function applyFilters() {
        if (!cards.length) {
            return;
        }

        var shown = 0;

        cards.forEach(function (card) {
            var matchesText = !query || (card.getAttribute('data-search') || '').indexOf(query) !== -1;
            var matchesKind = activeKind === 'all' || card.getAttribute('data-kind') === activeKind;
            var visible = matchesText && matchesKind;

            card.style.display = visible ? '' : 'none';

            if (visible) {
                shown += 1;
            }
        });

        if (noResults) {
            noResults.classList.toggle('show', shown === 0);
        }
    }

    document.querySelectorAll('[data-filter-kind]').forEach(function (button) {
        button.addEventListener('click', function () {
            activeKind = button.getAttribute('data-filter-kind') || 'all';

            document.querySelectorAll('[data-filter-kind]').forEach(function (item) {
                item.classList.toggle('active', item === button);
            });

            applyFilters();
        });
    });

    applyFilters();
})();
