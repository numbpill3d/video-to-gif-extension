# GifGetter_2133 Extension

This Chrome extension allows users to right-click on any video element on a webpage and download it as a GIF.

## Author Information
- Created by: Splicer Scorn
- Websites: https://voidrane.nekoweb.org, https://nolove.neocities.org
- Company: Hidden Layer Media

## Features

- Right-click context menu option for video elements
- Converts video to GIF format with configurable parameters
- Simple and intuitive interface

## Installation

1. Open Chrome and navigate to `chrome://extensions`
2. Enable "Developer mode" (toggle in top-right corner)
3. Click "Load unpacked" button
4. Select the folder containing this extension (`right-click-save-video-as-gif`)
5. The extension should now appear in your extensions list

## Usage

1. Navigate to any webpage with a video
2. Right-click on the video element
3. Select "Save Video as GIF" from the context menu
4. The video will be converted to a GIF and downloaded automatically

## Technical Details

- Uses the `gif.js` library for GIF encoding
- Captures video frames using HTML5 Canvas
- Processes frames in the browser without external services

## Files

- `manifest.json` - Extension configuration
- `background.js` - Background service worker handling context menus
- `content.js` - Main logic for video to GIF conversion
- `gif.js` - GIF encoding library
- `icon*.png` - Extension icons

## Limitations

- Videos with DRM protection may not be capturable
- Large videos may take time to process
- Some websites may have restrictions that prevent canvas capture