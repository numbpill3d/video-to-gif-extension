document.addEventListener('DOMContentLoaded', function() {
  // Get DOM elements
  const fpsSlider = document.getElementById('fps');
  const fpsValue = document.getElementById('fpsValue');
  const durationInput = document.getElementById('duration');
  const qualitySlider = document.getElementById('quality');
  const qualityValue = document.getElementById('qualityValue');
  const convertBtn = document.getElementById('convertBtn');
  const statusDiv = document.getElementById('status');

  // Update slider values display
  fpsValue.textContent = fpsSlider.value;
  qualityValue.textContent = qualitySlider.value;

  fpsSlider.addEventListener('input', function() {
    fpsValue.textContent = this.value;
  });

  qualitySlider.addEventListener('input', function() {
    qualityValue.textContent = this.value;
  });

  // Handle convert button click
  convertBtn.addEventListener('click', function() {
    // Get current tab and send message to content script
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
      const fps = parseInt(fpsSlider.value);
      const duration = parseInt(durationInput.value);
      const quality = parseInt(qualitySlider.value);

      chrome.tabs.sendMessage(tabs[0].id, {
        action: 'convertToGif',
        fps: fps,
        duration: duration,
        quality: quality
      }, function(response) {
        if (chrome.runtime.lastError) {
          showStatus('Error: Could not convert video to GIF.', 'error');
          return;
        }

        if (response && response.success) {
          showStatus('GIF conversion started!', 'success');
        } else {
          showStatus('Failed to convert video to GIF.', 'error');
        }
      });
    });
  });

  function showStatus(message, type) {
    statusDiv.textContent = message;
    statusDiv.className = `status ${type}`;
    statusDiv.style.display = 'block';

    setTimeout(function() {
      statusDiv.style.display = 'none';
    }, 3000);
  }
});