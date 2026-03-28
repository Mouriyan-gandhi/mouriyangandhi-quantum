from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import numpy as np
from qiskit import QuantumCircuit, transpile
from qiskit_aer import Aer
from qiskit.quantum_info import Statevector, partial_trace, DensityMatrix

app = FastAPI()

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

def get_bloch_vectors(statevector, num_qubits):
    bloch_vectors = []
    
    # Define Pauli matrices
    X = np.array([[0, 1], [1, 0]])
    Y = np.array([[0, -1j], [1j, 0]])
    Z = np.array([[1, 0], [0, -1]])
    
    for i in range(num_qubits):
        trace_over = [q for q in range(num_qubits) if q != i]
        if len(trace_over) > 0:
            rho = partial_trace(statevector, trace_over).data
        else:
            rho = DensityMatrix(statevector).data
            
        x = np.real(np.trace(rho @ X))
        y = np.real(np.trace(rho @ Y))
        z = np.real(np.trace(rho @ Z))
        
        bloch_vectors.append({
            'qubit': i,
            'x': round(float(x), 4),
            'y': round(float(y), 4),
            'z': round(float(z), 4)
        })
        
    return bloch_vectors

@app.get("/algorithms")
def get_algorithms():
    return {
        "algorithms": [
            {
                "id": "bell_state",
                "name": "Bell State (Entanglement)",
                "description": "Creates a maximally entangled state between 2 qubits.",
                "qubits": 2
            },
            {
                "id": "quantum_teleportation",
                "name": "Quantum Teleportation",
                "description": "Teleports a quantum state from one qubit to another using entanglement.",
                "qubits": 3
            },
            {
                "id": "grovers_search",
                "name": "Grover's Search (2 Qubits)",
                "description": "Uses quantum amplitude amplification to find a marked state (|11>).",
                "qubits": 2
            },
            {
                "id": "qft",
                "name": "Quantum Fourier Transform",
                "description": "Transforms a quantum state into its basis frequency domain representations.",
                "qubits": 3
            }
        ]
    }

@app.post("/simulate")
def simulate(req: SimulationRequest):
    algo = req.algorithm
    shots = req.shots
    
    qc = None
    num_qubits = 1
    
    try:
        if algo == "bell_state":
            num_qubits = 2
            qc = QuantumCircuit(2, 2)
            qc.h(0)
            qc.cx(0, 1)
            state_qc = qc.copy()
            qc.measure([0, 1], [0, 1])
            
        elif algo == "quantum_teleportation":
            num_qubits = 3
            qc = QuantumCircuit(3, 3)
            # Prepare state to teleport: |+>
            qc.h(0)
            # Entangle 1 and 2
            qc.h(1)
            qc.cx(1, 2)
            # Teleportation
            qc.cx(0, 1)
            qc.h(0)
            
            state_qc = qc.copy()
            
            qc.measure([0, 1], [0, 1])
            qc.cx(1, 2)
            qc.cz(0, 2)
            qc.measure(2, 2)
            
        elif algo == "grovers_search":
            num_qubits = 2
            qc = QuantumCircuit(2, 2)
            qc.h([0, 1])
            qc.cz(0, 1) # Oracle for 11
            qc.h([0, 1])
            qc.z([0, 1]) # Diffuser
            qc.cz(0, 1)
            qc.h([0, 1])
            
            state_qc = qc.copy()
            qc.measure([0, 1], [0, 1])
            
        elif algo == "qft":
            num_qubits = 3
            qc = QuantumCircuit(3, 3)
            qc.x(0) # Prepare |001> input state
            
            # QFT circuit
            qc.h(2)
            qc.cp(np.pi/2, 1, 2)
            qc.cp(np.pi/4, 0, 2)
            qc.h(1)
            qc.cp(np.pi/2, 0, 1)
            qc.h(0)
            qc.swap(0, 2)
            
            state_qc = qc.copy()
            qc.measure([0, 1, 2], [0, 1, 2])
            
        else:
            return {"error": "Unknown algorithm"}

        # Run statevector simulation (for Bloch spheres)
        sv_backend = Aer.get_backend('statevector_simulator')
        sv_job = sv_backend.run(transpile(state_qc, sv_backend))
        statevector = sv_job.result().get_statevector(state_qc)
        bloch_vectors = get_bloch_vectors(statevector, num_qubits)
        
        # Run QASM simulation for probabilities
        qasm_backend = Aer.get_backend('qasm_simulator')
        qasm_job = qasm_backend.run(transpile(qc, qasm_backend), shots=shots)
        counts = qasm_job.result().get_counts(qc)
        
        # Sort and get probabilities
        total = sum(counts.values())
        probabilities = {k: v / total for k, v in sorted(counts.items())}
        
        return {
            "algorithm": algo,
            "probabilities": probabilities,
            "bloch_vectors": bloch_vectors,
            "num_qubits": num_qubits,
            "success": True
        }
    except Exception as e:
        return {"error": str(e), "success": False}
