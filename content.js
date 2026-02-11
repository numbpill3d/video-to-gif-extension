// Content script to handle video to GIF conversion
let currentVideoElement = null;

// Listen for messages from background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'convertVideoToGif') {
    // Find the video element on the page
    const videoElements = document.querySelectorAll('video');
    let targetVideo = null;
    
    // Look for the video element that matches the URL from context menu
    for (let video of videoElements) {
      if (video.src === request.videoUrl || video.currentSrc === request.videoUrl) {
        targetVideo = video;
        break;
      }
    }
    
    // If not found by URL, use the currently focused video
    if (!targetVideo) {
      targetVideo = document.querySelector('video:focus');
    }
    
    // If still not found, use the first video on the page
    if (!targetVideo && videoElements.length > 0) {
      targetVideo = videoElements[0];
    }
    
    if (targetVideo) {
      convertVideoToGif(targetVideo);
      sendResponse({ success: true });
    } else {
      console.error('No video element found to convert');
      sendResponse({ success: false, error: 'No video element found' });
    }
    
    return true; // Keep message channel open for async response
  }
});

// Function to convert video to GIF
async function convertVideoToGif(videoElement) {
  try {
    // Show processing message
    showProcessingMessage();
    
    // Get options from storage or use defaults
    const options = await getOptions();
    
    // Create canvas to capture video frames
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    // Set canvas dimensions to match video
    canvas.width = videoElement.videoWidth || 640;
    canvas.height = videoElement.videoHeight || 480;
    
    // Initialize GIF encoder
    const gif = new GIF({
      workers: 2,
      quality: 10, // Lower number is higher quality
      width: canvas.width,
      height: canvas.height,
      transparent: false
    });
    
    // Pause the video to prevent interference
    const wasPlaying = !videoElement.paused;
    if (wasPlaying) {
      videoElement.pause();
    }
    
    // Reset video to start
    videoElement.currentTime = 0;
    
    // Wait for video to seek to start
    await new Promise(resolve => {
      const onSeeked = () => {
        videoElement.removeEventListener('seeked', onSeeked);
        resolve();
      };
      videoElement.addEventListener('seeked', onSeeked);
    });
    
    // Capture frames based on user options
    const duration = options.defaultDuration; // seconds
    const fps = options.defaultFPS;
    const totalFrames = duration * fps;
    
    for (let i = 0; i < totalFrames; i++) {
      // Draw current frame to canvas
      ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
      
      // Add frame to GIF
      gif.addFrame(ctx, { copy: true, delay: 1000 / fps }); // delay in ms
      
      // Move to next frame
      videoElement.currentTime = i * (duration / totalFrames);
      
      // Wait for video to seek to the new time
      await new Promise(resolve => {
        const onSeeked = () => {
          videoElement.removeEventListener('seeked', onSeeked);
          resolve();
        };
        videoElement.addEventListener('seeked', onSeeked);
      });
      
      // Update progress
      updateProgress(i + 1, totalFrames);
    }
    
    // Process the GIF
    gif.on('finished', function(blob) {
      // Create download link
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `video-${Date.now()}.gif`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Clean up
      URL.revokeObjectURL(url);
      hideProcessingMessage();
      
      // Resume video if it was playing
      if (wasPlaying) {
        videoElement.play();
      }
    });
    
    gif.render();
    
  } catch (error) {
    console.error('Error converting video to GIF:', error);
    hideProcessingMessage();
    alert('Error converting video to GIF: ' + error.message);
  }
}

// Function to get user options
function getOptions() {
  return new Promise((resolve) => {
    chrome.storage.sync.get({
      defaultDuration: 5,
      defaultFPS: 10,
      defaultQuality: 80
    }, function(items) {
      resolve(items);
    });
  });
}

// Helper functions for UI feedback
function showProcessingMessage() {
  // Create a processing overlay
  const overlay = document.createElement('div');
  overlay.id = 'gif-processing-overlay';
  overlay.innerHTML = `
    <div style="
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: rgba(0,0,0,0.8);
      color: white;
      padding: 20px;
      border-radius: 10px;
      z-index: 10000;
      font-family: Arial, sans-serif;
      text-align: center;
    ">
      <h3>Creating GIF...</h3>
      <div id="progress-bar" style="
        width: 200px;
        height: 20px;
        background: #333;
        border-radius: 10px;
        margin: 10px 0;
        overflow: hidden;
      ">
        <div id="progress-fill" style="
          height: 100%;
          width: 0%;
          background: #4CAF50;
          transition: width 0.3s;
        "></div>
      </div>
      <p id="progress-text">Initializing...</p>
    </div>
  `;
  document.body.appendChild(overlay);
}

function updateProgress(current, total) {
  const progressFill = document.getElementById('progress-fill');
  const progressText = document.getElementById('progress-text');
  
  if (progressFill && progressText) {
    const percent = Math.round((current / total) * 100);
    progressFill.style.width = `${percent}%`;
    progressText.textContent = `Processing frame ${current} of ${total} (${percent}%)`;
  }
}

function hideProcessingMessage() {
  const overlay = document.getElementById('gif-processing-overlay');
  if (overlay) {
    overlay.remove();
  }
}