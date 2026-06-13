(function () {
    function startPlayer(shell) {
        var video = shell.querySelector('video[data-hls]');
        var overlay = shell.querySelector('[data-play-trigger]');

        if (!video) {
            return;
        }

        var src = video.getAttribute('data-hls');

        function play() {
            var result = video.play();

            if (result && typeof result.catch === 'function') {
                result.catch(function () {});
            }
        }

        function reveal() {
            if (overlay) {
                overlay.classList.add('hidden');
            }
        }

        function attach() {
            if (video.dataset.ready === 'yes') {
                reveal();
                play();
                return;
            }

            video.dataset.ready = 'yes';

            if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = src;
                video.addEventListener('loadedmetadata', play, { once: true });
                reveal();
                video.load();
                return;
            }

            if (window.Hls && window.Hls.isSupported()) {
                var hls = new window.Hls({
                    enableWorker: true,
                    lowLatencyMode: true
                });

                hls.loadSource(src);
                hls.attachMedia(video);
                hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
                    reveal();
                    play();
                });
                shell._hls = hls;
                return;
            }

            video.src = src;
            reveal();
            video.load();
            play();
        }

        if (overlay) {
            overlay.addEventListener('click', attach);
        }

        video.addEventListener('click', function () {
            if (video.dataset.ready !== 'yes') {
                attach();
                return;
            }

            if (video.paused) {
                play();
            } else {
                video.pause();
            }
        });
    }

    document.querySelectorAll('[data-player]').forEach(startPlayer);
})();
