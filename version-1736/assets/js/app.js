(function () {
    function ready(fn) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', fn);
        } else {
            fn();
        }
    }

    function setupMenu() {
        var toggle = document.querySelector('.menu-toggle');
        var panel = document.querySelector('.mobile-panel');
        if (!toggle || !panel) {
            return;
        }
        toggle.addEventListener('click', function () {
            var expanded = toggle.getAttribute('aria-expanded') === 'true';
            toggle.setAttribute('aria-expanded', String(!expanded));
            panel.hidden = expanded;
        });
    }

    function setupHero() {
        var carousel = document.querySelector('.hero-carousel');
        if (!carousel) {
            return;
        }
        var slides = Array.prototype.slice.call(carousel.querySelectorAll('.hero-slide'));
        var dots = Array.prototype.slice.call(carousel.querySelectorAll('.hero-dot'));
        var prev = carousel.querySelector('.hero-prev');
        var next = carousel.querySelector('.hero-next');
        var index = 0;
        var timer = null;

        function show(nextIndex) {
            index = (nextIndex + slides.length) % slides.length;
            slides.forEach(function (slide, pos) {
                var active = pos === index;
                slide.classList.toggle('active', active);
                slide.setAttribute('aria-hidden', active ? 'false' : 'true');
            });
            dots.forEach(function (dot, pos) {
                dot.classList.toggle('active', pos === index);
            });
        }

        function restart() {
            if (timer) {
                window.clearInterval(timer);
            }
            timer = window.setInterval(function () {
                show(index + 1);
            }, 5200);
        }

        if (prev) {
            prev.addEventListener('click', function () {
                show(index - 1);
                restart();
            });
        }
        if (next) {
            next.addEventListener('click', function () {
                show(index + 1);
                restart();
            });
        }
        dots.forEach(function (dot) {
            dot.addEventListener('click', function () {
                show(Number(dot.getAttribute('data-slide') || '0'));
                restart();
            });
        });
        restart();
    }

    function normalize(value) {
        return String(value || '').toLowerCase().trim();
    }

    function setupFiltering() {
        var inputs = Array.prototype.slice.call(document.querySelectorAll('[data-search="cards"]'));
        var containers = Array.prototype.slice.call(document.querySelectorAll('[data-card-container]'));
        if (!containers.length) {
            return;
        }
        var activeFilters = {};

        function cardText(card) {
            return [
                card.getAttribute('data-title'),
                card.getAttribute('data-genre'),
                card.getAttribute('data-region'),
                card.getAttribute('data-type'),
                card.getAttribute('data-year'),
                card.getAttribute('data-tags'),
                card.textContent
            ].join(' ').toLowerCase();
        }

        function apply() {
            var query = normalize(inputs.map(function (input) {
                return input.value;
            }).join(' '));
            containers.forEach(function (container) {
                var cards = Array.prototype.slice.call(container.children);
                cards.forEach(function (card) {
                    var text = cardText(card);
                    var matchedQuery = !query || text.indexOf(query) !== -1;
                    var matchedFilters = Object.keys(activeFilters).every(function (key) {
                        var value = activeFilters[key];
                        if (!value || value === 'all') {
                            return true;
                        }
                        return normalize(card.getAttribute('data-' + key)).indexOf(normalize(value)) !== -1 || text.indexOf(normalize(value)) !== -1;
                    });
                    card.classList.toggle('card-hidden', !(matchedQuery && matchedFilters));
                });
            });
        }

        inputs.forEach(function (input) {
            input.addEventListener('input', apply);
        });

        Array.prototype.slice.call(document.querySelectorAll('[data-filter-group]')).forEach(function (group) {
            var key = group.getAttribute('data-filter-group');
            Array.prototype.slice.call(group.querySelectorAll('button')).forEach(function (button) {
                button.addEventListener('click', function () {
                    Array.prototype.slice.call(group.querySelectorAll('button')).forEach(function (item) {
                        item.classList.remove('active');
                    });
                    button.classList.add('active');
                    activeFilters[key] = button.getAttribute('data-filter-value') || 'all';
                    apply();
                });
            });
        });
    }

    function setupGlobalSearch() {
        Array.prototype.slice.call(document.querySelectorAll('[data-search="global"]')).forEach(function (input) {
            input.addEventListener('search', function () {
                if (input.value.trim()) {
                    window.location.href = './index.html#library';
                }
            });
        });
    }

    window.initMoviePlayer = function (streamUrl) {
        var video = document.getElementById('moviePlayer');
        var button = document.getElementById('playOverlay');
        if (!video || !button || !streamUrl) {
            return;
        }
        var prepared = false;
        var hlsInstance = null;

        function hideButton() {
            button.classList.add('is-hidden');
        }

        function startPlayback() {
            var attempt = video.play();
            if (attempt && typeof attempt.catch === 'function') {
                attempt.catch(function () {
                    button.classList.remove('is-hidden');
                });
            }
        }

        function prepare() {
            if (prepared) {
                startPlayback();
                return;
            }
            prepared = true;
            if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = streamUrl;
                video.addEventListener('loadedmetadata', startPlayback, { once: true });
                video.load();
                return;
            }
            if (window.Hls && window.Hls.isSupported()) {
                hlsInstance = new window.Hls({
                    enableWorker: true,
                    lowLatencyMode: true
                });
                hlsInstance.loadSource(streamUrl);
                hlsInstance.attachMedia(video);
                hlsInstance.on(window.Hls.Events.MANIFEST_PARSED, startPlayback);
                return;
            }
            video.src = streamUrl;
            video.load();
            startPlayback();
        }

        button.addEventListener('click', function () {
            hideButton();
            prepare();
        });
        video.addEventListener('click', function () {
            if (video.paused) {
                hideButton();
                prepare();
            }
        });
        video.addEventListener('play', hideButton);
        video.addEventListener('ended', function () {
            button.classList.remove('is-hidden');
        });
        window.addEventListener('pagehide', function () {
            if (hlsInstance) {
                hlsInstance.destroy();
            }
        });
    };

    ready(function () {
        setupMenu();
        setupHero();
        setupFiltering();
        setupGlobalSearch();
    });
})();
