#!/usr/bin/env python3
"""
81 il merkezi için NASA POWER (Prediction Of Worldwide Energy Resources) klimatoloji
verisini çeker ve src/data/solarClimate.json olarak kaydeder.

Kaynak: NASA Langley Research Center POWER Project, Climatology API v2
         https://power.larc.nasa.gov/  (community=RE, 2001-2025 ortalamaları)

Çekilen parametreler (aylık ortalama):
  ALLSKY_SFC_SW_DWN       Yatay düzleme gelen global ışınım (GHI)     kWh/m²/gün
  SI_EF_TILTED_SURFACE    Güneye bakan sabit eğimli yüzey ışınımı     kWh/m²/gün
                          (yatay, enlem-15°, enlem, enlem+15°, dikey)
  T2M                     2 m hava sıcaklığı ortalaması               °C
  T2M_RANGE               Günlük sıcaklık genliği ortalaması          °C
  T2M_MIN                 Dönemin en düşük hava sıcaklığı             °C (string Voc tasarımı)

Kullanım:  python3 scripts/fetch-nasa-power.py
"""
import json
import time
import urllib.request
from pathlib import Path

# (plaka, il, bölge, enlem, boylam) — il merkezleri
CITIES = [
    ("01", "Adana", "Akdeniz", 37.0000, 35.3213),
    ("02", "Adıyaman", "Güneydoğu Anadolu", 37.7648, 38.2786),
    ("03", "Afyonkarahisar", "Ege", 38.7507, 30.5567),
    ("04", "Ağrı", "Doğu Anadolu", 39.7191, 43.0503),
    ("05", "Amasya", "Karadeniz", 40.6499, 35.8353),
    ("06", "Ankara", "İç Anadolu", 39.9334, 32.8597),
    ("07", "Antalya", "Akdeniz", 36.8969, 30.7133),
    ("08", "Artvin", "Karadeniz", 41.1828, 41.8183),
    ("09", "Aydın", "Ege", 37.8560, 27.8416),
    ("10", "Balıkesir", "Marmara", 39.6484, 27.8826),
    ("11", "Bilecik", "Marmara", 40.1451, 29.9799),
    ("12", "Bingöl", "Doğu Anadolu", 38.8847, 40.4939),
    ("13", "Bitlis", "Doğu Anadolu", 38.4006, 42.1095),
    ("14", "Bolu", "Karadeniz", 40.7392, 31.6089),
    ("15", "Burdur", "Akdeniz", 37.7203, 30.2908),
    ("16", "Bursa", "Marmara", 40.1885, 29.0610),
    ("17", "Çanakkale", "Marmara", 40.1553, 26.4142),
    ("18", "Çankırı", "İç Anadolu", 40.6013, 33.6134),
    ("19", "Çorum", "Karadeniz", 40.5506, 34.9556),
    ("20", "Denizli", "Ege", 37.7765, 29.0864),
    ("21", "Diyarbakır", "Güneydoğu Anadolu", 37.9144, 40.2306),
    ("22", "Edirne", "Marmara", 41.6818, 26.5623),
    ("23", "Elazığ", "Doğu Anadolu", 38.6810, 39.2264),
    ("24", "Erzincan", "Doğu Anadolu", 39.7500, 39.5000),
    ("25", "Erzurum", "Doğu Anadolu", 39.9000, 41.2700),
    ("26", "Eskişehir", "İç Anadolu", 39.7767, 30.5206),
    ("27", "Gaziantep", "Güneydoğu Anadolu", 37.0662, 37.3833),
    ("28", "Giresun", "Karadeniz", 40.9128, 38.3895),
    ("29", "Gümüşhane", "Karadeniz", 40.4386, 39.5086),
    ("30", "Hakkari", "Doğu Anadolu", 37.5833, 43.7333),
    ("31", "Hatay", "Akdeniz", 36.4018, 36.3498),
    ("32", "Isparta", "Akdeniz", 37.7648, 30.5566),
    ("33", "Mersin", "Akdeniz", 36.8000, 34.6333),
    ("34", "İstanbul", "Marmara", 41.0082, 28.9784),
    ("35", "İzmir", "Ege", 38.4192, 27.1287),
    ("36", "Kars", "Doğu Anadolu", 40.6167, 43.1000),
    ("37", "Kastamonu", "Karadeniz", 41.3887, 33.7827),
    ("38", "Kayseri", "İç Anadolu", 38.7312, 35.4787),
    ("39", "Kırklareli", "Marmara", 41.7333, 27.2167),
    ("40", "Kırşehir", "İç Anadolu", 39.1425, 34.1709),
    ("41", "Kocaeli", "Marmara", 40.8533, 29.8815),
    ("42", "Konya", "İç Anadolu", 37.8667, 32.4833),
    ("43", "Kütahya", "Ege", 39.4167, 29.9833),
    ("44", "Malatya", "Doğu Anadolu", 38.3552, 38.3095),
    ("45", "Manisa", "Ege", 38.6191, 27.4289),
    ("46", "Kahramanmaraş", "Akdeniz", 37.5858, 36.9371),
    ("47", "Mardin", "Güneydoğu Anadolu", 37.3212, 40.7245),
    ("48", "Muğla", "Ege", 37.2153, 28.3636),
    ("49", "Muş", "Doğu Anadolu", 38.9462, 41.7539),
    ("50", "Nevşehir", "İç Anadolu", 38.6939, 34.6857),
    ("51", "Niğde", "İç Anadolu", 37.9667, 34.6833),
    ("52", "Ordu", "Karadeniz", 40.9839, 37.8764),
    ("53", "Rize", "Karadeniz", 41.0201, 40.5234),
    ("54", "Sakarya", "Marmara", 40.6940, 30.4358),
    ("55", "Samsun", "Karadeniz", 41.2928, 36.3313),
    ("56", "Siirt", "Güneydoğu Anadolu", 37.9333, 41.9500),
    ("57", "Sinop", "Karadeniz", 42.0231, 35.1531),
    ("58", "Sivas", "İç Anadolu", 39.7477, 37.0179),
    ("59", "Tekirdağ", "Marmara", 40.9833, 27.5167),
    ("60", "Tokat", "Karadeniz", 40.3167, 36.5500),
    ("61", "Trabzon", "Karadeniz", 41.0015, 39.7178),
    ("62", "Tunceli", "Doğu Anadolu", 39.3074, 39.4388),
    ("63", "Şanlıurfa", "Güneydoğu Anadolu", 37.1591, 38.7969),
    ("64", "Uşak", "Ege", 38.6823, 29.4082),
    ("65", "Van", "Doğu Anadolu", 38.4891, 43.4089),
    ("66", "Yozgat", "İç Anadolu", 39.8181, 34.8147),
    ("67", "Zonguldak", "Karadeniz", 41.4564, 31.7987),
    ("68", "Aksaray", "İç Anadolu", 38.3687, 34.0370),
    ("69", "Bayburt", "Karadeniz", 40.2552, 40.2249),
    ("70", "Karaman", "İç Anadolu", 37.1759, 33.2287),
    ("71", "Kırıkkale", "İç Anadolu", 39.8468, 33.5153),
    ("72", "Batman", "Güneydoğu Anadolu", 37.8812, 41.1351),
    ("73", "Şırnak", "Güneydoğu Anadolu", 37.5164, 42.4611),
    ("74", "Bartın", "Karadeniz", 41.6344, 32.3375),
    ("75", "Ardahan", "Doğu Anadolu", 41.1105, 42.7022),
    ("76", "Iğdır", "Doğu Anadolu", 39.9237, 44.0450),
    ("77", "Yalova", "Marmara", 40.6500, 29.2667),
    ("78", "Karabük", "Karadeniz", 41.2061, 32.6204),
    ("79", "Kilis", "Güneydoğu Anadolu", 36.7184, 37.1212),
    ("80", "Osmaniye", "Akdeniz", 37.0742, 36.2478),
    ("81", "Düzce", "Karadeniz", 40.8438, 31.1565),
]

MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]
PARAMS = "ALLSKY_SFC_SW_DWN,ALLSKY_SFC_SW_DIFF,SI_EF_TILTED_SURFACE,T2M,T2M_RANGE,T2M_MIN"
URL = (
    "https://power.larc.nasa.gov/api/temporal/climatology/point"
    "?parameters={p}&community=RE&longitude={lon}&latitude={lat}&format=JSON"
)


def fetch(lat: float, lon: float) -> dict:
    url = URL.format(p=PARAMS, lat=lat, lon=lon)
    for attempt in range(4):
        try:
            with urllib.request.urlopen(url, timeout=60) as r:
                return json.load(r)
        except Exception as exc:  # noqa: BLE001
            wait = 3 * (attempt + 1)
            print(f"   retry {attempt + 1} after error: {exc} (wait {wait}s)")
            time.sleep(wait)
    raise RuntimeError(f"NASA POWER fetch failed for {lat},{lon}")


def monthly(param: dict) -> list[float]:
    return [round(float(param[m]), 3) for m in MONTHS]


def main() -> None:
    out = []
    for plate, name, region, lat, lon in CITIES:
        d = fetch(lat, lon)
        p = d["properties"]["parameter"]
        elev = d["geometry"]["coordinates"][2]
        rec = {
            "plate": plate,
            "name": name,
            "region": region,
            "lat": lat,
            "lon": lon,
            "elevationM": round(float(elev)),
            "ghi": monthly(p["ALLSKY_SFC_SW_DWN"]),
            "dhi": monthly(p["ALLSKY_SFC_SW_DIFF"]),
            "poaLatMinus15": monthly(p["SI_TILTED_AVG_LAT_MINUS15"]),
            "poaLatitude": monthly(p["SI_TILTED_AVG_LATITUDE"]),
            "t2m": monthly(p["T2M"]),
            "t2mRange": monthly(p["T2M_RANGE"]),
            "t2mMinRecord": round(min(float(p["T2M_MIN"][m]) for m in MONTHS), 1),
        }
        if any(v < 0 for v in rec["ghi"] + rec["dhi"] + rec["poaLatMinus15"] + rec["poaLatitude"]):
            raise RuntimeError(f"fill value detected for {name}")
        ghi_year = sum(v * dm for v, dm in zip(rec["ghi"], [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]))
        print(f"{plate} {name:<15} GHI={ghi_year:7.0f} kWh/m²·yıl  Tmin={rec['t2mMinRecord']}")
        out.append(rec)
        time.sleep(0.4)

    payload = {
        "source": "NASA Langley Research Center (LaRC) POWER Project — Climatology API v2 (community=RE)",
        "sourceUrl": "https://power.larc.nasa.gov/",
        "period": "2001-2025 aylık klimatolojik ortalamalar",
        "fetchedAt": time.strftime("%Y-%m-%d"),
        "units": {
            "ghi": "kWh/m²/gün (yatay global)",
            "dhi": "kWh/m²/gün (yatay yayılı/diffuse)",
            "poaLatMinus15": "kWh/m²/gün (güney yönlü, eğim = enlem − 15°)",
            "poaLatitude": "kWh/m²/gün (güney yönlü, eğim = enlem)",
            "t2m": "°C",
            "t2mRange": "°C",
            "t2mMinRecord": "°C",
        },
        "cities": out,
    }
    target = Path(__file__).resolve().parent.parent / "src" / "data" / "solarClimate.json"
    target.write_text(json.dumps(payload, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"\nWrote {len(out)} cities -> {target}")


if __name__ == "__main__":
    main()
