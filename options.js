document.addEventListener('DOMContentLoaded', function() {
  const defaultDurationInput = document.getElementById('defaultDuration');
  const defaultFPSInput = document.getElementById('defaultFPS');
  const defaultQualityInput = document.getElementById('defaultQuality');
  const saveBtn = document.getElementById('saveBtn');
  const statusDiv = document.getElementById('status');

  // Load saved options
  chrome.storage.sync.get({
    defaultDuration: 5,
    defaultFPS: 10,
    defaultQuality: 80
  }, function(items) {
    defaultDurationInput.value = items.defaultDuration;
    defaultFPSInput.value = items.defaultFPS;
    defaultQualityInput.value = items.defaultQuality;
  });

  // Save options
  saveBtn.addEventListener('click', function() {
    const options = {
      defaultDuration: parseInt(defaultDurationInput.value),
      defaultFPS: parseInt(defaultFPSInput.value),
      defaultQuality: parseInt(defaultQualityInput.value)
    };

    chrome.storage.sync.set(options, function() {
      if (chrome.runtime.lastError) {
        showStatus('Error saving options: ' + chrome.runtime.lastError.message, 'error');
      } else {
        showStatus('Options saved successfully!', 'success');
      }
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