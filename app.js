// CivicMind AI - Core Web Dashboard Logic
// Simulates real-time sensor streams, RAG searches, policy predictions, and Gemini Agent logic loops

document.addEventListener('DOMContentLoaded', () => {
    // 1. Live Clock Utility
    function updateClock() {
        const timerEl = document.getElementById('live-timer');
        if (timerEl) {
            const now = new Date();
            const timeString = now.toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
            timerEl.textContent = timeString;
        }
    }
    setInterval(updateClock, 1000);
    updateClock();

    // 2. City Zone Data Model
    const cityZones = {
        downtown: {
            name: "Downtown Hub",
            safety: "92%",
            aqi: 48,
            aqiStatus: "Good",
            aqiClass: "good",
            traffic: 28,
            trafficStatus: "Low",
            trafficClass: "good",
            energy: 62,
            energyStatus: "Stable",
            energyClass: "normal",
            sentiment: 84,
            sentimentStatus: "Happy",
            sentimentClass: "good"
        },
        residential: {
            name: "Eco Valley",
            safety: "96%",
            aqi: 24,
            aqiStatus: "Excellent",
            aqiClass: "good",
            traffic: 12,
            trafficStatus: "Minimal",
            trafficClass: "good",
            energy: 41,
            energyStatus: "Efficient",
            energyClass: "good",
            sentiment: 91,
            sentimentStatus: "Excellent",
            sentimentClass: "good"
        },
        industrial: {
            name: "Port District",
            safety: "79%",
            aqi: 82,
            aqiStatus: "Moderate",
            aqiClass: "warn",
            traffic: 54,
            trafficStatus: "Heavy",
            trafficClass: "warn",
            energy: 88,
            energyStatus: "Peak Load",
            energyClass: "danger",
            sentiment: 68,
            sentimentStatus: "Fair",
            sentimentClass: "warn"
        },
        waterfront: {
            name: "Waterfront",
            safety: "88%",
            aqi: 38,
            aqiStatus: "Good",
            aqiClass: "good",
            traffic: 34,
            trafficStatus: "Moderate",
            trafficClass: "normal",
            energy: 55,
            energyStatus: "Stable",
            energyClass: "normal",
            sentiment: 80,
            sentimentStatus: "Happy",
            sentimentClass: "good"
        }
    };

    let activeZoneKey = 'downtown';

    // 3. Sensor Fluctuations
    function fluctuateSensors() {
        const data = cityZones[activeZoneKey];
        const aqiDelta = Math.floor(Math.random() * 3) - 1;
        data.aqi = Math.max(10, Math.min(150, data.aqi + aqiDelta));
        const trafficDelta = Math.floor(Math.random() * 5) - 2;
        data.traffic = Math.max(5, Math.min(98, data.traffic + trafficDelta));
        const energyDelta = Math.floor(Math.random() * 3) - 1;
        data.energy = Math.max(20, Math.min(100, data.energy + energyDelta));

        updateMetricUI();
        
        // If Looker tab is open, update active charts dynamically
        if (document.getElementById('tab-looker-hub').classList.contains('active')) {
            updateLookerCharts();
        }
    }
    setInterval(fluctuateSensors, 4000);

    function updateMetricUI() {
        const data = cityZones[activeZoneKey];
        document.getElementById('active-zone-name').textContent = data.name;
        document.getElementById('active-zone-safety').textContent = data.safety;
        
        const safetyNum = parseInt(data.safety);
        const safetyEl = document.getElementById('active-zone-safety');
        if (safetyNum > 90) {
            safetyEl.className = 'overlay-value highlight-emerald';
        } else if (safetyNum > 80) {
            safetyEl.className = 'overlay-value highlight-cyan';
        } else {
            safetyEl.className = 'overlay-value highlight-amber';
        }

        const aqiValEl = document.getElementById('val-aqi');
        let aqiStatus = "Good";
        let aqiClass = "good";
        if (data.aqi > 100) { aqiStatus = "Unhealthy"; aqiClass = "danger"; }
        else if (data.aqi > 50) { aqiStatus = "Moderate"; aqiClass = "warn"; }
        aqiValEl.innerHTML = `${data.aqi} <small class="${aqiClass}">${aqiStatus}</small>`;

        const trafficValEl = document.getElementById('val-traffic');
        let trafficStatus = "Low";
        let trafficClass = "good";
        if (data.traffic > 70) { trafficStatus = "Critical"; trafficClass = "danger"; }
        else if (data.traffic > 40) { trafficStatus = "Moderate"; trafficClass = "warn"; }
        else if (data.traffic > 25) { trafficStatus = "Stable"; trafficClass = "normal"; }
        trafficValEl.innerHTML = `${data.traffic}% <small class="${trafficClass}">${trafficStatus}</small>`;

        const energyValEl = document.getElementById('val-energy');
        let energyStatus = "Efficient";
        let energyClass = "good";
        if (data.energy > 85) { energyStatus = "Peak Load"; energyClass = "danger"; }
        else if (data.energy > 60) { energyStatus = "Stable"; energyClass = "normal"; }
        energyValEl.innerHTML = `${data.energy}% <small class="${energyClass}">${energyStatus}</small>`;

        const sentimentValEl = document.getElementById('val-sentiment');
        let sentimentStatus = "Excellent";
        let sentimentClass = "good";
        if (data.sentiment < 70) { sentimentStatus = "Concerned"; sentimentClass = "warn"; }
        else if (data.sentiment < 85) { sentimentStatus = "Happy"; sentimentClass = "good"; }
        sentimentValEl.innerHTML = `${data.sentiment}% <small class="${sentimentClass}">${sentimentStatus}</small>`;
    }

    // 4. Tab Routing Navigation
    const navButtons = document.querySelectorAll('.nav-btn');
    const tabPanels = document.querySelectorAll('.tab-content');

    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');
            
            navButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            tabPanels.forEach(panel => {
                panel.classList.remove('active');
                if (panel.id === `tab-${targetTab}`) {
                    panel.classList.add('active');
                }
            });

            addConsoleLog(`[ROUTER] Switched workspace view to: ${targetTab.toUpperCase()}`, 'system');

            // Initialize or update Looker charts when switching to the BI tab
            if (targetTab === 'looker-hub') {
                setTimeout(initializeLookerCharts, 100);
            }
        });
    });

    // 5. Map Interactivity: Click on Zone Nodes
    const zoneNodes = document.querySelectorAll('.zone-node');
    zoneNodes.forEach(node => {
        node.addEventListener('click', () => {
            const zoneId = node.id.replace('zone-', '');
            selectCityZone(zoneId);
        });
    });

    function selectCityZone(zoneId) {
        if (cityZones[zoneId]) {
            activeZoneKey = zoneId;
            
            zoneNodes.forEach(n => {
                n.classList.remove('active');
                if (n.id === `zone-${zoneId}`) n.classList.add('active');
            });

            const glows = document.querySelectorAll('.sensor-glows circle');
            glows.forEach(g => g.classList.remove('active'));
            const activeGlow = document.getElementById(`glow-${zoneId}`);
            if (activeGlow) activeGlow.classList.add('active');

            updateMetricUI();

            addConsoleLog(`[EVENT] Focus zone changed to ${cityZones[zoneId].name}. Querying telemetry...`, 'system');
            addConsoleLog(`[DATABASE] AlloyDB read query: SELECT * FROM zone_telemetry WHERE zone_key = '${zoneId}' LIMIT 1;`, 'tool');
            addConsoleLog(`[AGENT] Telemetry processed. Grounding confidence score: 98.4%.`, 'system');
            incrementToolCalls();
        }
    }

    const mapViewBtns = document.querySelectorAll('.map-view-btn');
    mapViewBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            mapViewBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const viewType = btn.getAttribute('data-view');
            const glows = document.querySelectorAll('.sensor-glows circle');
            
            addConsoleLog(`[MAP VIEW] Toggled map layers: ${viewType.toUpperCase()} overlay.`, 'system');

            glows.forEach(glow => {
                glow.classList.remove('active');
                if (viewType === 'all') {
                    const currentGlow = document.getElementById(`glow-${activeZoneKey}`);
                    if (currentGlow) currentGlow.classList.add('active');
                } else {
                    if (viewType === 'aqi' && glow.id.includes('industrial')) {
                        glow.classList.add('active');
                    } else if (viewType === 'traffic' && glow.id.includes('downtown')) {
                        glow.classList.add('active');
                    } else if (viewType === 'energy' && glow.id.includes('industrial')) {
                        glow.classList.add('active');
                    }
                }
            });
        });
    });

    // 6. Gemini Agent Console Logger
    const consoleLogBox = document.getElementById('console-log-box');
    let toolCallCount = 0;

    function addConsoleLog(message, type = 'system') {
        const entry = document.createElement('div');
        entry.className = `log-entry ${type}`;
        const now = new Date();
        const timeStr = now.toTimeString().split(' ')[0];
        entry.textContent = `[${timeStr}] ${message}`;
        consoleLogBox.appendChild(entry);
        consoleLogBox.scrollTop = consoleLogBox.scrollHeight;
    }

    function incrementToolCalls() {
        toolCallCount++;
        document.getElementById('tool-calls-count').textContent = toolCallCount;
    }

    // 7. Policy Interventions Simulator
    const policies = { transit: false, green: false, grid: false, flood: false };

    const policyToggles = document.querySelectorAll('.policy-toggle');
    policyToggles.forEach(toggle => {
        toggle.addEventListener('change', () => {
            const policyId = toggle.id.replace('policy-', '');
            policies[policyId] = toggle.checked;
            runPredictiveSimulation();
        });
    });

    async function runPredictiveSimulation() {
        addConsoleLog(`[POLICY INTERVENTION] Telemetry changes detected. Invoking Vertex AI Gemini simulator...`, 'system');
        addConsoleLog(`[TOOL CALL] call_predictive_forecaster_api(policies=${JSON.stringify(policies)})`, 'tool');
        incrementToolCalls();

        try {
            const response = await fetch('/api/policy', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...policies,
                    activeZone: activeZoneKey
                })
            });
            const data = await response.json();

            updateDeltaUI('delta-aqi', data.aqi_delta, 'AQI PM2.5', 'pm25');
            updateDeltaUI('delta-traffic', data.traffic_delta, 'Congestion', 'traffic');
            updateDeltaUI('delta-energy', data.energy_delta, 'Grid Relief', 'grid');
            updateDeltaUI('delta-sentiment', data.sentiment_delta, 'Approval', 'sentiment');

            addConsoleLog(`[AGENT] Vertex prediction complete. Summary: "${data.summary}". Safety scoring: SAFE.`, 'action');
        } catch (error) {
            addConsoleLog(`[ERROR] Policy prediction API failed. Running offline fallback.`, 'error');
            let aqiDelta = 0, trafficDelta = 0, energyDelta = 0, sentimentDelta = 0;
            if (policies.transit) { aqiDelta -= 15; trafficDelta += 10; sentimentDelta += 5; }
            if (policies.green) { aqiDelta -= 12; energyDelta -= 5; sentimentDelta += 8; }
            if (policies.grid) { energyDelta -= 18; sentimentDelta += 2; }
            if (policies.flood) { trafficDelta -= 8; sentimentDelta += 12; }

            updateDeltaUI('delta-aqi', aqiDelta, 'AQI PM2.5', 'pm25');
            updateDeltaUI('delta-traffic', trafficDelta, 'Congestion', 'traffic');
            updateDeltaUI('delta-energy', energyDelta, 'Grid Relief', 'grid');
            updateDeltaUI('delta-sentiment', sentimentDelta, 'Approval', 'sentiment');
        }
    }

    function updateDeltaUI(elementId, value, label, type) {
        const item = document.getElementById(elementId);
        const valEl = item.querySelector('.delta-val');
        const iconEl = item.querySelector('.delta-trend-icon');

        let sign = value > 0 ? '+' : '';
        valEl.textContent = `${sign}${value}%`;

        item.className = 'delta-item';
        
        let isGood = false;
        if (type === 'pm25' || type === 'traffic') {
            isGood = value < 0;
        } else {
            isGood = value > 0;
        }

        if (value === 0) {
            item.classList.add('neutral');
            iconEl.innerHTML = '';
        } else if (isGood) {
            item.classList.add('positive');
            iconEl.innerHTML = '<ion-icon name="caret-down-outline"></ion-icon>';
            if (type === 'grid' || type === 'sentiment') {
                iconEl.innerHTML = '<ion-icon name="caret-up-outline"></ion-icon>';
            }
        } else {
            item.classList.add('negative');
            iconEl.innerHTML = '<ion-icon name="caret-up-outline"></ion-icon>';
            if (type === 'grid' || type === 'sentiment') {
                iconEl.innerHTML = '<ion-icon name="caret-down-outline"></ion-icon>';
            }
        }
    }

    // 8. Multimodal Incident Analyzer (Live vision request)
    const fileUploader = document.getElementById('file-uploader');
    const dragDropZone = document.getElementById('drag-drop-zone');
    const incidentPreviewBox = document.getElementById('incident-preview-box');
    const previewImg = document.getElementById('preview-img');
    const clearImgBtn = document.getElementById('clear-img-btn');
    const incidentAnalysisBox = document.getElementById('incident-analysis-box');
    
    const presetData = {
        flood: { image: "assets/waterlogging.png" },
        pothole: { image: "assets/pothole.png" },
        dumping: { image: "assets/dumping.png" }
    };

    const presetBtns = document.querySelectorAll('.preset-btn');
    presetBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const type = btn.getAttribute('data-type');
            presetBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            if (presetData[type]) {
                processIncidentImage(presetData[type].image);
            }
        });
    });

    fileUploader.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            processIncidentImage(file);
        }
    });

    async function processIncidentImage(imageInput) {
        let imageSrc = '';
        let fileToSend = null;

        dragDropZone.classList.add('hidden');
        incidentPreviewBox.classList.remove('hidden');

        if (typeof imageInput === 'string') {
            imageSrc = imageInput;
            previewImg.src = imageSrc;
            try {
                const response = await fetch(imageSrc);
                const blob = await response.blob();
                fileToSend = new File([blob], imageSrc.split('/').pop(), { type: blob.type });
            } catch (err) {
                console.error("Error converting preset image path to blob:", err);
            }
        } else {
            fileToSend = imageInput;
            imageSrc = URL.createObjectURL(fileToSend);
            previewImg.src = imageSrc;
        }

        addConsoleLog(`[INCIDENT PAYLOAD] Multimodal image received. Parsing pixel matrix...`, 'system');
        addConsoleLog(`[AGENT] Invoking Vertex Multimodal endpoint (Model: gemini-1.5-flash)...`, 'system');
        addConsoleLog(`[TOOL CALL] analyze_multimodal_incident(image_name='${fileToSend ? fileToSend.name : "unknown"}')`, 'tool');
        incrementToolCalls();

        try {
            const formData = new FormData();
            if (fileToSend) {
                formData.append('file', fileToSend);
            } else {
                throw new Error("No file payload generated.");
            }

            const response = await fetch('/api/incident', {
                method: 'POST',
                body: formData
            });
            const data = await response.json();

            addConsoleLog(`[AGENT REASONING] Image visual classification: Hazard identified.`, 'action');
            addConsoleLog(`[AGENT REASONING] Context matched against BigQuery zoning assets: Sector Downtown D-4.`, 'action');
            addConsoleLog(`[DATABASE] AlloyDB write query: INSERT INTO incident_tickets (type, status, severity) VALUES ('${data.type}', 'Dispatched', '${data.severity}');`, 'tool');
            incrementToolCalls();

            setTimeout(() => {
                incidentAnalysisBox.classList.remove('hidden');
                document.getElementById('val-severity').textContent = data.severity;
                document.getElementById('val-severity').className = `severity-tag ${data.severity.includes("HIGH") ? "high" : "medium"}`;
                document.getElementById('detail-type').textContent = data.type;
                document.getElementById('detail-confidence').textContent = data.confidence;
                document.getElementById('detail-assessment').textContent = data.assessment;
                document.getElementById('detail-workflow').textContent = data.workflow;

                const typeText = data.type.toLowerCase();
                if (typeText.includes("flood") || typeText.includes("water")) {
                    document.getElementById('marker-flood').style.display = 'block';
                    addConsoleLog(`[MAP UPDATE] Dynamic incident marker placed at Waterfront (Sector W-2).`, 'system');
                } else if (typeText.includes("pothole") || typeText.includes("fracture") || typeText.includes("road")) {
                    document.getElementById('marker-pothole').style.display = 'block';
                    addConsoleLog(`[MAP UPDATE] Dynamic incident marker placed at Downtown (Sector D-4).`, 'system');
                }

                // Increment total execution metrics on DevOps tab
                const funcExecs = document.getElementById('devops-func-execs');
                if (funcExecs) {
                    funcExecs.textContent = parseInt(funcExecs.textContent) + 1;
                }

                addConsoleLog(`[AGENT WORKFLOW] Success: Automated dispatch triggered. Maintenance ticket ID #TK-8472.`, 'system');
            }, 800);

        } catch (error) {
            addConsoleLog(`[ERROR] Gemini multimodal analysis failed. Running simulation fallback.`, 'error');
            setTimeout(() => {
                incidentAnalysisBox.classList.remove('hidden');
                document.getElementById('val-severity').textContent = "MEDIUM SEVERITY";
                document.getElementById('val-severity').className = "severity-tag medium";
                document.getElementById('detail-type').textContent = "Civic Infrastructure Hazard (Offline Fallback)";
                document.getElementById('detail-confidence').textContent = "90.0%";
                document.getElementById('detail-assessment').textContent = "Visual check indicates localized hazard near active road markers.";
                document.getElementById('detail-workflow').textContent = "Alert sanitation patrol -> Flag zone for camera surveillance";
            }, 800);
        }
    }

    clearImgBtn.addEventListener('click', () => {
        incidentPreviewBox.classList.add('hidden');
        incidentAnalysisBox.classList.add('hidden');
        dragDropZone.classList.remove('hidden');
        presetBtns.forEach(b => b.classList.remove('active'));
        fileUploader.value = "";
        addConsoleLog(`[SYSTEM] Incident alert resolved/cleared. Telemetry normal.`, 'system');
    });

    // 9. RAG Chat Assistant & Suggestions
    const chatInputField = document.getElementById('chat-input-field');
    const sendChatBtn = document.getElementById('send-chat-btn');
    const chatThreadContainer = document.getElementById('chat-thread-container');
    const suggestionChips = document.querySelectorAll('.chip-btn');

    const originalCitations = `
        <span class="cit-badge">BigQuery.smartcity_sensors.pm25_telemetry</span>
        <span class="cit-badge">Vertex.city_policy_guidelines_2026</span>
        <span class="cit-badge">AlloyDB.dispatch_resources.active_trucks</span>
    `;

    async function sendChatMessage(text) {
        if (!text.trim()) return;

        appendMessage('user', 'USER CONTROLLER', text);
        chatInputField.value = '';

        addConsoleLog(`[RAG QUERY] User input received: "${text}"`, 'system');
        addConsoleLog(`[DATABASE] Searching Vector index (BigQuery.smartcity_embeddings)...`, 'tool');
        addConsoleLog(`[DATABASE] AlloyDB match score: 0.941. Retrieving context chunks...`, 'tool');
        incrementToolCalls();

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text })
            });
            const data = await response.json();

            let dynamicCitations = '';
            data.citations.forEach(cit => {
                dynamicCitations += `<span class="cit-badge">${cit}</span>`;
            });
            if (data.citations.length === 0) {
                dynamicCitations = `<span class="cit-badge">Vertex.smart_city_general_policies</span>`;
            }
            document.getElementById('citations-list-container').innerHTML = dynamicCitations;

            setTimeout(() => {
                addConsoleLog(`[AGENT REASONING] Synthesis: Context grounding complete. Formatting conversational reply...`, 'action');
                appendMessage('ai', 'GEMINI DECISION AGENT', data.answer);

                document.getElementById('meter-safety-val').textContent = data.safety_rating;
                document.getElementById('meter-fact-val').textContent = data.groundedness;
                document.querySelector('#meter-safety-val').parentElement.nextElementSibling.firstElementChild.style.width = data.safety_rating;
                document.querySelector('#meter-fact-val').parentElement.nextElementSibling.firstElementChild.style.width = data.groundedness;
            }, 800);

        } catch (error) {
            addConsoleLog(`[ERROR] RAG Chat endpoint failed. Running offline matching...`, 'error');
            let replyText = "Hello! I can analyze smart city metrics for you. Ask me about AQI, traffic, or current policy impact.";
            let dynamicCitations = originalCitations;

            const lowerText = text.toLowerCase();
            if (lowerText.includes('traffic') || lowerText.includes('bottleneck')) {
                replyText = `Based on real-time BigQuery telemetry, the primary bottleneck is at the **Downtown intersection** (Grid Sector D-4) due to a reported road defect (pothole). Congestion index is currently **42% above normal threshold**. The Vertex Agent has dynamically adjusted the green-light phase duration on Eastbound Expressway by +15 seconds to discharge the queue.`;
                dynamicCitations = `
                    <span class="cit-badge">BigQuery.smartcity_sensors.traffic_telemetry</span>
                    <span class="cit-badge">Vertex.congestion_routing_rules_2026</span>
                    <span class="cit-badge">GoogleMaps.traffic_live_api</span>
                `;
            } else if (lowerText.includes('diesel') || lowerText.includes('policy')) {
                replyText = `Simulating the **Restricted Diesel Policy**: Analysis shows a projected decrease in PM2.5 levels by **18-22%** across Eco Valley and Downtown in the first 2 hours. However, public transit utility loads are forecasted to increase by **8.4%** as commuters transition. Sentiment is expected to rise by **+5%** due to environmental health improvements.`;
                dynamicCitations = `
                    <span class="cit-badge">BigQuery.policy_simulations.emissions_forecast</span>
                    <span class="cit-badge">Vertex.environmental_impact_rules</span>
                `;
            } else if (lowerText.includes('valley') || lowerText.includes('aqi') || lowerText.includes('air')) {
                replyText = `**Eco Valley's** AQI is currently **24 (Excellent)**. This is maintained by local solar micro-grids and vertical reforestation barriers. Grounded against sensor cluster 'sensor_val_098'.`;
                dynamicCitations = `
                    <span class="cit-badge">BigQuery.smartcity_sensors.pm25_telemetry</span>
                    <span class="cit-badge">EcoValley.sensor_val_098</span>
                `;
            }

            document.getElementById('citations-list-container').innerHTML = dynamicCitations;
            setTimeout(() => {
                appendMessage('ai', 'GEMINI DECISION AGENT (OFFLINE)', replyText);
            }, 800);
        }
    }

    function appendMessage(sender, senderLabel, text) {
        const msg = document.createElement('div');
        msg.className = `chat-message ${sender}`;
        const now = new Date();
        const timeStr = now.toTimeString().split(' ')[0].substring(0, 5);
        msg.innerHTML = `
            <div class="msg-meta">${senderLabel} | ${timeStr}</div>
            <div class="msg-content">${text}</div>
        `;
        chatThreadContainer.appendChild(msg);
        chatThreadContainer.scrollTop = chatThreadContainer.scrollHeight;
    }

    sendChatBtn.addEventListener('click', () => { sendChatMessage(chatInputField.value); });
    chatInputField.addEventListener('keypress', (e) => { if (e.key === 'Enter') sendChatMessage(chatInputField.value); });
    suggestionChips.forEach(chip => {
        chip.addEventListener('click', () => {
            sendChatMessage(chip.getAttribute('data-query'));
        });
    });


    // ==========================================================================
    // LOOKER BI ANALYTICS WORKSPACE: Chart.js configurations
    // ==========================================================================
    let lookerCharts = {};
    const lookerZoneFilter = document.getElementById('looker-zone-filter');

    if (lookerZoneFilter) {
        lookerZoneFilter.addEventListener('change', (e) => {
            const selectedZone = e.target.value;
            if (selectedZone !== 'all') {
                selectCityZone(selectedZone);
            }
            updateLookerCharts();
        });
    }

    function initializeLookerCharts() {
        if (Object.keys(lookerCharts).length > 0) return; // Already initialized

        // Chart styling helpers
        const chartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { labels: { color: '#94a3b8', font: { family: 'Orbitron', size: 9 } } }
            },
            scales: {
                x: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8', font: { family: 'Inter', size: 9 } } },
                y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94a3b8', font: { family: 'Inter', size: 9 } } }
            }
        };

        // 1. Traffic Chart (Line)
        const ctxTraffic = document.getElementById('chart-traffic').getContext('2d');
        lookerCharts.traffic = new Chart(ctxTraffic, {
            type: 'line',
            data: {
                labels: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
                datasets: [{
                    label: 'Congestion Ratio (%)',
                    data: [15, 10, 48, 28, 55, 30],
                    borderColor: '#00f2fe',
                    backgroundColor: 'rgba(0, 242, 254, 0.05)',
                    tension: 0.3,
                    fill: true
                }]
            },
            options: chartOptions
        });

        // 2. AQI Chart (Bar)
        const ctxAqi = document.getElementById('chart-aqi').getContext('2d');
        lookerCharts.aqi = new Chart(ctxAqi, {
            type: 'bar',
            data: {
                labels: ['Eco Valley', 'Downtown Hub', 'Port District', 'Waterfront'],
                datasets: [{
                    label: 'PM2.5 Index Level',
                    data: [24, 48, 82, 38],
                    backgroundColor: ['#00E676', '#00f2fe', '#FF3366', '#00bfeff'],
                    borderWidth: 1,
                    borderColor: 'rgba(255, 255, 255, 0.1)'
                }]
            },
            options: chartOptions
        });

        // 3. Grid Load Chart (Radar / Area)
        const ctxEnergy = document.getElementById('chart-energy').getContext('2d');
        lookerCharts.energy = new Chart(ctxEnergy, {
            type: 'line',
            data: {
                labels: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
                datasets: [{
                    label: 'Solar reserves',
                    data: [40, 50, 80, 85, 70, 50],
                    borderColor: '#00E676',
                    fill: false
                }, {
                    label: 'Grid Consumer demand',
                    data: [50, 45, 75, 90, 85, 65],
                    borderColor: '#FF3366',
                    fill: false
                }]
            },
            options: chartOptions
        });

        // 4. Sentiment Chart (Polar)
        const ctxSentiment = document.getElementById('chart-sentiment').getContext('2d');
        lookerCharts.sentiment = new Chart(ctxSentiment, {
            type: 'doughnut',
            data: {
                labels: ['Downtown', 'Eco Valley', 'Port District', 'Waterfront'],
                datasets: [{
                    data: [84, 91, 68, 80],
                    backgroundColor: ['rgba(0, 242, 254, 0.6)', 'rgba(0, 230, 118, 0.6)', 'rgba(255, 51, 102, 0.6)', 'rgba(41, 121, 255, 0.6)'],
                    borderColor: 'rgba(255, 255, 255, 0.05)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'right', labels: { color: '#94a3b8', font: { family: 'Orbitron', size: 9 } } }
                }
            }
        });
    }

    function updateLookerCharts() {
        if (Object.keys(lookerCharts).length === 0) return;
        
        const data = cityZones[activeZoneKey];
        
        // Dynamic shifts in Traffic Chart to match active zone
        lookerCharts.traffic.data.datasets[0].data = [
            Math.max(5, Math.floor(data.traffic * 0.5)),
            Math.max(5, Math.floor(data.traffic * 0.3)),
            data.traffic,
            Math.max(5, Math.floor(data.traffic * 0.7)),
            Math.max(5, Math.floor(data.traffic * 1.2)),
            Math.max(5, Math.floor(data.traffic * 0.8))
        ];
        lookerCharts.traffic.update();

        // Dynamic shifts in AQI Chart for currently selected zone
        const idxMap = { residential: 0, downtown: 1, industrial: 2, waterfront: 3 };
        const idx = idxMap[activeZoneKey];
        lookerCharts.aqi.data.datasets[0].data[idx] = data.aqi;
        lookerCharts.aqi.update();
    }


    // ==========================================================================
    // ADK PLANNER & AUTOMATION INTERACTIVITY
    // ==========================================================================
    const btnAdkCommit = document.getElementById('btn-adk-commit');
    const adkInstructionInput = document.getElementById('adk-instruction-input');
    const adkTaskQueue = document.getElementById('adk-task-queue');

    if (btnAdkCommit) {
        btnAdkCommit.addEventListener('click', () => {
            const instruction = adkInstructionInput.value.trim();
            if (!instruction) return;

            addConsoleLog(`[ADK AGENT] Received new deployment instruction: "${instruction}"`, 'system');
            addConsoleLog(`[TOOL CALL] parse_instruction_and_replan(prompt='${instruction}')`, 'tool');
            incrementToolCalls();

            adkInstructionInput.value = '';

            // Add running task item to planner queue
            const now = new Date();
            const timeStr = now.toISOString().replace('T', ' ').substring(11, 16) + ' UTC';

            const newTask = document.createElement('div');
            newTask.className = 'adk-task-item active';
            newTask.innerHTML = `
                <div class="task-meta">
                    <span class="task-status">RUNNING</span>
                    <span class="task-time">${timeStr}</span>
                </div>
                <h4>Instruction: ${instruction}</h4>
                <p>Gemini compiling task execution plan and tool registry mappings...</p>
            `;
            
            // Insert at the top of the queue
            adkTaskQueue.insertBefore(newTask, adkTaskQueue.firstChild);

            setTimeout(() => {
                newTask.className = 'adk-task-item done';
                newTask.querySelector('.task-status').textContent = 'COMPLETED';
                newTask.querySelector('p').textContent = 'Action complete. Microservices dispatched. Telemetry verified.';
                addConsoleLog(`[ADK WORKFLOW] Custom plan execution finished successfully.`, 'system');
            }, 3000);
        });
    }


    // ==========================================================================
    // ALLOYDB & BIGQUERY DATA WORKSPACE
    // ==========================================================================
    const queryTemplateSelect = document.getElementById('query-template-select');
    const sqlTextarea = document.getElementById('sql-textarea');
    const btnRunQuery = document.getElementById('btn-run-query');
    const sqlResultTable = document.getElementById('sql-result-table');
    
    const queryTemplates = {
        q1: "SELECT * FROM BigQuery.smartcity_sensors.pm25_telemetry ORDER BY timestamp DESC LIMIT 5;",
        q2: "SELECT * FROM AlloyDB.dispatch_resources.active_trucks WHERE status = 'Dispatched';",
        q3: "SELECT doc_id, grounded_content, cosine_similarity FROM VectorSearch('flooding in Waterfront', index => 'BigQuery.smartcity_embeddings');"
    };

    if (queryTemplateSelect) {
        queryTemplateSelect.addEventListener('change', (e) => {
            sqlTextarea.value = queryTemplates[e.target.value];
        });
    }

    if (btnRunQuery) {
        btnRunQuery.addEventListener('click', async () => {
            const sqlText = sqlTextarea.value;
            
            addConsoleLog(`[DATAPORT] Executing database transaction query...`, 'system');
            addConsoleLog(`[TOOL CALL] run_db_query(sql_string="${sqlText.substring(0, 40)}...")`, 'tool');
            incrementToolCalls();

            try {
                const response = await fetch('/api/query', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ query: sqlText })
                });
                const data = await response.json();

                // Generate table headers
                const thead = sqlResultTable.querySelector('thead');
                thead.innerHTML = '<tr>' + data.columns.map(col => `<th>${col}</th>`).join('') + '</tr>';

                // Generate table rows
                const tbody = sqlResultTable.querySelector('tbody');
                tbody.innerHTML = data.rows.map(row => 
                    '<tr>' + row.map(cell => `<td>${cell}</td>`).join('') + '</tr>'
                ).join('');

                // Execution time visual polish
                const execTime = (0.01 + Math.random() * 0.05).toFixed(3);
                document.getElementById('query-execution-time').textContent = `${execTime}s Execution`;
                addConsoleLog(`[DATABASE] Data fetch success. ${data.rows.length} rows retrieved.`, 'system');

            } catch (error) {
                addConsoleLog(`[ERROR] Database transaction failed: ${error.message}`, 'error');
            }
        });
    }


    // ==========================================================================
    // CLOUD RUN & DEVOPS MONITOR PIPELINE
    // ==========================================================================
    const btnDeployBuild = document.getElementById('btn-deploy-build');
    const deployTerminalBox = document.getElementById('deploy-terminal-box');
    const buildProgressContainer = document.getElementById('build-progress-container');
    const devopsCpuBar = document.getElementById('devops-cpu-bar');
    const devopsCpuText = document.getElementById('devops-cpu-text');

    if (btnDeployBuild) {
        btnDeployBuild.addEventListener('click', async () => {
            btnDeployBuild.disabled = true;
            buildProgressContainer.classList.remove('hidden');

            addConsoleLog(`[DEVOPS] Triggered manual Google Cloud Build pipeline v2.0`, 'system');
            addConsoleLog(`[TOOL CALL] trigger_cloud_build_deployment()`, 'tool');
            incrementToolCalls();

            try {
                const response = await fetch('/api/deploy', { method: 'POST' });
                const data = await response.json();

                // CPU usage spike simulation
                devopsCpuBar.style.width = '92%';
                devopsCpuBar.className = 'meter-fill red';
                devopsCpuText.textContent = '92.4% (Compiling)';

                // Stream build logs one by one with a delay
                let logIdx = 0;
                deployTerminalBox.innerHTML = '';
                
                function printLogLine() {
                    if (logIdx < data.logs.length) {
                        const line = document.createElement('div');
                        line.className = 'term-line';
                        line.textContent = data.logs[logIdx];
                        deployTerminalBox.appendChild(line);
                        deployTerminalBox.scrollTop = deployTerminalBox.scrollHeight;
                        logIdx++;
                        setTimeout(printLogLine, 250);
                    } else {
                        // Build finished
                        btnDeployBuild.disabled = false;
                        buildProgressContainer.classList.add('hidden');
                        
                        // Settle CPU usage down
                        devopsCpuBar.style.width = '14%';
                        devopsCpuBar.className = 'meter-fill green';
                        devopsCpuText.textContent = '14.2% (Idle)';

                        addConsoleLog(`[DEVOPS] Container rolling update deployed on Cloud Run. Version v2.0.0 is LIVE.`, 'system');
                    }
                }
                printLogLine();

            } catch (error) {
                addConsoleLog(`[ERROR] DevOps deployment pipeline failed.`, 'error');
                btnDeployBuild.disabled = false;
                buildProgressContainer.classList.add('hidden');
            }
        });
    }
});
