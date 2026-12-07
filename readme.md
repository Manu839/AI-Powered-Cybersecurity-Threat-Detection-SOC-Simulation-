# 🛡️ AI-Powered Cybersecurity Threat Detection (SOC Simulation)

An AI-powered Security Operations Center (SOC) simulation that combines **Network Intrusion Detection, Machine Learning, Rule-Based Detection, FastAPI, MongoDB, and a React Dashboard** to monitor, detect, classify, and visualize cybersecurity events.

The project demonstrates two different security workflows:
1. **Live Network Detection using Snort IDS on Linux**
2. **Application-Based Attack Simulation** for Normal, Port Scan, Brute Force, and DoS scenarios.

---

## 📌 Project Overview

Traditional security monitoring involves analyzing network activity, identifying suspicious behaviour, and managing security alerts.

This project implements a simplified SOC environment where security events can be generated, detected, processed, stored, and visualized through a centralized dashboard.

It combines:
- Snort IDS for network-based intrusion detection.
- A custom JSON/YAML rule engine for rule-based detection.
- A Random Forest machine learning model for binary classification.
- FastAPI for backend services and REST APIs.
- MongoDB for storing security events, alerts, and predictions.
- React for the interactive SOC dashboard.

## 🎯 Project Objectives

- Monitor network activity using an Intrusion Detection System.
- Detect suspicious events using predefined security rules.
- Apply machine learning to classify compatible network-flow records.
- Simulate different cybersecurity attack scenarios.
- Store security events, alerts, and predictions in MongoDB.
- Visualize security information through a centralized dashboard.

---

## ⚙️ Technology Stack

| Category | Technologies |
|---|---|
| Programming Languages | Python, JavaScript |
| Frontend | React.js, Vite, Tailwind CSS |
| Backend | Python, FastAPI, Pydantic |
| Database | MongoDB, PyMongo |
| Machine Learning | Scikit-learn, Random Forest |
| Dataset | UNSW-NB15 |
| Intrusion Detection | Snort 2.9.20 |
| Rule Engine | Custom JSON/YAML Rules |
| Operating Environment | Windows 11, WSL Ubuntu 24.04 |
| Development Tools | VS Code, Git, GitHub |

---

## 🏗️ System Architecture

The system has two primary input paths that connect to the backend and SOC dashboard.

```text
                    AI-POWERED SOC SYSTEM
                             |
             +---------------+---------------+
             |                               |
      DEMONSTRATION 1                  DEMONSTRATION 2
       Linux + Snort                 Application Simulation
             |                               |
       Network Traffic               Normal / Port Scan
             |                       Brute Force / DoS
        Snort IDS                            |
             |                               |
       Python Bridge                         |
             |                               |
             +---------------+---------------+
                             |
                          FastAPI
                             |
             +---------------+---------------+
             |               |               |
         Rule Engine      ML Service       APIs
             |               |               |
             +---------------+---------------+
                             |
                          MongoDB
                             |
                       React Dashboard
                             |
             +---------------+---------------+
             |               |               |
          Dashboard        Alerts         Analytics
                             |
                         Predictions
                         Simulation
```

### Main Components

**1. Snort IDS**
- Monitors network traffic in the Linux environment.
- Uses custom Snort rules to identify matching network activity.
- Generates alerts when configured rules are triggered.

**2. Python Snort Bridge**
- Reads Snort alert records.
- Extracts relevant information such as SID, protocol, and IP addresses.
- Sends detected events to the FastAPI backend.
- Allows Snort alerts to be stored in MongoDB.

**3. Custom Rule Engine**
- Uses project-defined JSON/YAML rules.
- Evaluates incoming security events.
- Identifies events matching configured conditions.
- Creates rule-based alerts.

**4. Machine Learning Service**
- Uses a trained Random Forest classifier.
- Processes compatible network-flow feature records.
- Predicts whether a record belongs to the normal or attack class.

**5. FastAPI Backend**
- Provides REST API endpoints.
- Processes security events and simulation requests.
- Connects detection services with MongoDB.

**6. MongoDB**
- Stores security events.
- Stores generated alerts.
- Stores machine learning predictions.

**7. React Dashboard**
- Provides a centralized interface.
- Displays events, alerts, predictions, and analytics.
- Allows users to run controlled attack simulations.

---

## 🔍 Two Security Demonstrations

### Demonstration 1: Live Network Detection Using Snort IDS

This demonstration uses Linux (Ubuntu 24.04 through WSL) to monitor actual network traffic.

**Workflow:**

1. Start Snort on the Linux network interface.
2. Generate ICMP ping traffic from Linux to the Windows host.
3. Snort detects the traffic using the configured local rule.
4. The Python bridge reads the generated Snort alert.
5. The bridge sends the event to FastAPI.
6. FastAPI stores the event in MongoDB.
7. The event can then be viewed through the SOC dashboard.

**Example Snort Rule:**

```text
alert icmp any any -> any any (msg:"AI-SOC ICMP Ping Detected"; sid:1000001; rev:1;)
```

**Rule Details:**
- Protocol: ICMP
- Rule ID (SID): 1000001
- Detection: ICMP traffic
- Alert Message: AI-SOC ICMP Ping Detected

### Demonstration 2: Application-Based Attack Simulation

The project also includes a simulation module that generates controlled traffic scenarios through the FastAPI backend.

| Scenario | Description |
|---|---|
| Normal | Generates baseline normal traffic |
| Port Scan | Simulates port-scanning activity |
| Brute Force | Simulates repeated login attempts |
| DoS | Simulates high-volume traffic intended to affect service availability |

**Workflow:**

1. Open the Simulation page in the React dashboard.
2. Select a simulation scenario.
3. The frontend sends a request to the FastAPI simulation endpoint.
4. The backend generates the corresponding simulation records.
5. The results can be reviewed through the application's event and alert views.

> Note: This is an application-based simulation for controlled testing. It is separate from the live Snort IDS demonstration.

---

## 🤖 Machine Learning Model

The project uses the **UNSW-NB15 dataset** to train a Random Forest model for binary network-traffic classification.

### Dataset Information

| Parameter | Value |
|---|---:|
| Dataset | UNSW-NB15 |
| Training Records | 175,341 |
| Testing Records | 82,332 |
| Input Features | 42 |
| Algorithm | Random Forest |
| Classification | Binary Classification |

### Model Evaluation Results

| Evaluation Metric | Score |
|---|---:|
| Accuracy | 90.37% |
| Precision | 86.76% |
| Recall | 97.36% |
| F1-Score | 91.76% |
| ROC-AUC | 98.50% |

### Preprocessing

The machine learning pipeline includes:

- Numerical feature imputation using median values.
- Categorical feature imputation using the most frequent value.
- One-hot encoding for categorical features.
- Feature preprocessing using Scikit-learn's `ColumnTransformer`.
- Random Forest model training and evaluation.

The trained preprocessing and classification pipeline is saved as:

```text
ml-model/models/random_forest_binary.joblib
```

> **Important:** The above metrics represent evaluation on the UNSW-NB15 test dataset. They do not represent live network detection accuracy.

---

## 🔌 Backend API Endpoints

The FastAPI backend provides endpoints for managing events, predictions, simulations, and alerts.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/events/` | Submit and store security events |
| GET | `/api/events/` | Retrieve security events |
| POST | `/api/detection/predict` | Generate ML predictions |
| POST | `/api/simulation` | Generate simulation scenarios |
| GET | `/api/alerts/` | Retrieve security alerts |
| GET | `/api/predictions/` | Retrieve ML predictions |

### API Documentation

After starting the backend, open:

```text
http://127.0.0.1:8000/docs
```

FastAPI Swagger UI provides an interactive interface for testing the available endpoints.

---

## 🗄️ Database Structure

The project uses MongoDB with the database name:

```text
ai_soc_database
```

The main collections are:

| Collection | Purpose |
|---|---|
| `security_events` | Stores incoming security events |
| `alerts` | Stores generated security alerts |
| `predictions` | Stores machine learning prediction results |

---

## 🖥️ Dashboard Modules

The React frontend contains the following pages:

| Module | Functionality |
|---|---|
| Dashboard | Overview of security activity |
| Alerts | View and review detected alerts |
| Predictions | View machine learning results |
| Analytics | View security event and detection summaries |
| Simulation | Run controlled attack scenarios |
| Settings | Application configuration interface |

---

## 🚀 Installation and Setup

### Prerequisites

Install the following tools before running the project:

- Python 3.10 or later
- Node.js and npm
- MongoDB Community Server
- MongoDB Compass (optional)
- Git
- VS Code

For the Snort demonstration:
- WSL2
- Ubuntu 24.04
- Snort 2.9.20

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/AI-SOC-Detection.git
```

Navigate into the project:

```bash
cd AI-SOC-Detection
```

### 2. Backend Setup

Create a Python virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file in the project root:

```env
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=ai_soc_database
```

Make sure MongoDB Community Server is running.

### 4. Start the Backend

From the project root:

```bash
uvicorn backend.app.main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 5. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the React development server:

```bash
npm run dev
```

Open the local URL displayed by Vite, usually:

```text
http://localhost:5173
```

### 6. Snort IDS Setup (Linux)

Install Snort in Ubuntu 24.04 and configure the local rule in:

```text
/etc/snort/rules/local.rules
```

Add the ICMP detection rule:

```text
alert icmp any any -> any any (msg:"AI-SOC ICMP Ping Detected"; sid:1000001; rev:1;)
```

Test the Snort configuration:

```bash
sudo snort -T -c /etc/snort/snort.conf
```

Start Snort:

```bash
sudo snort -i eth0 -c /etc/snort/snort.conf -A console
```

Run the Snort-to-FastAPI bridge from another Linux terminal:

```bash
sudo python3 ~/snort_to_fastapi.py
```

The bridge must be configured with the reachable FastAPI host address and the correct Snort alert log path for your environment.

---

## 📂 Project Structure

The following is a high-level view of the project organization. Adjust folder names if your repository differs.

```text
AI-SOC-Detection/
│
├── backend/
│   └── app/
│       ├── main.py
│       ├── config.py
│       ├── database.py
│       ├── schemas/
│       ├── routes/
│       └── services/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── ...
│   ├── package.json
│   └── ...
│
├── ml-model/
│   ├── models/
│   │   └── random_forest_binary.joblib
│   ├── preprocessing.py
│   ├── train.py
│   ├── predict.py
│   └── ...
│
├── .env
├── .gitignore
├── requirements.txt
└── README.md
```

---

## 🧪 Testing

The following project components have been tested:

- Random Forest model training and evaluation.
- FastAPI backend startup and API requests.
- MongoDB event and prediction storage.
- JSON/YAML rule engine.
- Snort ICMP detection rule.
- Snort-to-FastAPI event forwarding.
- Application-based attack simulations.
- React dashboard and backend integration.

---

## ⚠️ Current Scope and Limitations

- This project is a SOC simulation prototype, not a production-grade Security Operations Center.
- Snort alerts currently forward basic alert details to the backend.
- Basic Snort alert records do not contain all 42 features required by the trained Random Forest model.
- Therefore, the current Snort bridge does not automatically run ML prediction on the same Snort alert.
- Hybrid detection should only be considered implemented when independent ML and rule/IDS detections are successfully correlated.
- Network monitoring through WSL is limited to traffic visible on the selected virtual interface.

---

## 🔮 Future Improvements

- Validate network-flow feature extraction against the UNSW-NB15 feature definitions.
- Integrate compatible network-flow records with the ML prediction API.
- Implement event correlation between Snort, the rule engine, and ML predictions.
- Improve dashboard visualizations and reporting.
- Add further detection rules and testing scenarios.

---

## 🎓 Project Information

**Project Title:** AI-Powered Cybersecurity Threat Detection (SOC Simulation)

**Domain:** Cybersecurity, Artificial Intelligence, Machine Learning

**Core Technologies:** Snort, Python, FastAPI, MongoDB, React, Scikit-learn

**Dataset:** UNSW-NB15

---

## 👨‍💻 Author

**Manu**

GitHub: [Manu839](https://github.com/Manu839)

---

## 📜 License

This project is developed for academic and educational purposes. Add an appropriate open-source license file if you intend to distribute the project under a specific license.
