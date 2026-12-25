import { GestureRecognizer, FilesetResolver } from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";

const $ = (id) => document.getElementById(id);
const video = $("camera");
let recognizer = null, stream = null, rafId = null, lastVideoTime = -1;
let lastSpokenGesture = "", speechRecognition = null;
const languagePicker = $("voiceLanguage");
const selectedLanguage = () => languagePicker?.value || "en-IN";

const messages = {
  Open_Palm: "Hello. I am using VoiceBridge to communicate.",
  Closed_Fist: "Please wait.",
  Thumb_Up: "Yes. That is okay.",
  Thumb_Down: "No. That is not okay.",
  Victory: "Thank you.",
  ILoveYou: "I love you.",
  Pointing_Up: "I have a question."
};

async function loadModel() {
  $("modelStatus").textContent = "Loading hand gesture model…";
  try {
    const vision = await FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm");
    const modelAssetPath = "https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task";
    try {
      recognizer = await GestureRecognizer.createFromOptions(vision, {
        baseOptions: { modelAssetPath, delegate: "GPU" }, runningMode: "VIDEO", numHands: 1
      });
    } catch (gpuError) {
      console.warn("GPU delegate unavailable; retrying with CPU.", gpuError);
      recognizer = await GestureRecognizer.createFromOptions(vision, {
        baseOptions: { modelAssetPath, delegate: "CPU" }, runningMode: "VIDEO", numHands: 1
      });
    }
    $("modelStatus").textContent = "Gesture model ready. Start the camera to try it.";
  } catch (error) {
    console.error(error);
    $("modelStatus").textContent = "Could not load the AI model. Check your internet connection and reload.";
  }
}

function speak(text) {
  if (!("speechSynthesis" in window)) {
    $("speechStatus").textContent = "Speech output is not supported in this browser.";
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = selectedLanguage();
  window.speechSynthesis.speak(utterance);
}

function renderGesture(name, score) {
  const message = messages[name] || "Gesture detected: " + name.replaceAll("_", " ");
  $("gestureResult").textContent = name.replaceAll("_", " ");
  $("messageResult").textContent = message;
  $("gestureChip").textContent = name.replaceAll("_", " ") + " • " + Math.round(score * 100) + "%";
  $("speakGesture").disabled = false;
  if (name !== lastSpokenGesture) lastSpokenGesture = name;
}

function predict() {
  if (!recognizer || !stream || video.readyState < 2) {
    rafId = requestAnimationFrame(predict);
    return;
  }
  if (video.currentTime !== lastVideoTime) {
    lastVideoTime = video.currentTime;
    try {
      const result = recognizer.recognizeForVideo(video, performance.now());
      if (result.gestures?.length && result.gestures[0].length) {
        const top = result.gestures[0][0];
        if (top.score >= 0.60 && messages[top.categoryName]) renderGesture(top.categoryName, top.score);
        else if (top.score >= 0.60) $("gestureChip").textContent = "Detected: " + top.categoryName.replaceAll("_", " ");
        else $("gestureChip").textContent = "Hold gesture steady";
      } else $("gestureChip").textContent = "No hand detected";
    } catch (error) {
      console.error("Gesture detection failed:", error);
      $("modelStatus").textContent = "Gesture detection stopped. Please stop and restart the camera.";
      stopCamera();
      return;
    }
  }
  rafId = requestAnimationFrame(predict);
}

async function startCamera() {
  if (!recognizer) {
    $("modelStatus").textContent = "Please wait for the AI model to finish loading.";
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    $("modelStatus").textContent = "Camera access is unavailable here. Open this site in Chrome over HTTPS and try again.";
    return;
  }
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } }, audio: false
    });
    video.srcObject = stream;
    await video.play();
    video.style.display = "block";
    $("videoPlaceholder").style.display = "none";
    $("cameraStatus").textContent = "Camera on";
    $("startCamera").disabled = true;
    $("stopCamera").disabled = false;
    predict();
  } catch (error) {
    console.error(error);
    $("modelStatus").textContent = "Camera access failed. Allow camera permission in your browser and use the deployed HTTPS site.";
    stopCamera();
  }
}

function stopCamera() {
  if (rafId) cancelAnimationFrame(rafId);
  rafId = null;
  if (stream) stream.getTracks().forEach(track => track.stop());
  stream = null;
  video.srcObject = null;
  video.style.display = "none";
  $("videoPlaceholder").style.display = "flex";
  $("cameraStatus").textContent = "Camera off";
  $("gestureChip").textContent = "Waiting for gesture";
  $("startCamera").disabled = false;
  $("stopCamera").disabled = true;
}

$("startCamera").addEventListener("click", startCamera);
$("stopCamera").addEventListener("click", stopCamera);
$("speakGesture").addEventListener("click", () => speak($("messageResult").textContent));
$("speakText").addEventListener("click", () => {
  const text = $("spokenText").value.trim();
  if (text) speak(text);
});
$("clearText").addEventListener("click", () => $("spokenText").value = "");

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition) {
  speechRecognition = new SpeechRecognition();
  speechRecognition.lang = selectedLanguage();
  speechRecognition.interimResults = true;
  speechRecognition.continuous = true;
  speechRecognition.onresult = (event) => {
    let transcript = "";
    for (let i = 0; i < event.results.length; i++) transcript += event.results[i][0].transcript;
    $("spokenText").value = transcript;
  };
  speechRecognition.onerror = (event) => $("speechStatus").textContent = "Speech input: " + event.error + ". You can type instead.";
  speechRecognition.onend = () => {
    $("startListening").disabled = false;
    $("stopListening").disabled = true;
    $("speechStatus").textContent = "Speech input stopped.";
  };
  $("startListening").addEventListener("click", () => {
    try {
      speechRecognition.lang = selectedLanguage();
      speechRecognition.start();
      $("startListening").disabled = true;
      $("stopListening").disabled = false;
      $("speechStatus").textContent = "Listening…";
    } catch (error) {
      $("speechStatus").textContent = "Already listening. Tap Stop before restarting.";
    }
  });
  $("stopListening").addEventListener("click", () => speechRecognition.stop());
} else {
  $("startListening").disabled = true;
  $("speechStatus").textContent = "Speech recognition is not supported in this browser. Type a message and use Read aloud.";
}
loadModel();
window.addEventListener("pagehide", stopCamera);