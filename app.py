import requests
from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

WLED_IP = "192.168.68.122"
WLED_URL = f"http://{WLED_IP}/json/state"

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/state", methods=["POST"])
def set_state():
    try:
        data = request.json
        response = requests.post(WLED_URL, json=data, timeout=5)
        response.raise_for_status()
        return jsonify(response.json()), response.status_code
    except requests.exceptions.RequestException as e:
        print(f"Error communicating with WLED: {e}")
        return jsonify({"error": str(e)}), 500

@app.route("/api/state", methods=["GET"])
def get_state():
    try:
        response = requests.get(f"http://{WLED_IP}/json/state", timeout=5)
        response.raise_for_status()
        return jsonify(response.json()), response.status_code
    except requests.exceptions.RequestException as e:
        print(f"Error fetching WLED state: {e}")
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5005, debug=True)
