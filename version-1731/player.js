(function () {
  var root = document.querySelector('[data-player]');

  if (!root) {
    return;
  }

  var video = root.querySelector('video');
  var overlay = root.querySelector('.player-overlay');
  var status = root.querySelector('.player-status');
  var stream = video ? video.getAttribute('data-stream') : '';
  var attached = false;
  var hls = null;

  function setStatus(value) {
    if (status) {
      status.textContent = value || '';
    }
  }

  function attachStream() {
    if (!video || !stream || attached) {
      return;
    }

    attached = true;

    if (window.Hls && window.Hls.isSupported()) {
      hls = new window.Hls({
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 90
      });
      hls.loadSource(stream);
      hls.attachMedia(video);
      hls.on(window.Hls.Events.ERROR, function (eventName, data) {
        if (data && data.fatal) {
          setStatus('视频暂时无法播放，请稍后再试');
        }
      });
      return;
    }

    video.src = stream;
  }

  function playVideo() {
    attachStream();

    if (!video) {
      return;
    }

    var playPromise = video.play();

    if (playPromise && typeof playPromise.then === 'function') {
      playPromise.then(function () {
        if (overlay) {
          overlay.classList.add('is-hidden');
        }
        setStatus('');
      }).catch(function () {
        setStatus('点击播放器开始播放');
      });
    } else if (overlay) {
      overlay.classList.add('is-hidden');
    }
  }

  if (overlay) {
    overlay.addEventListener('click', playVideo);
  }

  if (video) {
    video.addEventListener('play', function () {
      if (overlay) {
        overlay.classList.add('is-hidden');
      }
    });

    video.addEventListener('pause', function () {
      if (video.currentTime === 0 && overlay) {
        overlay.classList.remove('is-hidden');
      }
    });

    video.addEventListener('error', function () {
      setStatus('视频暂时无法播放，请稍后再试');
    });
  }

  window.addEventListener('beforeunload', function () {
    if (hls) {
      hls.destroy();
    }
  });
})();
