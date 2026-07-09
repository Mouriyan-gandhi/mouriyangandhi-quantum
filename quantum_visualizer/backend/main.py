from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import numpy as np
from qiskit import QuantumCircuit, transpile
from qiskit_aer import Aer
from qiskit.quantum_info import Statevector, partial_trace, DensityMatrix, hellinger_fidelity
from typing import List, Optional
from qiskit_aer.noise import NoiseModel, depolarizing_error, pauli_error, thermal_relaxation_error
import os
from dotenv import load_dotenv
from qiskit_ibm_runtime import QiskitRuntimeService

load_dotenv()

app = FastAPI()

# Initialize IBM Service
service = None
try:
    token = os.getenv("IBM_QUANTUM_TOKEN")
    if token:
        service = QiskitRuntimeService(
            channel="ibm_quantum_platform",
            token=token,
        )
        # Verify connection by listing backends
        backends = service.backends(simulator=False, operational=True)
        backend_names = [b.name for b in backends[:5]]
        print(f"✅ IBM Quantum Service connected! Available backends: {backend_names}")
    else:
        print("⚠️ No IBM Quantum Token found in .env")
except Exception as e:
    service = None
    print(f"❌ IBM Quantum Connection failed: {e}")
    print("   Falling back to local Aer simulator only.")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class SimulationRequest(BaseModel):
    algorithm: str
    shots: int = 1024
    backend_name: Optional[str] = "simulator" # "simulator" or real backend like "ibm_osaka"
    noise_model: Optional[str] = None
    noise_level: Optional[float] = 0.05

@app.get("/ibm-backends")
def get_ibm_backends():
    if not service:
        return {"error": "IBM Service not initialized", "success": False}
    try:
        # Get common free backends
        backends = service.backends(simulator=False, operational=True)
        backend_list = []
        for b in backends:
            backend_list.append({
                "name": b.name,
                "qubits": b.num_qubits,
                "status": b.status().status_msg,
                "pending_jobs": b.status().pending_jobs
            })
        return {"backends": backend_list, "success": True}
    except Exception as e:
        return {"error": str(e), "success": False}

class GateOp(BaseModel):
    gate: str  # H, X, Y, Z, CX, CZ, T, S, RX, RY, RZ
    qubits: List[int]
    param: Optional[float] = None

class CustomCircuitRequest(BaseModel):
    gates: List[GateOp]
    num_qubits: int = 2
    shots: int = 1024
    backend_name: Optional[str] = None
    noise_model: Optional[str] = None
    noise_level: Optional[float] = 0.05

class PerformanceReportRequest(BaseModel):
    algorithm: Optional[str] = None
    gates: Optional[List[GateOp]] = None
    num_qubits: int = 2
    shots: int = 1024
    noise_model: str = "depolarizing"
    noise_level: float = 0.05

class ChallengeCheckRequest(BaseModel):
    gates: List[GateOp]
    num_qubits: int = 1
    target_vector: dict  # {x, y, z}

# ─── Pauli matrices ───
X_MAT = np.array([[0, 1], [1, 0]])
Y_MAT = np.array([[0, -1j], [1j, 0]])
Z_MAT = np.array([[1, 0], [0, -1]])

def get_bloch_vectors(statevector, num_qubits):
    bloch_vectors = []
    for i in range(num_qubits):
        trace_over = [q for q in range(num_qubits) if q != i]
        if len(trace_over) > 0:
            rho = partial_trace(statevector, trace_over).data
        else:
            rho = DensityMatrix(statevector).data
        x = np.real(np.trace(rho @ X_MAT))
        y = np.real(np.trace(rho @ Y_MAT))
        z = np.real(np.trace(rho @ Z_MAT))
        bloch_vectors.append({
            'qubit': i,
            'x': round(float(x), 4),
            'y': round(float(y), 4),
            'z': round(float(z), 4)
        })
    return bloch_vectors

def build_algorithm_circuit(algo):
    """Returns (state_circuit, measure_circuit, num_qubits, gate_sequence)"""
    gate_sequence = []
    
    if algo == "bell_state":
        num_qubits = 2
        qc = QuantumCircuit(2, 2)
        qc.h(0); gate_sequence.append({"gate": "H", "qubits": [0]})
        qc.cx(0, 1); gate_sequence.append({"gate": "CNOT", "qubits": [0, 1]})
        state_qc = qc.copy()
        qc.measure([0, 1], [0, 1])
        return state_qc, qc, num_qubits, gate_sequence
        
    elif algo == "quantum_teleportation":
        num_qubits = 3
        qc = QuantumCircuit(3, 3)
        qc.h(0); gate_sequence.append({"gate": "H", "qubits": [0]})
        qc.h(1); gate_sequence.append({"gate": "H", "qubits": [1]})
        qc.cx(1, 2); gate_sequence.append({"gate": "CNOT", "qubits": [1, 2]})
        qc.cx(0, 1); gate_sequence.append({"gate": "CNOT", "qubits": [0, 1]})
        qc.h(0); gate_sequence.append({"gate": "H", "qubits": [0]})
        state_qc = qc.copy()
        qc.measure([0, 1], [0, 1])
        qc.cx(1, 2); gate_sequence.append({"gate": "CNOT", "qubits": [1, 2]})
        qc.cz(0, 2); gate_sequence.append({"gate": "CZ", "qubits": [0, 2]})
        qc.measure(2, 2)
        return state_qc, qc, num_qubits, gate_sequence
        
    elif algo == "grovers_search":
        num_qubits = 2
        qc = QuantumCircuit(2, 2)
        qc.h([0, 1]); gate_sequence.append({"gate": "H", "qubits": [0, 1]})
        qc.cz(0, 1); gate_sequence.append({"gate": "CZ (Oracle)", "qubits": [0, 1]})
        qc.h([0, 1]); gate_sequence.append({"gate": "H", "qubits": [0, 1]})
        qc.z([0, 1]); gate_sequence.append({"gate": "Z", "qubits": [0, 1]})
        qc.cz(0, 1); gate_sequence.append({"gate": "CZ (Diffuser)", "qubits": [0, 1]})
        qc.h([0, 1]); gate_sequence.append({"gate": "H", "qubits": [0, 1]})
        state_qc = qc.copy()
        qc.measure([0, 1], [0, 1])
        return state_qc, qc, num_qubits, gate_sequence
        
    elif algo == "qft":
        num_qubits = 3
        qc = QuantumCircuit(3, 3)
        qc.x(0); gate_sequence.append({"gate": "X", "qubits": [0]})
        qc.h(2); gate_sequence.append({"gate": "H", "qubits": [2]})
        qc.cp(np.pi/2, 1, 2); gate_sequence.append({"gate": "CP(π/2)", "qubits": [1, 2]})
        qc.cp(np.pi/4, 0, 2); gate_sequence.append({"gate": "CP(π/4)", "qubits": [0, 2]})
        qc.h(1); gate_sequence.append({"gate": "H", "qubits": [1]})
        qc.cp(np.pi/2, 0, 1); gate_sequence.append({"gate": "CP(π/2)", "qubits": [0, 1]})
        qc.h(0); gate_sequence.append({"gate": "H", "qubits": [0]})
        qc.swap(0, 2); gate_sequence.append({"gate": "SWAP", "qubits": [0, 2]})
        state_qc = qc.copy()
        qc.measure([0, 1, 2], [0, 1, 2])
        return state_qc, qc, num_qubits, gate_sequence
    
    return None, None, 0, []

def apply_gate_to_circuit(qc, gate_op):
    """Apply a single gate operation to a quantum circuit."""
    g = gate_op.gate.upper()
    qubits = gate_op.qubits
    param = gate_op.param
    
    if g == "H":
        qc.h(qubits[0])
    elif g == "X":
        qc.x(qubits[0])
    elif g == "Y":
        qc.y(qubits[0])
    elif g == "Z":
        qc.z(qubits[0])
    elif g == "T":
        qc.t(qubits[0])
    elif g == "S":
        qc.s(qubits[0])
    elif g in ("CX", "CNOT"):
        qc.cx(qubits[0], qubits[1])
    elif g == "CZ":
        qc.cz(qubits[0], qubits[1])
    elif g == "RX" and param is not None:
        qc.rx(param, qubits[0])
    elif g == "RY" and param is not None:
        qc.ry(param, qubits[0])
    elif g == "RZ" and param is not None:
        qc.rz(param, qubits[0])
    elif g == "SWAP":
        qc.swap(qubits[0], qubits[1])

# ─── ENDPOINTS ───

@app.get("/algorithms")
def get_algorithms():
    return {
        "algorithms": [
            {"id": "bell_state", "name": "Bell State (Entanglement)", "description": "Creates a maximally entangled state between 2 qubits.", "qubits": 2},
            {"id": "quantum_teleportation", "name": "Quantum Teleportation", "description": "Teleports a quantum state from one qubit to another using entanglement.", "qubits": 3},
            {"id": "grovers_search", "name": "Grover's Search (2 Qubits)", "description": "Uses quantum amplitude amplification to find a marked state (|11>).", "qubits": 2},
            {"id": "qft", "name": "Quantum Fourier Transform", "description": "Transforms a quantum state into its basis frequency domain representations.", "qubits": 3}
        ]
    }

@app.post("/simulate")
def simulate(req: SimulationRequest):
    try:
        state_qc, measure_qc, num_qubits, _ = build_algorithm_circuit(req.algorithm)
        if state_qc is None:
            return {"error": "Unknown algorithm", "success": False}
        
        # 1. Statevector simulation (Always local for Bloch Sphere visualization)
        sv_backend = Aer.get_backend('statevector_simulator')
        sv_job = sv_backend.run(transpile(state_qc, sv_backend))
        statevector = sv_job.result().get_statevector(state_qc)
        bloch_vectors = get_bloch_vectors(statevector, num_qubits)
        
        # 2. Probability simulation (Local or Real Hardware)
        if req.backend_name == "simulator" or not service:
            # QASM simulation (Local)
            qasm_backend = Aer.get_backend('qasm_simulator')
            qasm_job = qasm_backend.run(transpile(measure_qc, qasm_backend), shots=req.shots)
            counts = qasm_job.result().get_counts(measure_qc)
            total = sum(counts.values())
            probabilities = {k: v / total for k, v in sorted(counts.items())}
        else:
            # REAL HARDWARE / IBM CLOUD SIMULATOR
            from qiskit_ibm_runtime import SamplerV2 as Sampler
            from qiskit.transpiler.preset_passmanagers import generate_preset_pass_manager
            
            ibm_backend = service.backend(req.backend_name)
            pm = generate_preset_pass_manager(optimization_level=1, backend=ibm_backend)
            isa_circuit = pm.run(measure_qc)
            
            sampler = Sampler(mode=ibm_backend)
            job = sampler.run([isa_circuit], shots=req.shots)
            print(f"🚀 Job submitted to {req.backend_name}: {job.job_id()}")
            
            # Wait for results (Note: In a production app, we would use a webhook or polling)
            result = job.result()
            # SamplerV2 returns PubResult objects
            pub_result = result[0]
            counts = pub_result.data.meas.get_counts() # Assuming classical bits are named 'meas'
            
            total = sum(counts.values())
            probabilities = {k: v / total for k, v in sorted(counts.items())}

        return {
            "algorithm": req.algorithm,
            "probabilities": probabilities,
            "bloch_vectors": bloch_vectors,
            "num_qubits": num_qubits,
            "backend_used": req.backend_name,
            "success": True
        }
    except Exception as e:
        return {"error": str(e), "success": False}

@app.post("/simulate-steps")
def simulate_steps(req: SimulationRequest):
    """Returns intermediate Bloch vectors after each gate application."""
    try:
        _, measure_qc, num_qubits, gate_sequence = build_algorithm_circuit(req.algorithm)
        if measure_qc is None:
            return {"error": "Unknown algorithm", "success": False}
        
        sv_backend = Aer.get_backend('statevector_simulator')
        steps = []
        
        # Initial state (all |0⟩)
        init_qc = QuantumCircuit(num_qubits)
        sv_job = sv_backend.run(transpile(init_qc, sv_backend))
        sv = sv_job.result().get_statevector(init_qc)
        bloch = get_bloch_vectors(sv, num_qubits)
        steps.append({
            "step": 0,
            "gate_name": "Initial |0⟩",
            "gate_qubits": list(range(num_qubits)),
            "bloch_vectors": bloch,
            "probabilities": {"0" * num_qubits: 1.0}
        })
        
        # Build circuit step by step
        qc = QuantumCircuit(num_qubits)
        for i, gate_info in enumerate(gate_sequence):
            # Apply gate
            g = gate_info["gate"]
            qs = gate_info["qubits"]
            
            if "CNOT" in g or "CX" in g:
                qc.cx(qs[0], qs[1])
            elif "CZ" in g:
                qc.cz(qs[0], qs[1])
            elif g == "H":
                for q in qs:
                    qc.h(q)
            elif g == "X":
                for q in qs:
                    qc.x(q)
            elif g == "Z":
                for q in qs:
                    qc.z(q)
            elif "CP" in g:
                angle = np.pi/2 if "π/2" in g else np.pi/4
                qc.cp(angle, qs[0], qs[1])
            elif g == "SWAP":
                qc.swap(qs[0], qs[1])
            
            # Get statevector after this gate
            sv_job = sv_backend.run(transpile(qc.copy(), sv_backend))
            sv = sv_job.result().get_statevector()
            bloch = get_bloch_vectors(sv, num_qubits)
            
            # Calculate probabilities from statevector
            probs = {}
            sv_array = np.array(sv)
            for j in range(2**num_qubits):
                state_label = format(j, f'0{num_qubits}b')
                prob = float(abs(sv_array[j])**2)
                if prob > 1e-10:
                    probs[state_label] = round(prob, 6)
            
            steps.append({
                "step": i + 1,
                "gate_name": g,
                "gate_qubits": qs,
                "bloch_vectors": bloch,
                "probabilities": probs
            })
        
        return {"steps": steps, "num_qubits": num_qubits, "success": True}
    except Exception as e:
        return {"error": str(e), "success": False}

@app.post("/simulate-custom")
def simulate_custom(req: CustomCircuitRequest):
    """Simulate a user-built custom circuit."""
    try:
        num_qubits = req.num_qubits
        
        # 1. Statevector (for Bloch Spheres)
        qc_state = QuantumCircuit(num_qubits)
        for gate_op in req.gates:
            apply_gate_to_circuit(qc_state, gate_op)
        
        sv_backend = Aer.get_backend('statevector_simulator')
        sv_job = sv_backend.run(transpile(qc_state, sv_backend))
        statevector = sv_job.result().get_statevector()
        bloch_vectors = get_bloch_vectors(statevector, num_qubits)
        
        # 2. Probability counts (Local or Real)
        # Create a circuit with both quantum and classical registers for measurement
        qc_measure = QuantumCircuit(num_qubits, num_qubits)
        for gate_op in req.gates:
            apply_gate_to_circuit(qc_measure, gate_op)
        
        # Add measurements to all qubits
        qc_measure.measure(range(num_qubits), range(num_qubits))
        
        if not req.backend_name or req.backend_name == "simulator" or not service:
            qasm_backend = Aer.get_backend('qasm_simulator')
            qasm_job = qasm_backend.run(transpile(qc_measure, qasm_backend), shots=req.shots)
            counts = qasm_job.result().get_counts()
        else:
            # Real hardware path
            from qiskit_ibm_runtime import SamplerV2 as Sampler
            from qiskit.transpiler.preset_passmanagers import generate_preset_pass_manager
            
            ibm_backend = service.backend(req.backend_name)
            pm = generate_preset_pass_manager(optimization_level=1, backend=ibm_backend)
            isa_circuit = pm.run(qc_measure)
            
            sampler = Sampler(mode=ibm_backend)
            job = sampler.run([isa_circuit], shots=req.shots)
            result = job.result()
            # In V2, results are in BitArray format
            pub_result = result[0]
            # Use the first classical register (usually indexed 0 or named 'c')
            # SamplerV2 typically names the default register 'c' or 'meas'
            data_dict = pub_result.data
            # Try to get counts from any available register
            counts = {}
            for reg_name in data_dict:
                reg_counts = getattr(data_dict, reg_name).get_counts()
                for k, v in reg_counts.items():
                    counts[k] = counts.get(k, 0) + v
            if not counts:
                # Fallback if no registers found
                counts = {"0" * num_qubits: req.shots}

        total = sum(counts.values())
        probabilities = {k: v / total for k, v in sorted(counts.items())}
        
        return {
            "probabilities": probabilities,
            "bloch_vectors": bloch_vectors,
            "num_qubits": num_qubits,
            "success": True
        }
    except Exception as e:
        import traceback
        print(traceback.format_exc())
        return {"error": str(e), "success": False}

@app.post("/check-challenge")
def check_challenge(req: ChallengeCheckRequest):
    """Check if user's circuit matches the target Bloch vector. Returns fidelity score."""
    try:
        num_qubits = req.num_qubits
        qc = QuantumCircuit(num_qubits)
        for gate_op in req.gates:
            apply_gate_to_circuit(qc, gate_op)
        
        sv_backend = Aer.get_backend('statevector_simulator')
        sv_job = sv_backend.run(transpile(qc, sv_backend))
        statevector = sv_job.result().get_statevector()
        bloch_vectors = get_bloch_vectors(statevector, num_qubits)
        
        # Calculate fidelity (1 - distance)
        # Use first qubit for the single-qubit challenges
        user_vec = np.array([bloch_vectors[0]['x'], bloch_vectors[0]['y'], bloch_vectors[0]['z']])
        target_vec = np.array([req.target_vector['x'], req.target_vector['y'], req.target_vector['z']])
        
        distance = np.linalg.norm(user_vec - target_vec)
        # Fidelity normalized to 100%
        fidelity = max(0, 1 - (distance / 2.0)) * 100
        fidelity_val = float(fidelity)
        fidelity_rounded = round(fidelity_val, 1)
        
        return {
            "fidelity": fidelity_rounded,
            "user_vector": bloch_vectors[0],
            "target_vector": req.target_vector,
            "gate_count": len(req.gates),
            "success": True,
            "passed": bool(fidelity_val >= 95)
        }
    except Exception as e:
        import traceback
        print(traceback.format_exc())
        return {"error": str(e), "success": False}

def build_noise_model(model_type, error_rate):
    noise_model = NoiseModel()
    if model_type == "depolarizing":
        error_1q = depolarizing_error(error_rate, 1)
        error_2q = depolarizing_error(error_rate * 2, 2)
        noise_model.add_all_qubit_quantum_error(error_1q, ['u1', 'u2', 'u3', 'rx', 'ry', 'rz', 'h', 'x', 'y', 'z'])
        noise_model.add_all_qubit_quantum_error(error_2q, ['cx', 'cz', 'swap', 'cp'])
    elif model_type == "bit_flip":
        error_1q = pauli_error([('X', error_rate), ('I', 1 - error_rate)])
        error_2q = error_1q.tensor(error_1q)
        noise_model.add_all_qubit_quantum_error(error_1q, ['u1', 'u2', 'u3', 'rx', 'ry', 'rz', 'h', 'x', 'y', 'z'])
        noise_model.add_all_qubit_quantum_error(error_2q, ['cx', 'cz', 'swap', 'cp'])
    elif model_type == "phase_flip":
        error_1q = pauli_error([('Z', error_rate), ('I', 1 - error_rate)])
        error_2q = error_1q.tensor(error_1q)
        noise_model.add_all_qubit_quantum_error(error_1q, ['u1', 'u2', 'u3', 'rx', 'ry', 'rz', 'h', 'x', 'y', 'z'])
        noise_model.add_all_qubit_quantum_error(error_2q, ['cx', 'cz', 'swap', 'cp'])
    elif model_type == "thermal":
        # Simplified thermal relaxation approximation
        t1, t2 = 50e-3, 30e-3 # ms
        time_1q, time_2q = 0.05e-3, 0.2e-3 # ms
        scale = max(0.001, 1 - error_rate*10) 
        t1, t2 = t1*scale, t2*scale
        error_1q = thermal_relaxation_error(t1, t2, time_1q)
        error_2q = thermal_relaxation_error(t1, t2, time_2q).expand(thermal_relaxation_error(t1, t2, time_2q))
        noise_model.add_all_qubit_quantum_error(error_1q, ['u1', 'u2', 'u3', 'rx', 'ry', 'rz', 'h', 'x', 'y', 'z'])
        noise_model.add_all_qubit_quantum_error(error_2q, ['cx', 'cz', 'swap', 'cp'])
    return noise_model

@app.post("/performance-report")
def performance_report(req: PerformanceReportRequest):
    try:
        num_qubits = req.num_qubits
        qc = QuantumCircuit(num_qubits, num_qubits)
        
        if req.algorithm:
            _, _, num_qubits, gate_sequence = build_algorithm_circuit(req.algorithm)
            qc = QuantumCircuit(num_qubits, num_qubits)
            for gate_info in gate_sequence:
                # Need to map dict back to GateOp or just apply directly
                g = gate_info["gate"]
                qs = gate_info["qubits"]
                if "CNOT" in g or "CX" in g: qc.cx(qs[0], qs[1])
                elif "CZ" in g: qc.cz(qs[0], qs[1])
                elif g == "H": 
                    for q in qs: qc.h(q)
                elif g == "X": 
                    for q in qs: qc.x(q)
                elif g == "Z": 
                    for q in qs: qc.z(q)
                elif "CP" in g:
                    angle = np.pi/2 if "π/2" in g else np.pi/4
                    qc.cp(angle, qs[0], qs[1])
                elif g == "SWAP": qc.swap(qs[0], qs[1])
        elif req.gates:
            for gate_op in req.gates:
                apply_gate_to_circuit(qc, gate_op)
        
        # Calculate depth and gate counts
        depth = qc.depth()
        ops = qc.count_ops()
        multi_qubit_gates = sum(count for gate, count in ops.items() if gate in ['cx', 'cz', 'swap', 'cp'])
        
        qc.measure(range(num_qubits), range(num_qubits))
        
        qasm_backend = Aer.get_backend('qasm_simulator')
        
        # 1. Ideal run
        ideal_job = qasm_backend.run(transpile(qc, qasm_backend), shots=req.shots)
        ideal_counts = ideal_job.result().get_counts()
        total_ideal = sum(ideal_counts.values())
        ideal_probs = {k: v / total_ideal for k, v in sorted(ideal_counts.items())}
        
        # 2. Noisy run
        noise_model = build_noise_model(req.noise_model, req.noise_level)
        noisy_job = qasm_backend.run(transpile(qc, qasm_backend), shots=req.shots, noise_model=noise_model)
        noisy_counts = noisy_job.result().get_counts()
        total_noisy = sum(noisy_counts.values())
        noisy_probs = {k: v / total_noisy for k, v in sorted(noisy_counts.items())}
        
        # 3. Fidelity (Hellinger)
        fidelity = hellinger_fidelity(ideal_counts, noisy_counts)
        
        # Format results
        all_states = sorted(list(set(list(ideal_probs.keys()) + list(noisy_probs.keys()))))
        comparison = []
        for state in all_states:
            comparison.append({
                "state": state,
                "ideal": ideal_probs.get(state, 0.0),
                "noisy": noisy_probs.get(state, 0.0)
            })
            
        return {
            "success": True,
            "metrics": {
                "fidelity": round(fidelity, 4),
                "depth": depth,
                "total_gates": sum(ops.values()),
                "multi_qubit_gates": multi_qubit_gates,
                "noise_model": req.noise_model,
                "noise_level": req.noise_level
            },
            "comparison": comparison
        }
        
    except Exception as e:
        import traceback
        print(traceback.format_exc())
        return {"error": str(e), "success": False}
