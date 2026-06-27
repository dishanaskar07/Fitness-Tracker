/**
 * PULSE.AI - Fitness Tracker Core Engine
 */

document.addEventListener('DOMContentLoaded', () => {
    // Navigation / Routing
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('main > section');
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const mainNav = document.getElementById('main-nav');

    // UI Interactive Themes
    const themeToggleBtn = document.getElementById('theme-toggle');
    
    // User Settings
    const userWeightInput = document.getElementById('user-weight');
    const dailyKcalGoalInput = document.getElementById('daily-kcal-goal');
    const voiceSettingsSelect = document.getElementById('voice-settings');
    const totalKcalHero = document.getElementById('total-kcal-burned-hero');

    // Exercise Selection
    const exerciseCards = document.querySelectorAll('.exercise-card');
    const selectExerciseButtons = document.querySelectorAll('.btn-select-exercise');
    
    // Workout Arena Controls
    const workoutArena = document.getElementById('workout-arena');
    const closeArenaBtn = document.getElementById('close-arena-btn');
    const activeExerciseTitle = document.getElementById('active-exercise-title');
    const activeExerciseBadge = document.getElementById('active-exercise-badge');
    const cameraLoader = document.getElementById('camera-loader');
    const webcamElement = document.getElementById('webcam');
    const canvasElement = document.getElementById('skeleton-canvas');
    const canvasCtx = canvasElement.getContext('2d');
    const coachMsg = document.getElementById('coach-msg');
    
    // HUD Metrics
    const sessionRepsVal = document.getElementById('session-reps');
    const sessionCaloriesVal = document.getElementById('session-calories');
    const sessionTimerVal = document.getElementById('session-timer');
    const sessionPaceVal = document.getElementById('session-pace');
    const poseAccuracyVal = document.getElementById('pose-accuracy-val');
    const formIndicatorDot = document.getElementById('form-indicator-dot');
    const diagnosticsLog = document.getElementById('diagnostics-log');
    const sessionCalorieRing = document.getElementById('session-calorie-ring');

    // Action Controls
    const btnPlayPause = document.getElementById('btn-play-pause');
    const btnStopSession = document.getElementById('btn-stop-session');
    const btnVoiceToggle = document.getElementById('btn-voice-toggle');
    const btnBeepToggle = document.getElementById('btn-beep-toggle');
    const btnScreenshot = document.getElementById('btn-screenshot');
    const btnFullscreen = document.getElementById('btn-fullscreen');

    // Summary Modal
    const summaryModal = document.getElementById('summary-modal');
    const btnCloseModal = document.getElementById('btn-close-modal');
    const modalExerciseName = document.getElementById('modal-exercise-name');
    const modalTotalReps = document.getElementById('modal-total-reps');
    const modalTotalCalories = document.getElementById('modal-total-calories');
    const modalDuration = document.getElementById('modal-duration');
    const modalScore = document.getElementById('modal-score');
    const modalCongratsMessage = document.getElementById('modal-congrats-message');

    // Goals & Dashboard Widgets
    const navGoalRing = document.getElementById('nav-goal-ring');
    const quickGoalPercent = document.getElementById('quick-goal-percent');
    const goalCalFraction = document.getElementById('goal-cal-fraction');
    const goalCalBar = document.getElementById('goal-cal-bar');
    const goalCalMessage = document.getElementById('goal-cal-message');
    const goalExFraction = document.getElementById('goal-ex-fraction');
    const goalExBar = document.getElementById('goal-ex-bar');
    const goalExMessage = document.getElementById('goal-ex-message');
    const historyTbody = document.getElementById('history-tbody');
    const btnClearHistory = document.getElementById('btn-clear-history');

    // BMI Calculator Widgets
    const bmiWeightInput = document.getElementById('bmi-weight');
    const bmiHeightInput = document.getElementById('bmi-height');
    const btnCalculateBmi = document.getElementById('btn-calculate-bmi');
    const bmiResultPanel = document.getElementById('bmi-result-panel');
    const bmiScoreVal = document.getElementById('bmi-score');
    const bmiLabelVal = document.getElementById('bmi-label');
    const bmiScaleMarker = document.getElementById('bmi-scale-marker');
    const bmiAdviceVal = document.getElementById('bmi-advice');

    // Water Intake Widgets
    const btnWaterMinus = document.getElementById('btn-water-minus');
    const btnWaterPlus = document.getElementById('btn-water-plus');
    const waterLoggedGlasses = document.getElementById('goal-water-glasses'); // wait, let's double check id in html
    const waterLoggedGlassesText = document.getElementById('water-logged-glasses');
    const waterLoggedMlText = document.getElementById('water-logged-ml');
    const waterFluid = document.getElementById('water-fluid');
    const waterPercentVal = document.getElementById('water-percent-val');
    const waterTipText = document.getElementById('water-tip');

    // Toast Notification Widget
    const toast = document.getElementById('toast-notification');
    const toastMsg = document.getElementById('toast-msg');

    // Global App State Variables
    let currentTheme = localStorage.getItem('pulse-theme') || 'dark';
    let userWeight = parseFloat(localStorage.getItem('pulse-weight')) || 70;
    let dailyKcalGoal = parseInt(localStorage.getItem('pulse-kcal-goal')) || 300;
    let voiceEnabled = localStorage.getItem('pulse-voice') !== 'disabled';
    let beepEnabled = localStorage.getItem('pulse-beep') !== 'disabled';
    
    let workoutHistory = JSON.parse(localStorage.getItem('pulse-history')) || [];
    let waterGlassesToday = parseInt(localStorage.getItem('pulse-water-glasses')) || 0;
    let lastWaterLogDate = localStorage.getItem('pulse-water-date') || '';
    
    let activeSession = {
        isActive: false,
        isPaused: false,
        exerciseType: '',
        reps: 0,
        calories: 0.0,
        startTime: null,
        durationSeconds: 0,
        activeDurationSeconds: 0,
        timerInterval: null,
        met: 5.0,
        postureScore: 100, // starting score
        totalFrames: 0,
        correctFrames: 0,
        postureViolationCount: 0
    };

    // Exercise Tracking State Variables
    let exerciseState = {
        stage: 'up', // up/down states for tracking
        reps: 0,
        holdStartTime: null,
        totalHoldDuration: 0,
        lastJumpY: 0,
        jumpBaselineY: 0,
        jumpHistory: [],
        wristMovementHistory: []
    };

    let chartInstance = null;
    let cameraInstance = null;
    let mpPose = null;
    let modelLoaded = false;
    let lastVoiceTime = 0;

    // Water Intake Tips Array
    const waterTips = [
        "Hydration boosts metabolism and workout performance!",
        "Drink a glass of water first thing in the morning to awaken your systems.",
        "Feeling tired? Mild dehydration is a leading cause of daytime fatigue.",
        "Drink water 30 minutes before meals to aid digestion and weight control.",
        "Keep a bottle near your workout space. Small sips count!",
        "Water supports your joint lubrication and muscle recovery speeds."
    ];

    // MET Coefficients per exercise type
    const MET_VALS = {
        pushups: 8.0,
        squats: 5.0,
        plank: 3.0,
        jumping_jacks: 8.0,
        skipping: 10.0
    };

    const EXERCISE_NAMES = {
        pushups: 'Push-ups',
        squats: 'Squats',
        plank: 'Plank',
        jumping_jacks: 'Jumping Jacks',
        skipping: 'Skipping'
    };

    /* =========================================================================
     * INITS AND CORE LOGIC
     * ========================================================================= */
    
    // Set initial themes and fields
    document.documentElement.setAttribute('data-theme', currentTheme);
    updateThemeIcon();
    
    userWeightInput.value = userWeight;
    dailyKcalGoalInput.value = dailyKcalGoal;
    voiceSettingsSelect.value = voiceEnabled ? 'enabled' : 'disabled';
    
    // Check if new day for water tracker
    const todayStr = new Date().toDateString();
    if (lastWaterLogDate !== todayStr) {
        waterGlassesToday = 0;
        localStorage.setItem('pulse-water-glasses', 0);
        localStorage.setItem('pulse-water-date', todayStr);
    }
    
    updateWaterUI();
    updateDashboard();
    updateHistoryTable();
    initChart();
    
    // Register event listeners
    themeToggleBtn.addEventListener('click', toggleTheme);
    userWeightInput.addEventListener('change', saveSettings);
    dailyKcalGoalInput.addEventListener('change', saveSettings);
    voiceSettingsSelect.addEventListener('change', saveSettings);
    
    // Mobile Nav Toggle
    mobileMenuToggle.addEventListener('click', () => {
        mainNav.classList.toggle('active');
    });

    // Close mobile nav when link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            mainNav.classList.remove('active');
        });
    });

    // Navigation routing
    window.addEventListener('hashchange', handleRouting);
    handleRouting(); // Initial call

    // Set CTA link behaviors
    document.getElementById('cta-start-workout').addEventListener('click', (e) => {
        e.preventDefault();
        navigateToSection('exercises');
    });

    // Exercise Cards
    selectExerciseButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const exerciseType = e.target.getAttribute('data-exercise');
            openWorkoutArena(exerciseType);
        });
    });

    closeArenaBtn.addEventListener('click', closeWorkoutArena);
    
    // Sound Toggles inside Arena
    btnVoiceToggle.addEventListener('click', () => {
        voiceEnabled = !voiceEnabled;
        localStorage.setItem('pulse-voice', voiceEnabled ? 'enabled' : 'disabled');
        btnVoiceToggle.classList.toggle('active', voiceEnabled);
        showToast(voiceEnabled ? 'Voice coach enabled' : 'Voice coach muted');
    });
    
    btnBeepToggle.addEventListener('click', () => {
        beepEnabled = !beepEnabled;
        localStorage.setItem('pulse-beep', beepEnabled ? 'enabled' : 'disabled');
        btnBeepToggle.classList.toggle('active', beepEnabled);
        showToast(beepEnabled ? 'Completion sounds enabled' : 'Completion sounds muted');
    });

    // Active toggles style syncing
    btnVoiceToggle.classList.toggle('active', voiceEnabled);
    btnBeepToggle.classList.toggle('active', beepEnabled);

    // Workout actions
    btnPlayPause.addEventListener('click', toggleWorkoutSession);
    btnStopSession.addEventListener('click', finishWorkoutSession);
    btnScreenshot.addEventListener('click', triggerScreenshot);
    btnFullscreen.addEventListener('click', toggleFullscreen);

    // Summary Modal close
    btnCloseModal.addEventListener('click', () => {
        summaryModal.classList.remove('active');
    });

    // BMI Calculator
    btnCalculateBmi.addEventListener('click', calculateBMI);

    // Water Intake Controls
    btnWaterPlus.addEventListener('click', () => adjustWater(1));
    btnWaterMinus.addEventListener('click', () => adjustWater(-1));

    // Clear History Button
    btnClearHistory.addEventListener('click', clearHistory);

    /* =========================================================================
     * NAVIGATION ROUTING & HELPERS
     * ========================================================================= */
    function handleRouting() {
        const hash = window.location.hash || '#home';
        navigateToSection(hash.substring(1));
    }

    function navigateToSection(sectionId) {
        // Deactivate all sections
        sections.forEach(sec => sec.classList.remove('active-section'));
        navLinks.forEach(link => link.classList.remove('active'));

        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.classList.add('active-section');
            const correspondingLink = document.getElementById(`nav-${sectionId}`);
            if (correspondingLink) {
                correspondingLink.classList.add('active');
            }
        }
        
        // If they click away while workout is running, warn or close it
        if (sectionId !== 'exercises' && activeSession.isActive) {
            // Close arena and release camera
            closeWorkoutArena();
        }
    }

    /* =========================================================================
     * THEMING CONFIGURATION
     * ========================================================================= */
    function toggleTheme() {
        currentTheme = (currentTheme === 'dark') ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', currentTheme);
        localStorage.setItem('pulse-theme', currentTheme);
        updateThemeIcon();
        if (chartInstance) {
            initChart(); // redraw chart with new colors
        }
    }

    function updateThemeIcon() {
        const icon = themeToggleBtn.querySelector('i');
        if (currentTheme === 'dark') {
            icon.className = 'fa-solid fa-sun';
        } else {
            icon.className = 'fa-solid fa-moon';
        }
    }

    /* =========================================================================
     * PROFILE AND CONFIG PERSISTENCE
     * ========================================================================= */
    function saveSettings() {
        userWeight = parseFloat(userWeightInput.value) || 70;
        dailyKcalGoal = parseInt(dailyKcalGoalInput.value) || 300;
        voiceEnabled = voiceSettingsSelect.value === 'enabled';
        
        localStorage.setItem('pulse-weight', userWeight);
        localStorage.setItem('pulse-kcal-goal', dailyKcalGoal);
        localStorage.setItem('pulse-voice', voiceEnabled ? 'enabled' : 'disabled');
        
        showToast('Settings saved successfully!');
        updateDashboard();
    }

    /* =========================================================================
     * VOICE AND SOUND ENGINE (WEB AUDIO / SPEECH API)
     * ========================================================================= */
    function playBeep() {
        if (!beepEnabled) return;
        try {
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(650, audioCtx.currentTime); // high tone
            gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
            
            oscillator.start();
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
            oscillator.stop(audioCtx.currentTime + 0.15);
        } catch (e) {
            console.error('Audio synthesizer error: ', e);
        }
    }

    function playSuccessBeep() {
        if (!beepEnabled) return;
        try {
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const time = audioCtx.currentTime;
            
            const osc1 = audioCtx.createOscillator();
            const osc2 = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            
            osc1.connect(gainNode);
            osc2.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            
            osc1.type = 'triangle';
            osc2.type = 'sine';
            
            osc1.frequency.setValueAtTime(523.25, time); // C5
            osc1.frequency.setValueAtTime(659.25, time + 0.1); // E5
            osc1.frequency.setValueAtTime(783.99, time + 0.2); // G5
            
            osc2.frequency.setValueAtTime(1046.50, time + 0.2); // C6
            
            gainNode.gain.setValueAtTime(0.15, time);
            gainNode.gain.exponentialRampToValueAtTime(0.01, time + 0.4);
            
            osc1.start(time);
            osc2.start(time + 0.2);
            osc1.stop(time + 0.4);
            osc2.stop(time + 0.4);
        } catch (e) {
            console.error(e);
        }
    }

    function speakAlert(message) {
        if (!voiceEnabled) return;
        // Limit announcements to once every 2.5 seconds to avoid backlog overlay
        const now = Date.now();
        if (now - lastVoiceTime < 2500) return;
        
        lastVoiceTime = now;
        try {
            window.speechSynthesis.cancel(); // clear queue
            const speech = new SpeechSynthesisUtterance(message);
            speech.volume = 1;
            speech.rate = 1.05;
            speech.pitch = 1.0;
            window.speechSynthesis.speak(speech);
            
            // show overlay notification
            const vi = document.getElementById('voice-indicator');
            const vt = document.getElementById('voice-text');
            vt.textContent = message;
            vi.classList.add('active');
            
            setTimeout(() => {
                vi.classList.remove('active');
            }, 2500);
        } catch (e) {
            console.error('Speech engine failed: ', e);
        }
    }

    /* =========================================================================
     * MEDIAPIPE AI MODEL PIPELINE
     * ========================================================================= */
    async function loadPoseModel() {
        if (modelLoaded) return true;
        
        try {
            mpPose = new Pose({
                locateFile: (file) => {
                    return `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`;
                }
            });

            mpPose.setOptions({
                modelComplexity: 1,
                smoothLandmarks: true,
                enableSegmentation: false,
                minDetectionConfidence: 0.5,
                minTrackingConfidence: 0.5
            });

            mpPose.onResults(onPoseResults);
            modelLoaded = true;
            return true;
        } catch (err) {
            console.error("MediaPipe initialization failure: ", err);
            logDiagnostic('Failed to load AI Pose model. Please check internet connection.', 'warning');
            return false;
        }
    }

    async function startCamera() {
        cameraLoader.style.display = 'flex';
        logDiagnostic('Accessing camera sensor...', 'info');

        try {
            const hasModel = await loadPoseModel();
            if (!hasModel) throw new Error("Model failed loading");

            const stream = await navigator.mediaDevices.getUserMedia({
                video: { width: 640, height: 480, facingMode: 'user' }
            });
            webcamElement.srcObject = stream;
            webcamElement.play();

            cameraInstance = new Camera(webcamElement, {
                onFrame: async () => {
                    if (activeSession.isActive && !activeSession.isPaused) {
                        await mpPose.send({ image: webcamElement });
                    }
                },
                width: 640,
                height: 480
            });
            
            await cameraInstance.start();
            cameraLoader.style.display = 'none';
            btnPlayPause.disabled = false;
            btnStopSession.disabled = false;
            btnScreenshot.disabled = false;
            btnFullscreen.disabled = false;
            logDiagnostic('Camera system ready. Press Start Workout.', 'success');
            speakAlert("Camera is ready! Please position yourself and press start.");
        } catch (error) {
            console.error("Camera access failed: ", error);
            cameraLoader.innerHTML = `<i class="fa-solid fa-triangle-exclamation" style="font-size:3rem; color:var(--danger)"></i>
                                      <p style="margin-top:10px;">Camera access denied. Please grant webcam permissions and refresh the page.</p>`;
            logDiagnostic('Camera error. Access was denied or unavailable.', 'warning');
        }
    }

    function stopCamera() {
        if (cameraInstance) {
            try {
                cameraInstance.stop();
            } catch (e) {
                console.warn("Error stopping camera loop:", e);
            }
            cameraInstance = null;
        }
        if (webcamElement.srcObject) {
            webcamElement.srcObject.getTracks().forEach(track => track.stop());
            webcamElement.srcObject = null;
        }
        btnPlayPause.disabled = true;
        btnStopSession.disabled = true;
        btnScreenshot.disabled = true;
        btnFullscreen.disabled = true;
    }

    /* =========================================================================
     * MATHEMATICAL ANGLE CALCULATOR
     * ========================================================================= */
    function calculateAngle(a, b, c) {
        // Calculate angle of joint b between links ba and bc
        const radians = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
        let angle = Math.abs(radians * 180.0 / Math.PI);
        if (angle > 180.0) {
            angle = 360.0 - angle;
        }
        return angle;
    }

    /* =========================================================================
     * EXERCISE DETECTORS & STATE MACHINES
     * ========================================================================= */
    function processExerciseMetrics(landmarks) {
        activeSession.totalFrames++;
        const exercise = activeSession.exerciseType;
        
        // Landmark reference shorthand
        // MediaPipe Pose landmarks list: 11 left-shoulder, 12 right-shoulder, 13 l-elbow, 14 r-elbow,
        // 15 l-wrist, 16 r-wrist, 23 l-hip, 24 r-hip, 25 l-knee, 26 r-knee, 27 l-ankle, 28 r-ankle.
        const ls = landmarks[11];
        const rs = landmarks[12];
        const le = landmarks[13];
        const re = landmarks[14];
        const lw = landmarks[15];
        const rw = landmarks[16];
        const lh = landmarks[23];
        const rh = landmarks[24];
        const lk = landmarks[25];
        const rk = landmarks[26];
        const la = landmarks[27];
        const ra = landmarks[28];

        // Check overall tracking accuracy (visibility score)
        const trackerConfidence = (ls.visibility + rs.visibility + lh.visibility + rh.visibility) / 4;
        poseAccuracyVal.textContent = Math.round(trackerConfidence * 100) + "%";

        // Pre-requisite validation: ensure the required joints are reasonably visible
        if (trackerConfidence < 0.45) {
            logDiagnostic("Low tracking confidence. Adjust position.", "warning");
            updateFormFeedback("Reposition Yourself", false);
            return;
        }

        // Set visual indicator dot to green
        formIndicatorDot.className = 'status-indicator-dot active';

        // 1. PUSH-UPS
        if (exercise === 'pushups') {
            const leftElbowAngle = calculateAngle(ls, le, lw);
            const rightElbowAngle = calculateAngle(rs, re, rw);
            const avgElbowAngle = (leftElbowAngle + rightElbowAngle) / 2;

            // Posture Form check: Back alignment (Shoulder - Hip - Knee)
            const leftBackAngle = calculateAngle(ls, lh, lk);
            const rightBackAngle = calculateAngle(rs, rh, rk);
            const avgBackAngle = (leftBackAngle + rightBackAngle) / 2;

            const isBackStraight = avgBackAngle >= 162 && avgBackAngle <= 198;
            if (!isBackStraight) {
                logDiagnostic("Warning: Straighten your back!", "warning");
                updateFormFeedback("Straighten Your Back", false);
                activeSession.postureViolationCount++;
            } else {
                updateFormFeedback("Good Form", true);
                activeSession.correctFrames++;
            }

            // State logic for push-up counting
            if (avgElbowAngle <= 95) {
                if (exerciseState.stage !== 'down') {
                    exerciseState.stage = 'down';
                    logDiagnostic('Deep push-up reached.', 'info');
                }
            } else if (avgElbowAngle >= 155) {
                if (exerciseState.stage === 'down') {
                    exerciseState.stage = 'up';
                    incrementRepCount();
                    logDiagnostic('Push-up repetition completed!', 'success');
                }
            } else if (exerciseState.stage === 'up' && avgElbowAngle < 125) {
                updateFormFeedback("Go Lower", false);
            }
        }
        
        // 2. SQUATS
        else if (exercise === 'squats') {
            const leftKneeAngle = calculateAngle(lh, lk, la);
            const rightKneeAngle = calculateAngle(rh, rk, ra);
            const avgKneeAngle = (leftKneeAngle + rightKneeAngle) / 2;

            // Form diagnostics: Check if torso is upright (Shoulder - Hip - Knee)
            const leftTorsoAngle = calculateAngle(ls, lh, lk);
            const rightTorsoAngle = calculateAngle(rs, rh, rk);
            const avgTorsoAngle = (leftTorsoAngle + rightTorsoAngle) / 2;

            const isTorsoGood = avgTorsoAngle >= 140; // Avoid excessive leaning forward
            if (!isTorsoGood) {
                logDiagnostic("Form Alert: Keep chest up!", "warning");
                updateFormFeedback("Keep Chest Up", false);
                activeSession.postureViolationCount++;
            } else {
                updateFormFeedback("Good Form", true);
                activeSession.correctFrames++;
            }

            // State logic for squat counting
            if (avgKneeAngle <= 105) {
                if (exerciseState.stage !== 'down') {
                    exerciseState.stage = 'down';
                    logDiagnostic('Squat depth reached.', 'info');
                }
            } else if (avgKneeAngle >= 165) {
                if (exerciseState.stage === 'down') {
                    exerciseState.stage = 'up';
                    incrementRepCount();
                    logDiagnostic('Squat repetition completed!', 'success');
                }
            } else if (exerciseState.stage === 'up' && avgKneeAngle < 135) {
                updateFormFeedback("Go Lower", false);
            }
        }
        
        // 3. PLANK
        else if (exercise === 'plank') {
            // Plank is duration-based, we measure time spent in correct posture
            // Elbows should be bent roughly around 90 degrees
            const leftElbowAngle = calculateAngle(ls, le, lw);
            const rightElbowAngle = calculateAngle(rs, re, rw);
            const avgElbowAngle = (leftElbowAngle + rightElbowAngle) / 2;

            // Body line must be straight (Shoulder - Hip - Ankle)
            const leftBackAngle = calculateAngle(ls, lh, la);
            const rightBackAngle = calculateAngle(rs, rh, ra);
            const avgBackAngle = (leftBackAngle + rightBackAngle) / 2;

            const isBackStraight = avgBackAngle >= 165 && avgBackAngle <= 195;
            const isPlankPostureCorrect = isBackStraight && avgElbowAngle >= 70 && avgElbowAngle <= 110;

            if (isPlankPostureCorrect) {
                updateFormFeedback("Good Hold", true);
                activeSession.correctFrames++;

                if (!exerciseState.holdStartTime) {
                    exerciseState.holdStartTime = Date.now();
                } else {
                    const duration = Math.floor((Date.now() - exerciseState.holdStartTime) / 1000);
                    if (duration > exerciseState.totalHoldDuration) {
                        exerciseState.totalHoldDuration = duration;
                        // For plank, reps count represent total hold seconds
                        sessionRepsVal.textContent = duration;
                        activeSession.reps = duration;
                        
                        // play short tone every 5 seconds of plank hold
                        if (duration > 0 && duration % 5 === 0 && duration !== exerciseState.reps) {
                            playBeep();
                        }
                    }
                }
            } else {
                // Form failure warning
                exerciseState.holdStartTime = null; // stop duration clock
                activeSession.postureViolationCount++;

                if (!isBackStraight) {
                    logDiagnostic("Plank Alert: Straighten your back!", "warning");
                    updateFormFeedback("Straighten Your Back", false);
                } else {
                    logDiagnostic("Plank Alert: Adjust elbow positions", "warning");
                    updateFormFeedback("Fix Elbow Placement", false);
                }
            }
        }
        
        // 4. JUMPING JACKS
        else if (exercise === 'jumping_jacks') {
            // Check arm positions (wrists relative to shoulder height)
            const armsRaised = (lw.y < ls.y) && (rw.y < rs.y);
            
            // Check leg spread (ankle width relative to shoulder width)
            const shoulderWidth = Math.abs(ls.x - rs.x);
            const ankleWidth = Math.abs(la.x - ra.x);
            const legsWide = ankleWidth > (shoulderWidth * 1.5);
            const legsClosed = ankleWidth < (shoulderWidth * 0.95);

            // Form validation
            updateFormFeedback("Keep Going!", true);
            activeSession.correctFrames++;

            if (armsRaised && legsWide) {
                if (exerciseState.stage !== 'out') {
                    exerciseState.stage = 'out';
                    logDiagnostic('Arms up, feet apart.', 'info');
                }
            } else if (!armsRaised && legsClosed) {
                if (exerciseState.stage === 'out') {
                    exerciseState.stage = 'in';
                    incrementRepCount();
                    logDiagnostic('Jumping jack repetition completed!', 'success');
                }
            }
        }
        
        // 5. SKIPPING (SIMULATED)
        else if (exercise === 'skipping') {
            // Track height of hip centerline (average of left/right hips)
            const currentHipY = (lh.y + rh.y) / 2;
            
            // Push current Y into jumping history
            exerciseState.jumpHistory.push(currentHipY);
            if (exerciseState.jumpHistory.length > 20) {
                exerciseState.jumpHistory.shift();
            }

            // Calculate moving baseline
            const sum = exerciseState.jumpHistory.reduce((a, b) => a + b, 0);
            const avgY = sum / exerciseState.jumpHistory.length;

            // Tracking velocity values
            const movementAmp = currentHipY - avgY; // positive indicates going down (jumping up decreases Y)

            // Wrist motion check (ensure hands are moving to simulate rope spinning)
            const currentWristY = (lw.y + rw.y) / 2;
            exerciseState.wristMovementHistory.push(currentWristY);
            if (exerciseState.wristMovementHistory.length > 15) {
                exerciseState.wristMovementHistory.shift();
            }

            let wristDelta = 0;
            if (exerciseState.wristMovementHistory.length > 1) {
                const maxW = Math.max(...exerciseState.wristMovementHistory);
                const minW = Math.min(...exerciseState.wristMovementHistory);
                wristDelta = maxW - minW;
            }

            updateFormFeedback("Skip Faster", wristDelta > 0.03);

            // Peak jump detection
            // When hip is significantly higher than baseline (lower Y coordinate)
            // A threshold of 0.02 normalized height indicates a vertical hop
            if (movementAmp < -0.022) {
                if (exerciseState.stage !== 'up') {
                    exerciseState.stage = 'up';
                }
            } else if (movementAmp > 0.01) {
                if (exerciseState.stage === 'up') {
                    exerciseState.stage = 'down';
                    // Verify wrist movements occurred during jump sequence
                    if (wristDelta > 0.02) {
                        incrementRepCount();
                        logDiagnostic('Simulated rope skip counted!', 'success');
                        activeSession.correctFrames++;
                    } else {
                        logDiagnostic('Jump detected, but wrist rotation not registered.', 'warning');
                        speakAlert("Move your wrists to turn the rope.");
                        activeSession.postureViolationCount++;
                    }
                }
            }
        }
    }

    function incrementRepCount() {
        activeSession.reps++;
        sessionRepsVal.textContent = activeSession.reps;
        
        // Pulse animation effect on the card counter
        sessionRepsVal.classList.add('pulse-glow');
        setTimeout(() => {
            sessionRepsVal.classList.remove('pulse-glow');
        }, 300);

        playBeep();
        speakRepNotification(activeSession.reps);
    }

    function speakRepNotification(repCount) {
        if (!voiceEnabled) return;
        
        if (repCount % 5 === 0) {
            speakAlert(`${repCount} reps complete. Keep going!`);
        }
    }

    function updateFormFeedback(msg, isSuccess) {
        coachMsg.textContent = msg;
        const parent = coachMsg.closest('.coach-feedback-bubble');
        if (isSuccess) {
            parent.style.borderColor = 'var(--accent)';
            parent.querySelector('.feedback-icon i').className = 'fa-solid fa-circle-check text-accent';
        } else {
            parent.style.borderColor = 'var(--warning)';
            parent.querySelector('.feedback-icon i').className = 'fa-solid fa-triangle-exclamation text-accent';
            speakAlert(msg);
        }
    }

    function logDiagnostic(text, type) {
        const entry = document.createElement('p');
        entry.className = `diagnostic-entry ${type}`;
        
        let iconHtml = '';
        if (type === 'warning') iconHtml = '<i class="fa-solid fa-triangle-exclamation"></i>';
        else if (type === 'success') iconHtml = '<i class="fa-solid fa-circle-check"></i>';
        else iconHtml = '<i class="fa-solid fa-circle-info"></i>';

        entry.innerHTML = `${iconHtml} ${text}`;
        diagnosticsLog.appendChild(entry);
        
        // limit diagnostic records to 15 entries
        while (diagnosticsLog.children.length > 15) {
            diagnosticsLog.removeChild(diagnosticsLog.firstChild);
        }
        diagnosticsLog.scrollTop = diagnosticsLog.scrollHeight;
    }

    /* =========================================================================
     * DRAW LANDMARKS & SKELETON ON OVERLAY CANVAS
     * ========================================================================= */
    function onPoseResults(results) {
        if (!activeSession.isActive || activeSession.isPaused) return;

        // Clear canvas
        canvasCtx.save();
        canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);

        // Draw video capture frame to background if webcam element is playing
        // (Since the camera uses a mirror layout, we draw the camera mirror stream and overlay landmarks)
        // Wait, the canvas already mirrors using CSS transform, so we just map points directly
        
        if (results.poseLandmarks) {
            // Draw connector lines (using standard MediaPipe style lines)
            drawConnectors(results.poseLandmarks);
            
            // Draw node joints
            drawJoints(results.poseLandmarks);

            // Execute Exercise Algorithms
            processExerciseMetrics(results.poseLandmarks);
        } else {
            formIndicatorDot.className = 'status-indicator-dot inactive';
            updateFormFeedback("Calibrating... Stand in Frame", false);
        }

        canvasCtx.restore();
    }

    function drawConnectors(landmarks) {
        // We only draw major links to keep client rendering lightweight
        const connections = [
            [11, 12], // shoulders
            [11, 13], [13, 15], // left arm
            [12, 14], [14, 16], // right arm
            [11, 23], [12, 24], // trunk sides
            [23, 24], // pelvis
            [23, 25], [25, 27], // left leg
            [24, 26], [26, 28]  // right leg
        ];

        canvasCtx.lineWidth = 4;
        canvasCtx.strokeStyle = 'rgba(255, 255, 255, 0.4)';

        connections.forEach(([p1, p2]) => {
            const pt1 = landmarks[p1];
            const pt2 = landmarks[p2];

            if (pt1 && pt2 && pt1.visibility > 0.4 && pt2.visibility > 0.4) {
                canvasCtx.beginPath();
                canvasCtx.moveTo(pt1.x * canvasElement.width, pt1.y * canvasElement.height);
                canvasCtx.lineTo(pt2.x * canvasElement.width, pt2.y * canvasElement.height);
                canvasCtx.stroke();
            }
        });
    }

    function drawJoints(landmarks) {
        const trackedJoints = [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];
        
        trackedJoints.forEach(index => {
            const pt = landmarks[index];
            if (pt && pt.visibility > 0.4) {
                // Highlight point
                canvasCtx.beginPath();
                canvasCtx.arc(pt.x * canvasElement.width, pt.y * canvasElement.height, 6, 0, 2 * Math.PI);
                
                // Color node neon green if joint visibility is excellent, else yellow
                canvasCtx.fillStyle = pt.visibility > 0.7 ? '#39ff14' : '#ffcc00';
                canvasCtx.fill();
                
                // Outer ring glow
                canvasCtx.beginPath();
                canvasCtx.arc(pt.x * canvasElement.width, pt.y * canvasElement.height, 10, 0, 2 * Math.PI);
                canvasCtx.strokeStyle = 'rgba(57, 255, 20, 0.25)';
                canvasCtx.lineWidth = 2;
                canvasCtx.stroke();
            }
        });
    }

    /* =========================================================================
     * WORKOUT ARENA FLOW CONTROL
     * ========================================================================= */
    function openWorkoutArena(exerciseType) {
        // Reset old variables
        exerciseState.stage = 'up';
        exerciseState.reps = 0;
        exerciseState.holdStartTime = null;
        exerciseState.totalHoldDuration = 0;
        exerciseState.jumpHistory = [];
        exerciseState.wristMovementHistory = [];

        activeSession.isActive = false;
        activeSession.isPaused = false;
        activeSession.exerciseType = exerciseType;
        activeSession.reps = 0;
        activeSession.calories = 0.0;
        activeSession.startTime = null;
        activeSession.durationSeconds = 0;
        activeSession.activeDurationSeconds = 0;
        activeSession.postureScore = 100;
        activeSession.totalFrames = 0;
        activeSession.correctFrames = 0;
        activeSession.postureViolationCount = 0;

        // Reset HUD view
        sessionRepsVal.textContent = '0';
        sessionCaloriesVal.textContent = '0.0';
        sessionTimerVal.textContent = '00:00';
        sessionPaceVal.textContent = '0.0';
        poseAccuracyVal.textContent = '0%';
        updateCalorieRing(0);

        // Update titles
        activeExerciseTitle.textContent = EXERCISE_NAMES[exerciseType];
        activeExerciseBadge.textContent = "MET: " + MET_VALS[exerciseType];
        activeSession.met = MET_VALS[exerciseType];

        // Clear diagnostic log
        diagnosticsLog.innerHTML = '';
        logDiagnostic('Arena initialized. Ready to launch camera...', 'info');

        // Reveal arena block
        workoutArena.classList.remove('collapsed');
        
        // Scroll arena into focus
        workoutArena.scrollIntoView({ behavior: 'smooth', block: 'start' });

        // Set dimensions for canvas to align match overlay aspect ratio
        canvasElement.width = 640;
        canvasElement.height = 480;

        // Turn on camera streams
        startCamera();
    }

    function closeWorkoutArena() {
        if (activeSession.isActive) {
            const leave = confirm("A workout session is currently active. Are you sure you want to stop it and discard progress?");
            if (!leave) return;
        }

        // Halt timer
        clearInterval(activeSession.timerInterval);

        // Discard session states
        activeSession.isActive = false;
        
        // Stop Camera feed
        stopCamera();

        // Close Arena panel
        workoutArena.classList.add('collapsed');
        btnPlayPause.innerHTML = '<i class="fa-solid fa-play"></i> Start Workout';
        btnPlayPause.className = 'btn btn-primary';

        logDiagnostic('Workout session discarded.', 'info');
    }

    function toggleWorkoutSession() {
        if (!activeSession.isActive) {
            // Initiate voice countdown sequence
            startSessionCountdown();
        } else {
            // Toggle pause mode
            if (activeSession.isPaused) {
                // Resume
                activeSession.isPaused = false;
                btnPlayPause.innerHTML = '<i class="fa-solid fa-pause"></i> Pause';
                btnPlayPause.className = 'btn btn-secondary';
                logDiagnostic('Workout session resumed.', 'success');
                speakAlert("Resumed. Keep pushing!");
            } else {
                // Pause
                activeSession.isPaused = true;
                btnPlayPause.innerHTML = '<i class="fa-solid fa-play"></i> Resume';
                btnPlayPause.className = 'btn btn-primary';
                logDiagnostic('Workout session paused.', 'warning');
                speakAlert("Workout paused.");
            }
        }
    }

    function startSessionCountdown() {
        btnPlayPause.disabled = true;
        
        let countdown = 3;
        speakAlert("Ready? Three...");
        logDiagnostic("Starting in 3...", "info");

        // Canvas overlay countdown text
        const countdownTimer = setInterval(() => {
            countdown--;
            if (countdown === 2) {
                speakAlert("Two...");
                logDiagnostic("Starting in 2...", "info");
            } else if (countdown === 1) {
                speakAlert("One...");
                logDiagnostic("Starting in 1...", "info");
            } else if (countdown === 0) {
                clearInterval(countdownTimer);
                speakAlert("Start!");
                logDiagnostic("Workout session started!", "success");
                
                // Launch actual workout
                startWorkoutSession();
            }
        }, 1000);
    }

    function startWorkoutSession() {
        activeSession.isActive = true;
        activeSession.isPaused = false;
        activeSession.startTime = Date.now();
        activeSession.durationSeconds = 0;
        activeSession.activeDurationSeconds = 0;
        
        btnPlayPause.disabled = false;
        btnPlayPause.innerHTML = '<i class="fa-solid fa-pause"></i> Pause';
        btnPlayPause.className = 'btn btn-secondary';

        // Clear diagnostic screen
        diagnosticsLog.innerHTML = '';
        logDiagnostic('Session is recording.', 'success');

        // Start active clock interval
        activeSession.timerInterval = setInterval(updateWorkoutTimer, 1000);
    }

    function updateWorkoutTimer() {
        if (activeSession.isPaused) return;

        activeSession.durationSeconds++;
        activeSession.activeDurationSeconds++;

        // Render clock
        const mins = Math.floor(activeSession.durationSeconds / 60);
        const secs = activeSession.durationSeconds % 60;
        sessionTimerVal.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

        // Calorie burn logic formula
        // Calories = MET * 3.5 * weightKg / 200 * (timeSeconds / 60)
        const met = activeSession.met;
        const weight = userWeight;
        const activeMins = activeSession.activeDurationSeconds / 60;
        const calculatedKcal = met * 3.5 * weight / 200 * activeMins;
        activeSession.calories = parseFloat(calculatedKcal.toFixed(1));
        
        sessionCaloriesVal.textContent = activeSession.calories.toFixed(1);

        // Update Pace (reps per min)
        if (activeSession.durationSeconds > 0) {
            const pace = (activeSession.reps / activeSession.durationSeconds) * 60;
            sessionPaceVal.textContent = pace.toFixed(1);
        }

        // Calorie goals circle progress
        const sessionProgressFraction = Math.min(activeSession.calories / dailyKcalGoal, 1);
        updateCalorieRing(sessionProgressFraction);
    }

    function updateCalorieRing(percent) {
        // stroke-dashoffset: 314.16 * (1 - percent)
        const offset = 314.16 * (1 - percent);
        sessionCalorieRing.style.strokeDashoffset = offset;
    }

    function finishWorkoutSession() {
        if (!activeSession.isActive) return;

        // Stop session states
        activeSession.isActive = false;
        clearInterval(activeSession.timerInterval);
        
        // Stop camera streams
        stopCamera();

        // Calculate performance score
        // score is direct percentage of correct frames relative to total tracked frames, adjusting for posture alerts
        let formScore = 100;
        if (activeSession.totalFrames > 0) {
            const formFraction = activeSession.correctFrames / activeSession.totalFrames;
            formScore = Math.round(formFraction * 100);
        }
        
        // Cap formScore range
        formScore = Math.max(Math.min(formScore, 100), 20);

        // Save session entry to Database (Local Storage)
        const newLog = {
            id: Date.now(),
            date: new Date().toLocaleDateString(),
            exercise: activeSession.exerciseType,
            exerciseName: EXERCISE_NAMES[activeSession.exerciseType],
            reps: activeSession.reps,
            calories: activeSession.calories,
            duration: sessionTimerVal.textContent,
            durationRawSeconds: activeSession.durationSeconds,
            score: formScore
        };

        workoutHistory.push(newLog);
        localStorage.setItem('pulse-history', JSON.stringify(workoutHistory));

        // Play victory beep
        playSuccessBeep();
        speakAlert(`Workout finished. You burned ${activeSession.calories} calories. Excellent job!`);

        // Close workout arena container
        workoutArena.classList.add('collapsed');
        btnPlayPause.innerHTML = '<i class="fa-solid fa-play"></i> Start Workout';
        btnPlayPause.className = 'btn btn-primary';

        // Update dashboard details
        updateDashboard();
        updateHistoryTable();
        refreshChart();

        // Show Summary Modal
        showWorkoutSummaryModal(newLog);
    }

    function showWorkoutSummaryModal(logData) {
        modalExerciseName.textContent = logData.exerciseName;
        modalTotalReps.textContent = logData.reps;
        modalTotalCalories.textContent = logData.calories.toFixed(1) + " kcal";
        modalDuration.textContent = logData.duration;
        modalScore.textContent = logData.score + "%";

        // Generate dynamic feedback message based on score
        if (logData.score >= 85) {
            modalCongratsMessage.textContent = "Elite performance! Your posture and movement patterns were highly consistent. Keep up the high level!";
        } else if (logData.score >= 65) {
            modalCongratsMessage.textContent = "Great job! A few form corrections were noted. Focus on keeping your back straight and hitting full ranges of motion.";
        } else {
            modalCongratsMessage.textContent = "Workout complete. Focus on form speed and core posture next time. Slower, cleaner movements are safer and burn more energy.";
        }

        summaryModal.classList.add('active');
    }

    /* =========================================================================
     * UTIL MECHANICS (SCREENSHOT / FULLSCREEN)
     * ========================================================================= */
    function triggerScreenshot() {
        if (!cameraInstance) return;
        
        logDiagnostic('Capturing session frame...', 'info');
        showToast('Capturing workout snapshot!');

        try {
            // Draw mirrored camera frame + overlay canvas together
            const captureCanvas = document.createElement('canvas');
            captureCanvas.width = canvasElement.width;
            captureCanvas.height = canvasElement.height;
            const captureCtx = captureCanvas.getContext('2d');

            // Draw mirrored webcam frame directly
            captureCtx.save();
            captureCtx.translate(captureCanvas.width, 0);
            captureCtx.scale(-1, 1);
            captureCtx.drawImage(webcamElement, 0, 0, captureCanvas.width, captureCanvas.height);
            captureCtx.restore();

            // Overlay the canvas skeleton frame (already mirrored via css, drawn coordinates match)
            captureCtx.drawImage(canvasElement, 0, 0);

            // Watermark logo to screenshot
            captureCtx.fillStyle = 'rgba(0, 0, 0, 0.6)';
            captureCtx.fillRect(15, 15, 120, 36);
            captureCtx.font = 'bold 12px "Outfit", sans-serif';
            captureCtx.fillStyle = '#39ff14';
            captureCtx.fillText('PULSE.AI WORKOUT', 25, 36);

            // Generate output data download URI
            const dataUrl = captureCanvas.toDataURL('image/png');
            const downloadLink = document.createElement('a');
            downloadLink.download = `pulse-session-${Date.now()}.png`;
            downloadLink.href = dataUrl;
            downloadLink.click();
            logDiagnostic('Snapshot generated and downloaded.', 'success');
        } catch (e) {
            console.error("Screenshot compile failure: ", e);
            logDiagnostic('Failed compiling screenshot capture.', 'warning');
        }
    }

    function toggleFullscreen() {
        const cameraBox = document.getElementById('camera-container');
        if (!document.fullscreenElement) {
            cameraBox.requestFullscreen().catch(err => {
                console.error(`Fullscreen request failed: ${err.message}`);
            });
        } else {
            document.exitFullscreen();
        }
    }

    /* =========================================================================
     * DASHBOARD AND PROGRESS METRICS
     * ========================================================================= */
    function updateDashboard() {
        // 1. Calculate today's values
        const todayStr = new Date().toLocaleDateString();
        const todaysLogs = workoutHistory.filter(log => log.date === todayStr);

        const totalKcalToday = todaysLogs.reduce((acc, log) => acc + log.calories, 0);
        const totalWorkoutsToday = todaysLogs.length;

        // Total historical calories burned
        const totalHistoricalKcal = workoutHistory.reduce((acc, log) => acc + log.calories, 0);
        totalKcalHero.textContent = Math.round(totalHistoricalKcal);

        // 2. Calorie targets logic
        goalCalFraction.textContent = `${Math.round(totalKcalToday)} / ${dailyKcalGoal} kcal`;
        const calPercentage = Math.min((totalKcalToday / dailyKcalGoal) * 100, 100);
        goalCalBar.style.width = `${calPercentage}%`;

        // Update navigation bar progress ring
        const navRingOffset = 87.96 * (1 - (calPercentage / 100));
        navGoalRing.style.strokeDashoffset = navRingOffset;
        quickGoalPercent.textContent = `${Math.round(calPercentage)}%`;

        if (calPercentage >= 100) {
            goalCalMessage.textContent = "Daily calorie target met! Sensational work.";
            goalCalMessage.className = 'goal-summary-text text-accent';
        } else {
            const remaining = dailyKcalGoal - Math.round(totalKcalToday);
            goalCalMessage.textContent = `Burn ${remaining} more kcal to reach your goal today.`;
            goalCalMessage.className = 'goal-summary-text';
        }

        // 3. Workout streaks target (Goal target: 3 sessions)
        const workoutGoalTarget = 3;
        goalExFraction.textContent = `${totalWorkoutsToday} / ${workoutGoalTarget} sessions`;
        const exPercentage = Math.min((totalWorkoutsToday / workoutGoalTarget) * 100, 100);
        goalExBar.style.width = `${exPercentage}%`;

        if (totalWorkoutsToday >= workoutGoalTarget) {
            goalExMessage.textContent = "You met your daily workout goal. Pure dedication!";
            goalExMessage.className = 'goal-summary-text text-accent';
        } else {
            const remainingEx = workoutGoalTarget - totalWorkoutsToday;
            goalExMessage.textContent = `Complete ${remainingEx} more workout session(s) today.`;
            goalExMessage.className = 'goal-summary-text';
        }
    }

    function updateHistoryTable() {
        historyTbody.innerHTML = '';

        if (workoutHistory.length === 0) {
            historyTbody.innerHTML = `<tr>
                <td colspan="7" class="empty-table-msg">No workout history logged. Select an exercise to start.</td>
            </tr>`;
            return;
        }

        // Display logs descending
        const logsToShow = [...workoutHistory].reverse();
        logsToShow.forEach(log => {
            const tr = document.createElement('tr');
            
            const scoreColor = log.score >= 80 ? '#39ff14' : log.score >= 60 ? '#ffcc00' : '#ff3b30';

            tr.innerHTML = `
                <td>${log.date}</td>
                <td><strong>${EXERCISE_NAMES[log.exercise] || log.exercise}</strong></td>
                <td>${log.reps}</td>
                <td>${log.calories.toFixed(1)} kcal</td>
                <td>${log.duration}</td>
                <td style="color:${scoreColor}; font-weight:700;">${log.score}%</td>
                <td>
                    <button class="btn-delete-log" data-id="${log.id}" title="Delete entry">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </td>
            `;

            // Delete handler
            tr.querySelector('.btn-delete-log').addEventListener('click', (e) => {
                const logId = parseInt(e.currentTarget.getAttribute('data-id'));
                deleteWorkoutLog(logId);
            });

            historyTbody.appendChild(tr);
        });
    }

    function deleteWorkoutLog(id) {
        if (!confirm("Are you sure you want to delete this workout log?")) return;
        
        workoutHistory = workoutHistory.filter(log => log.id !== id);
        localStorage.setItem('pulse-history', JSON.stringify(workoutHistory));
        showToast('Workout entry deleted.');
        
        updateDashboard();
        updateHistoryTable();
        refreshChart();
    }

    function clearHistory() {
        if (workoutHistory.length === 0) {
            showToast('History is already empty!');
            return;
        }

        if (confirm("WARNING: This will wipe out all historical sessions. Do you want to proceed?")) {
            workoutHistory = [];
            localStorage.removeItem('pulse-history');
            showToast('All workout logs cleared.');
            
            updateDashboard();
            updateHistoryTable();
            refreshChart();
        }
    }

    /* =========================================================================
     * VISUAL ANALYTICAL GRAPH (CHART.JS)
     * ========================================================================= */
    function initChart() {
        const ctx = document.getElementById('progress-chart').getContext('2d');
        
        // Grab values
        const last7Logs = workoutHistory.slice(-7);
        const dataLabels = last7Logs.map((log, i) => `${log.exerciseName} (${log.date.substring(0, 5)})`);
        const kcalValues = last7Logs.map(log => log.calories);
        
        // If empty, supply placeholder parameters to prevent empty graph error
        const chartLabels = dataLabels.length > 0 ? dataLabels : ['Start', 'Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6'];
        const chartData = kcalValues.length > 0 ? kcalValues : [0, 0, 0, 0, 0, 0, 0];

        const accentColor = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
        const textSecondaryColor = getComputedStyle(document.documentElement).getPropertyValue('--text-secondary').trim();

        if (chartInstance) {
            chartInstance.destroy();
        }

        chartInstance = new Chart(ctx, {
            type: 'line',
            data: {
                labels: chartLabels,
                datasets: [{
                    label: 'Calories Burned (kcal)',
                    data: chartData,
                    borderColor: accentColor || '#39ff14',
                    borderWidth: 3,
                    backgroundColor: 'rgba(57, 255, 20, 0.08)',
                    fill: true,
                    tension: 0.35,
                    pointBackgroundColor: '#ffffff',
                    pointBorderColor: accentColor || '#39ff14',
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    pointHoverRadius: 7
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: 'rgba(10, 11, 14, 0.95)',
                        titleColor: '#ffffff',
                        bodyColor: '#39ff14',
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        borderWidth: 1,
                        padding: 12,
                        bodyFont: {
                            family: "'Inter', sans-serif",
                            size: 13,
                            weight: 'bold'
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            display: false,
                            drawBorder: false
                        },
                        ticks: {
                            color: textSecondaryColor || '#9aa0b0',
                            font: {
                                family: "'Inter', sans-serif",
                                size: 10
                            }
                        }
                    },
                    y: {
                        grid: {
                            color: 'rgba(255, 255, 255, 0.04)',
                            drawBorder: false
                        },
                        ticks: {
                            color: textSecondaryColor || '#9aa0b0',
                            font: {
                                family: "'Inter', sans-serif",
                                size: 10
                            }
                        }
                    }
                }
            }
        });
    }

    function refreshChart() {
        if (!chartInstance) return;
        
        const last7Logs = workoutHistory.slice(-7);
        const dataLabels = last7Logs.map((log, i) => `${log.exerciseName} (${log.date.substring(0, 5)})`);
        const kcalValues = last7Logs.map(log => log.calories);
        
        chartInstance.data.labels = dataLabels.length > 0 ? dataLabels : ['Start', 'Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6'];
        chartInstance.data.datasets[0].data = kcalValues.length > 0 ? kcalValues : [0, 0, 0, 0, 0, 0, 0];
        
        // update dynamic colors in case theme was changed
        const accentColor = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
        chartInstance.data.datasets[0].borderColor = accentColor;
        chartInstance.data.datasets[0].pointBorderColor = accentColor;
        
        chartInstance.update();
    }

    /* =========================================================================
     * BMI DASHBOARD CALCULATOR
     * ========================================================================= */
    function calculateBMI() {
        const weight = parseFloat(bmiWeightInput.value);
        const height = parseFloat(bmiHeightInput.value) / 100; // cm to m

        if (!weight || !height || weight <= 0 || height <= 0) {
            showToast('Please enter valid height and weight values.');
            return;
        }

        const bmi = weight / (height * height);
        bmiScoreVal.textContent = bmi.toFixed(1);

        let label = '';
        let advice = '';
        let markerPosition = 0; // range 0 to 100 percent in style

        if (bmi < 18.5) {
            label = 'Underweight';
            advice = 'Your BMI indicates you are underweight. Consider speaking with a dietitian to plan balanced nutritional intake and strength training workouts.';
            markerPosition = (bmi / 18.5) * 25; // mapped in first 25% of bar
            markerPosition = Math.max(5, markerPosition);
        } else if (bmi >= 18.5 && bmi < 25) {
            label = 'Normal weight';
            advice = 'Fantastic! You are in a healthy body weight range. Maintain regular cardiorespiratory physical exercise and dynamic core training.';
            markerPosition = 25 + ((bmi - 18.5) / 6.5) * 25; // second 25%
        } else if (bmi >= 25 && bmi < 30) {
            label = 'Overweight';
            advice = 'Your BMI falls into the overweight category. Combine moderate intensity aerobic cardio workouts (like simulated skipping) with steady strength exercises.';
            markerPosition = 50 + ((bmi - 25) / 5) * 25; // third 25%
        } else {
            label = 'Obese';
            advice = 'Your BMI indicates obesity. Prioritize low-impact joint exercises (like squats and light walking) and consult a physician before scaling training intensity.';
            markerPosition = 75 + ((bmi - 30) / 10) * 25; // last 25%
            markerPosition = Math.min(95, markerPosition);
        }

        bmiLabelVal.textContent = label;
        bmiAdviceVal.textContent = advice;
        bmiScaleMarker.style.left = `${markerPosition}%`;
        bmiResultPanel.classList.add('active');

        // Play synth confirm sound
        playBeep();
        showToast(`BMI Calculated: ${bmi.toFixed(1)} (${label})`);
    }

    /* =========================================================================
     * WATER INTAKE TRACKER
     * ========================================================================= */
    function adjustWater(amount) {
        waterGlassesToday = Math.max(0, waterGlassesToday + amount);
        localStorage.setItem('pulse-water-glasses', waterGlassesToday);
        
        updateWaterUI();
        playBeep();
        
        if (amount > 0) {
            showToast('Water logged successfully!');
            // update tip bubble
            const randomTip = waterTips[Math.floor(Math.random() * waterTips.length)];
            waterTipText.textContent = randomTip;
        }
    }

    function updateWaterUI() {
        const glassesTarget = 10;
        const mlPerGlass = 250;
        
        const loggedMl = waterGlassesToday * mlPerGlass;
        const targetMl = glassesTarget * mlPerGlass;
        const percentage = Math.min((waterGlassesToday / glassesTarget) * 100, 100);

        waterLoggedGlassesText.textContent = `${waterGlassesToday} / ${glassesTarget}`;
        waterLoggedMlText.textContent = `${loggedMl} ml`;
        
        // update fluid heights
        waterFluid.style.height = `${percentage}%`;
        waterPercentVal.textContent = `${Math.round(percentage)}%`;

        if (percentage >= 100) {
            waterTipText.innerHTML = `<span class="text-accent"><i class="fa-solid fa-circle-check"></i> Hydration target achieved! Sensational.</span>`;
        }
    }

    /* =========================================================================
     * TOAST NOTIFICATION UTILITY
     * ========================================================================= */
    function showToast(message) {
        toastMsg.textContent = message;
        toast.classList.add('active');
        
        // Hide after 3 seconds
        setTimeout(() => {
            toast.classList.remove('active');
        }, 3000);
    }
});
