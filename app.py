from flask import Flask, render_template, request
import requests
from datetime import datetime

app = Flask(__name__)

API_KEY = "YOUR_API_KEY"  # replace with your key
CURRENT_URL = "http://api.openweathermap.org/data/2.5/weather"
FORECAST_URL = "http://api.openweathermap.org/data/2.5/forecast"
IPINFO_URL = "http://ipinfo.io/json"


@app.route("/", methods=["GET", "POST"])
def home():
    weather_data = None
    forecast_data = None
    city = None
    units = request.form.get("units", "metric")  # default to Celsius
    unit_symbol = "°C" if units == "metric" else "°F"

    if request.method == "POST":
        # City from input OR detect via IP
        city = request.form.get("city")
        if not city:
            try:
                ip_data = requests.get(IPINFO_URL).json()
                city = ip_data.get("city", "London")  # fallback
            except:
                city = "London"

        # --- Current weather ---
        current_url = f"{CURRENT_URL}?q={city}&appid={API_KEY}&units={units}"
        current_response = requests.get(current_url)

        if current_response.status_code == 200:
            current_json = current_response.json()
            weather_data = {
                "city": current_json["name"],
                "condition": current_json["weather"][0]["description"].title(),
                "temperature": current_json["main"]["temp"],
                "feels_like": current_json["main"]["feels_like"],
                "temp_min": current_json["main"]["temp_min"],
                "temp_max": current_json["main"]["temp_max"],
                "humidity": current_json["main"]["humidity"],
                "pressure": current_json["main"]["pressure"],
                "wind": current_json["wind"]["speed"],
                "sunrise": datetime.fromtimestamp(current_json["sys"]["sunrise"]).strftime("%H:%M"),
                "sunset": datetime.fromtimestamp(current_json["sys"]["sunset"]).strftime("%H:%M"),
                "icon": current_json["weather"][0]["icon"]
            }

            # --- 5-day forecast (every 3 hours → pick one per day) ---
            forecast_url = f"{FORECAST_URL}?q={city}&appid={API_KEY}&units={units}"
            forecast_response = requests.get(forecast_url)

            if forecast_response.status_code == 200:
                forecast_json = forecast_response.json()
                forecast_data = []
                for i in range(0, len(forecast_json["list"]), 8):  # one per day
                    day = forecast_json["list"][i]
                    forecast_data.append({
                        "date": day["dt_txt"].split(" ")[0],
                        "condition": day["weather"][0]["description"].title(),
                        "temp": day["main"]["temp"],
                        "wind": day["wind"]["speed"],
                        "icon": day["weather"][0]["icon"]
                    })
            else:
                forecast_data = {"error": "Unable to fetch forecast."}
        else:
            weather_data = {"error": "City not found!"}

    return render_template("index.html",
                           weather=weather_data,
                           forecast=forecast_data,
                           city=city,
                           units=units,
                           unit_symbol=unit_symbol)


if __name__ == "__main__":
    app.run(debug=True)
