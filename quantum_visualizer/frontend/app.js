const API_BASE = "http://127.0.0.1:8000";

const elAlgorithmList = document.getElementById("algorithm-list");
const elCurrentAlgoTitle = document.getElementById("current-algo-title");
const elCurrentAlgoDesc = document.getElementById("current-algo-desc");
const elShotsSlider = document.getElementById("shots-slider");
const elShotsVal = document.getElementById("shots-val");
const elBtnSimulate = document.getElementById("btn-simulate");
const elConsole = document.getElementById("console-output");
const elBlochGrid = document.getElementById("bloch-spheres");
const elProbHistogram = document.getElementById("prob-histogram");

let currentAlgorithm = null;
let algorithmsMap = {};

// Logging utility
function log(msg, type = "info") {
    const time = new Date().toLocaleTimeString();
    const div = document.createElement("div");
    if (type === "error") {
        div.className = "log-error";
        div.innerHTML = `[${time}] ERR: ${msg}`;
    } else {
        div.className = "log-info";
        div.innerHTML = `[${time}] SYS: ${msg}`;
    }
    elConsole.appendChild(div);
    elConsole.scrollTop = elConsole.scrollHeight;
}

// Initial Fetch
async function fetchAlgorithms() {
    try {
        log("Fetching available algorithms from backend...");
        const res = await fetch(`${API_BASE}/algorithms`);
        if (!res.ok) throw new Error("API not reachable");
        const data = await res.json();
        
        data.algorithms.forEach(algo => {
            algorithmsMap[algo.id] = algo;
            const card = document.createElement("div");
            card.className = "algo-card";
            card.innerHTML = `
                <h4>${algo.name}</h4>
                <p>${algo.qubits} Qubits</p>
            `;
            card.onclick = () => selectAlgorithm(algo.id, card);
            elAlgorithmList.appendChild(card);
        });
        log(`Loaded ${data.algorithms.length} algorithms.`);
    } catch (err) {
        log(`Failed to fetch algorithms: ${err.message}`, "error");
    }
}

function selectAlgorithm(algoId, cardElement) {
    // UI Update
    document.querySelectorAll(".algo-card").forEach(c => c.classList.remove("active"));
    cardElement.classList.add("active");
    
    currentAlgorithm = algorithmsMap[algoId];
    elCurrentAlgoTitle.innerText = currentAlgorithm.name;
    elCurrentAlgoDesc.innerText = currentAlgorithm.description;
    
    elBtnSimulate.disabled = false;
    log(`Selected algorithm: ${currentAlgorithm.name}`);
}

// Input listeners
elShotsSlider.addEventListener("input", (e) => {
    elShotsVal.innerText = e.target.value;
});

// Run Simulation
elBtnSimulate.addEventListener("click", async () => {
    if (!currentAlgorithm) return;
    
    const shots = parseInt(elShotsSlider.value);
    log(`Initializing simulation: ${currentAlgorithm.id} @ ${shots} shots...`);
    
    elBtnSimulate.disabled = true;
    elBtnSimulate.innerHTML = '<i class="ri-loader-4-line ri-spin"></i> Running...';
    
    try {
        const res = await fetch(`${API_BASE}/simulate`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ algorithm: currentAlgorithm.id, shots })
        });
        
        const data = await res.json();
        
        if (!data.success) {
            throw new Error(data.error || "Simulation failed");
        }
        
        log("Simulation completed successfully. Rendering results...");
        
        renderProbabilities(data.probabilities);
        renderBlochSpheres(data.bloch_vectors);
        
    } catch (err) {
        log(`Simulation error: ${err.message}`, "error");
    } finally {
        elBtnSimulate.disabled = false;
        elBtnSimulate.innerHTML = '<i class="ri-play-fill"></i> Run Simulation';
    }
});

function generateCircle(axis) {
    const pts = 50;
    const x = [], y = [], z = [];
    for(let i=0; i<=pts; i++) {
       const theta = (i / pts) * 2 * Math.PI;
       if (axis === 'z') { x.push(Math.cos(theta)); y.push(Math.sin(theta)); z.push(0); }
       if (axis === 'y') { x.push(Math.cos(theta)); z.push(Math.sin(theta)); y.push(0); }
       if (axis === 'x') { y.push(Math.cos(theta)); z.push(Math.sin(theta)); x.push(0); }
    }
    return {x, y, z};
}

function drawBlochSphere(container, vector, title) {
    const bg_color = 'rgba(0,0,0,0)';
    const grid_color = 'rgba(255, 255, 255, 0.15)';
    
    const eqZ = generateCircle('z');
    const eqY = generateCircle('y');
    const eqX = generateCircle('x');
    
    const traces = [
        // Wireframes
        { x: eqZ.x, y: eqZ.y, z: eqZ.z, type: 'scatter3d', mode: 'lines', line: {color: grid_color, width: 2}, hoverinfo: 'none' },
        { x: eqY.x, y: eqY.y, z: eqY.z, type: 'scatter3d', mode: 'lines', line: {color: grid_color, width: 2}, hoverinfo: 'none' },
        { x: eqX.x, y: eqX.y, z: eqX.z, type: 'scatter3d', mode: 'lines', line: {color: grid_color, width: 2}, hoverinfo: 'none' },
        
        // Z Axis (Vertical)
        { x: [0, 0], y: [0, 0], z: [-1, 1], type: 'scatter3d', mode: 'lines', line: {color: 'rgba(255,255,255,0.4)', width: 1}, hoverinfo: 'none' },
        
        // The Bloch Vector itself
        {
            x: [0, vector.x],
            y: [0, vector.y],
            z: [0, vector.z],
            type: 'scatter3d',
            mode: 'lines+markers',
            line: { color: '#6b4cff', width: 8 },
            marker: { size: [0, 8], color: '#00f2fe' },
            name: `|ψ⟩: [${vector.x}, ${vector.y}, ${vector.z}]`
        }
    ];
    
    const layout = {
        title: { text: title, font: { color: '#f0f0f5', size: 12 } },
        paper_bgcolor: bg_color,
        plot_bgcolor: bg_color,
        scene: {
            xaxis: { visible: false, range: [-1, 1] },
            yaxis: { visible: false, range: [-1, 1] },
            zaxis: { visible: false, range: [-1, 1] },
            camera: {
                eye: {x: 1.5, y: 1.5, z: 1.2}
            }
        },
        margin: {l: 0, r: 0, b: 0, t: 25},
        showlegend: false
    };

    Plotly.newPlot(container, traces, layout, {displayModeBar: false});
}

function renderBlochSpheres(blochVectors) {
    elBlochGrid.innerHTML = ""; // Clear existing
    if (!blochVectors || blochVectors.length === 0) {
        elBlochGrid.innerHTML = "<p class='placeholder-text'>No statevector data available.</p>";
        return;
    }
    
    blochVectors.forEach((vec, idx) => {
        const div = document.createElement("div");
        div.className = "bloch-item";
        div.id = `bloch-${idx}`;
        elBlochGrid.appendChild(div);
        
        drawBlochSphere(div, vec, `Qubit ${idx}`);
    });
}

function renderProbabilities(probs) {
    const states = Object.keys(probs);
    const values = Object.values(probs);
    
    const trace = {
        x: states,
        y: values,
        type: 'bar',
        marker: {
            color: '#6b4cff',
            line: {
                color: '#00f2fe',
                width: 1.5
            }
        }
    };
    
    const layout = {
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)',
        font: { color: '#8b8b9d' },
        xaxis: { title: 'Computational Basis State' },
        yaxis: { title: 'Probability', range: [0, 1] },
        margin: {l: 50, r: 20, b: 50, t: 20}
    };
    
    Plotly.newPlot(elProbHistogram, [trace], layout, {displayModeBar: false, responsive: true});
}

// Boot
window.onload = () => {
    fetchAlgorithms();
};
