#include <ESP8266WiFi.h>
#include <FirebaseESP8266.h>
#include <Wire.h>
#include <Adafruit_Sensor.h>
#include <Adafruit_BMP085_U.h>
#include <DHT.h>
#include <DHT_U.h>

// ================= CONFIGURATION ===================
#define WIFI_SSID "Aarjuman"
#define WIFI_PASSWORD "Aadarsan1234!@#$"

#define FIREBASE_HOST "dht11-5a7ee-default-rtdb.firebaseio.com"
#define FIREBASE_AUTH "4Ja8ygB037M7fqy5dwonHc37aBxT4ZoK7C4KMAVC"

#define DHTPIN 14
#define DHTTYPE DHT11

// =============== SENSOR CLASS ======================
class SensorReader {
  private:
    DHT dht;
    Adafruit_BMP085_Unified bmp;
    float dhtTemp, dhtHumidity, bmpTemp, pressure, altitude;

  public:
    SensorReader() : dht(DHTPIN, DHTTYPE), bmp(10085) {}

    void begin() {
      dht.begin();
      if (!bmp.begin()) {
        Serial.println("BMP180 not found!");
        while (1);
      }
    }

    bool readSensors() {
      dhtTemp = dht.readTemperature();
      dhtHumidity = dht.readHumidity();

      sensors_event_t event;
      bmp.getEvent(&event);

      if (event.pressure) {
        bmp.getTemperature(&bmpTemp);
        pressure = event.pressure;
        altitude = bmp.pressureToAltitude(1013.25, pressure);
        return !(isnan(dhtTemp) || isnan(dhtHumidity));
      } else {
        Serial.println("BMP180 read failed!");
        return false;
      }
    }

    float getTemp() { return dhtTemp; }
    float getHumidity() { return dhtHumidity; }
    float getPressure() { return pressure; }
    float getAltitude() { return altitude; }
};

// ================ GLOBALS ========================
SensorReader sensors;
FirebaseData fbdo;
FirebaseAuth auth;
FirebaseConfig config;

// ================= SETUP =========================
void setup() {
  Serial.begin(115200);

  sensors.begin();

  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Connecting to Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nConnected to Wi-Fi");

  config.host = FIREBASE_HOST;
  config.signer.tokens.legacy_token = FIREBASE_AUTH;
  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);
  Serial.println("Firebase initialized");
}

// ================= LOOP ==========================
void loop() {
  if (sensors.readSensors()) {
    Serial.println("Sending data to Firebase...");
    Serial.print("DHT Temp: "); Serial.println(sensors.getTemp());
    Serial.print("Humidity: "); Serial.println(sensors.getHumidity());
    Serial.print("Pressure: "); Serial.println(sensors.getPressure());
    Serial.print("Altitude: "); Serial.println(sensors.getAltitude());

    Firebase.setFloat(fbdo, "/environment/dht_temp", sensors.getTemp());
    Firebase.setFloat(fbdo, "/environment/humidity", sensors.getHumidity());
    Firebase.setFloat(fbdo, "/environment/pressure", sensors.getPressure());
    Firebase.setFloat(fbdo, "/environment/altitude", sensors.getAltitude());
  } else {
    Serial.println("Sensor reading failed!");
  }

  delay(5000);
}
