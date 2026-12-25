# VoiceBridge

A mobile-friendly, browser-based accessibility communication prototype.

## Features
- Live camera hand-gesture recognition using MediaPipe Gesture Recognizer.
- Demo mappings from a small set of general gestures to sample messages.
- Browser text-to-speech.
- Browser speech-to-text where supported, with manual typing fallback.
- Responsive interface designed for phone screens.
- GPU-to-CPU model initialization fallback for broader device compatibility.

## Important limitation
This is **not a validated Indian Sign Language (ISL) translator**. The pre-trained MediaPipe model recognizes a limited set of general hand gestures (such as open palm, closed fist, thumbs up and victory). The sample phrases are demo mappings, not authoritative sign-language translations. Do not use it for emergencies or essential communication.

## Deploy with GitHub Pages
1. Open this repository on GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch **main** and folder **/(root)**, then Save.
5. Wait for GitHub Pages to publish and open the HTTPS URL shown there.
6. Open the URL in Chrome on Android and allow camera access.

## Test checklist
- Confirm the AI model loads (internet required).
- Tap Start camera and allow permission.
- Try an open palm, thumbs up, closed fist and victory gesture.
- Tap Speak message.
- Test speech input if Chrome supports it; otherwise type a sentence and tap Read aloud.

## Next milestones
1. Collect consent-based ISL gesture samples with fluent ISL users.
2. Train and evaluate an ISL-specific model; do not equate general gestures with ISL.
3. Add a curated sign library with short sign videos.
4. Add Tamil and English UI/voice options and test language support.
5. Add Firebase authentication and optional saved conversations only after privacy and consent design.
6. Test across people, lighting, camera angles and devices.

## Privacy
The camera stream is processed in the browser and is not intentionally uploaded by this app. Speech recognition behavior depends on the browser implementation and may use an online service. Do not enter sensitive personal information in this demo.