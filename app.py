import pandas as pd
import numpy as np
import streamlit as st
from sklearn.ensemble import IsolationForest

st.set_page_config(page_title="Home Wiring Anomaly Detection", layout="wide")

page_style = """
<style>
body {
    color: #f5f7fa;
}
.stApp {
    background-color: #0f172a;
}
.sidebar .sidebar-content {
    background-color: #111827;
}
.stButton>button {
    background-color: #d97706;
    color: white;
    border: 1px solid #d97706;
}
.stButton>button:hover {
    background-color: #f59e0b;
    border-color: #f59e0b;
}
.section-title {
    font-size: 2.5rem;
    font-weight: 800;
    color: #f8fafc;
    margin-bottom: 0.25rem;
}
.section-subtitle {
    color: #cbd5e1;
    margin-top: 0;
    margin-bottom: 1rem;
}
.card {
    border-radius: 16px;
    padding: 24px;
    background: #111827;
    box-shadow: 0 10px 30px rgba(15, 23, 42, 0.5);
}
.metric-card {
    border-radius: 18px;
    background: #1f2937;
    padding: 20px;
    text-align: center;
}
.metric-card h3 {
    margin: 0;
    color: #f8fafc;
}
.metric-card p {
    margin: 8px 0 0;
    color: #9ca3af;
}
</style>
"""
st.markdown(page_style, unsafe_allow_html=True)

VALID_USER = {
    "email": "admin@example.com",
    "password": "Secure1234"
}

LOCATIONS = [
    {"device_id": "Sensor_LivingRoom", "location": "Living Room"},
    {"device_id": "Sensor_Kitchen", "location": "Kitchen"},
    {"device_id": "Sensor_Bedroom", "location": "Bedroom"},
    {"device_id": "Sensor_Terrace", "location": "Terrace"},
    {"device_id": "Sensor_Hall", "location": "Hall"}
]


def generate_sensor_data():
    np.random.seed(42)
    rows = []
    for sensor in LOCATIONS:
        sensor_df = pd.DataFrame({
            "time": pd.date_range(start="2025-01-01", periods=100, freq="H"),
            "current": np.random.normal(3.5, 0.7, 100),
            "device_id": sensor["device_id"],
            "location": sensor["location"]
        })
        if sensor["location"] == "Kitchen":
            sensor_df.loc[20:25, "current"] += 3.5
        if sensor["location"] == "Terrace":
            sensor_df.loc[30:33, "current"] += 4.2
        if sensor["location"] == "Hall":
            sensor_df.loc[50:52, "current"] += 4.8
        rows.append(sensor_df)
    return pd.concat(rows, ignore_index=True)


def annotate_anomalies(df):
    df = df.copy()
    model = IsolationForest(contamination=0.08, random_state=42)
    df["anomaly_flag"] = model.fit_predict(df[["current"]])
    df["anomaly"] = df["anomaly_flag"].map({1: 0, -1: 1})
    df["anomaly_type"] = "Stable"
    df.loc[df["current"] > 6.0, "anomaly_type"] = "Over-current"
    df.loc[(df["anomaly"] == 1) & (df["anomaly_type"] == "Stable"), "anomaly_type"] = "Suspicious leakage"
    df.loc[(df["current"] < 2.0) & (df["anomaly_type"] == "Stable"), "anomaly_type"] = "Suspicious leakage"
    df["alert_message"] = df.apply(
        lambda row: "Over-current detected. Reduce load and inspect wiring." if row["anomaly_type"] == "Over-current"
        else "Possible current leakage detected. Check insulation and grounding." if row["anomaly_type"] == "Suspicious leakage"
        else "Current flow is stable and within expected range.",
        axis=1
    )
    return df


def login_page():
    st.markdown("<div class='section-title'>Smart Home Wiring Security</div>", unsafe_allow_html=True)
    st.markdown("<p class='section-subtitle'>Securely sign in to monitor home wiring current flow, detect anomalies, and review safety alerts.</p>", unsafe_allow_html=True)

    with st.container():
        col1, col2 = st.columns([2, 1])
        with col1:
            with st.form("login_form", clear_on_submit=False):
                email = st.text_input("Email", placeholder="admin@example.com")
                password = st.text_input("Password", type="password", placeholder="Enter your password")
                submitted = st.form_submit_button("Login")
                if submitted:
                    email_value = email.strip().lower()
                    password_value = password.strip()
                    if email_value == VALID_USER["email"] and password_value == VALID_USER["password"]:
                        st.session_state.logged_in = True
                        st.session_state.user_email = email_value
                        st.success("Login successful. Welcome back!")
                    else:
                        st.error("Invalid email or password. Please verify and try again.")
        with col2:
            st.markdown(
                """
                <div class='card'>
                    <h3>Secure Dashboard Access</h3>
                    <p>Monitor wiring sensor health, detect current leakage, and get immediate recommendations for the affected location.</p>
                    <ul>
                        <li>Professional home wiring monitoring</li>
                        <li>Location-based anomaly detection</li>
                        <li>Safety alerts and remediation advice</li>
                    </ul>
                </div>
                """,
                unsafe_allow_html=True,
            )

    st.markdown("---")
    st.info("Use `admin@example.com` and `Secure1234` to log in.")


def sensor_input_page(sensor_data, selected_location):
    st.header("Phase 1: Sensor Input")
    st.write("Live wiring sensor data from your selected location and overall home network.")

    location_data = sensor_data[sensor_data["location"] == selected_location]
    st.markdown(f"**Selected location:** {selected_location}")

    status_counts = location_data["anomaly_type"].value_counts().to_dict()
    stable_count = status_counts.get("Stable", 0)
    over_current_count = status_counts.get("Over-current", 0)
    leakage_count = status_counts.get("Suspicious leakage", 0)

    cols = st.columns(3)
    cols[0].metric("Stable Readings", stable_count)
    cols[1].metric("Over-current Alerts", over_current_count)
    cols[2].metric("Leakage Alerts", leakage_count)

    st.subheader("Current trend")
    st.line_chart(location_data.set_index("time")["current"])

    st.subheader("Raw sensor input")
    with st.expander("View raw sensor records for this location"):
        st.dataframe(location_data[["time", "current", "anomaly_type", "alert_message"]].tail(25).reset_index(drop=True))


def anomaly_detection_page(sensor_data, selected_location):
    st.header("Phase 2: Anomaly Detection")
    location_data = sensor_data[sensor_data["location"] == selected_location]
    anomalies = location_data[location_data["anomaly"] == 1]

    st.write(f"Detecting unusual current behavior in **{selected_location}**.")

    col1, col2 = st.columns([3, 1])
    with col1:
        st.line_chart(location_data.set_index("time")["current"])
    with col2:
        st.metric("Total readings", len(location_data))
        st.metric("Anomaly rate", f"{(len(anomalies)/len(location_data)*100):.1f}%")

    if anomalies.empty:
        st.success("Current flow is stable at this location.")
    else:
        st.error(f"{len(anomalies)} anomaly event(s) detected at {selected_location}.")
        st.table(anomalies[["time", "current", "anomaly_type", "alert_message"]].reset_index(drop=True))


def alert_recommendation_page(sensor_data, selected_location):
    st.header("Phase 3: Alerts & Recommendations")
    location_data = sensor_data[sensor_data["location"] == selected_location]
    anomalies = location_data[location_data["anomaly"] == 1]
    latest_alert = anomalies.sort_values("time", ascending=False).head(1)

    if latest_alert.empty:
        st.write("No alert is currently active for this location.")
        st.info("All readings are within safe limits. Continue scheduled monitoring.")
    else:
        alert = latest_alert.iloc[0]
        st.write(f"**Alert Location:** {alert['location']}")
        st.write(f"**Alert Type:** {alert['anomaly_type']}")
        st.write(f"**Current Measured:** {alert['current']:.2f} A")
        st.write(f"**Message:** {alert['alert_message']}")
        st.subheader("Recommended Safety Actions")
        if alert["anomaly_type"] == "Over-current":
            st.write("- Reduce the electrical load on the circuit immediately.")
            st.write("- Unplug or redistribute high-power devices.")
            st.write("- Inspect wiring and connectors for overheating.")
        else:
            st.write("- Investigate possible leakage paths.")
            st.write("- Check insulation, grounding, and moisture exposure.")
            st.write("- Contact a certified electrician if needed.")


def dashboard_page():
    st.markdown("<div class='section-title'>⚡ Home Wiring Anomaly Dashboard</div>", unsafe_allow_html=True)
    st.markdown("<p class='section-subtitle'>A professional monitoring interface for home wiring current sensors, anomaly detection, and safety guidance.</p>", unsafe_allow_html=True)

    if "sensor_data" not in st.session_state:
        st.session_state.sensor_data = annotate_anomalies(generate_sensor_data())
        st.session_state.last_refresh = pd.Timestamp.now().strftime("%Y-%m-%d %H:%M:%S")

    if st.button("Refresh Sensor Input"):
        st.session_state.sensor_data = annotate_anomalies(generate_sensor_data())
        st.session_state.last_refresh = pd.Timestamp.now().strftime("%Y-%m-%d %H:%M:%S")

    sensor_data = st.session_state.sensor_data
    locations = sensor_data["location"].unique().tolist()
    if "selected_location" not in st.session_state:
        st.session_state.selected_location = locations[0]

    selected_location = st.selectbox("Select location", locations, index=locations.index(st.session_state.selected_location))
    st.session_state.selected_location = selected_location

    pages = ["Sensor Input", "Anomaly Detection", "Alerts & Recommendations"]
    current_page = st.sidebar.radio("Select phase", pages)

    with st.sidebar:
        st.markdown(
            """
            <div class='card'>
                <h3>Navigation</h3>
                <p>Choose a phase to review the current sensor input, detect anomalies, or view alerts.</p>
            </div>
            """,
            unsafe_allow_html=True,
        )
        st.header("System Summary")
        st.metric("Total Alerts", int(sensor_data["anomaly"].sum()))
        st.metric("Monitored Locations", len(locations))
        st.metric("Sensor Records", len(sensor_data))
        st.markdown(f"**Last refresh:** {st.session_state.last_refresh}")

    col1, col2, col3 = st.columns(3)
    summary = {
        "total_alerts": int(sensor_data["anomaly"].sum()),
        "locations": len(locations),
        "records": len(sensor_data)
    }
    col1.markdown("<div class='metric-card'><h3>Alerts</h3><p>{}</p></div>".format(summary["total_alerts"]), unsafe_allow_html=True)
    col2.markdown("<div class='metric-card'><h3>Locations</h3><p>{}</p></div>".format(summary["locations"]), unsafe_allow_html=True)
    col3.markdown("<div class='metric-card'><h3>Records</h3><p>{}</p></div>".format(summary["records"]), unsafe_allow_html=True)

    if current_page == "Sensor Input":
        sensor_input_page(sensor_data, selected_location)
    elif current_page == "Anomaly Detection":
        anomaly_detection_page(sensor_data, selected_location)
    else:
        alert_recommendation_page(sensor_data, selected_location)


if "logged_in" not in st.session_state:
    st.session_state.logged_in = False

if st.session_state.logged_in:
    dashboard_page()
else:
    login_page()