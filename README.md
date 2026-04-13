# Intelligent Energy Loss Detection Ecosystem

This project simulates smart home wiring sensors and applies an AI model to detect current anomalies, such as over-current or potential leakage, in specific locations. The results are visualized in a professional dashboard with a login page, location-based input selection, alert messages, and safety recommendations.

## Features

- Simulates data from multiple IoT devices
- Uses Isolation Forest AI model for anomaly detection
- Interactive dashboard with device selection
- Real-time simulation with refresh button

## Requirements

- Python 3.13+
- streamlit
- pandas
- numpy
- scikit-learn

## Installation

1. Clone the repository
2. Create a virtual environment: `python -m venv .venv`
3. Activate: `.venv\Scripts\activate` (Windows)
4. Install dependencies: `pip install -r requirements.txt`

## Usage

### React frontend

1. Install dependencies:
   ```bash
   npm install
   ```
2. Run the React app:
   ```bash
   npm run dev
   ```
3. Open the local URL shown in the terminal.

### Python backend (optional)

- `app.py`: existing Streamlit simulation app
- `requirements.txt`: Python dependencies

## Files

- `src/App.jsx`: React application logic
- `src/App.css`: React app styling
- `src/main.jsx`: React entry point
- `index.html`: React root HTML page
- `package.json`: React project dependencies

## License

MIT