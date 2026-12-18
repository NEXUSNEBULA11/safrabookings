#!/usr/bin/env python3
"""Refresh assets/data/prices.json from the Travelpayouts Data API.

Cached one-way fares only — the site labels them as indicative "from"
prices. Token comes from the TRAVELPAYOUTS_TOKEN environment variable
(GitHub Actions secret); never commit a token.

Notes learned from live testing:
- Use limit=100+ and group by airline; the default small slice hides
  carriers such as flydubai (FZ).
- City codes expand: a DXB query can return SHJ departures, so store and
  display the actual origin_airport / destination_airport.
- A sanity floor drops stale/erroneous cache records (e.g. a 173 AED
  Emirates DXB-CAI record that contradicted every other fare).
"""
import gzip
import json
import os
import sys
import urllib.parse
import urllib.request
from datetime import date, datetime, timezone
from pathlib import Path

ROUTES = [
    ("DXB", "TBS"), ("DXB", "GYD"), ("DXB", "CAI"), ("DXB", "BKK"),
    ("DXB", "IST"), ("DXB", "MLE"), ("DXB", "DPS"),
    ("SHJ", "TBS"), ("SHJ", "GYD"), ("SHJ", "CAI"), ("SHJ", "SAW"),
    ("SHJ", "BKK"),
    ("AUH", "CAI"), ("AUH", "BKK"),
]
MIN_PRICE_AED = 200  # sanity floor against stale cache records
API = "https://api.travelpayouts.com/aviasales/v3/prices_for_dates"
MARKER = "743296.Zze62fdd80fa6043d88efd8c6-743296"  # public Aviasales affiliate marker

CITY = {
    "DXB": ("Dubai", "دبي"), "SHJ": ("Sharjah", "الشارقة"),
    "AUH": ("Abu Dhabi", "أبوظبي"), "TBS": ("Tbilisi", "تبليسي"),
    "GYD": ("Baku", "باكو"), "BKK": ("Bangkok", "بانكوك"),
    "CAI": ("Cairo", "القاهرة"), "SAW": ("Istanbul (Sabiha)", "إسطنبول (صبيحة)"),
    "SPX": ("Cairo (Sphinx)", "القاهرة (سفنكس)"), "IST": ("Istanbul", "إسطنبول"),
    "MLE": ("Malé", "ماليه"), "DPS": ("Bali (Denpasar)", "بالي (دنباسار)"),
}
AIRLINE = {
    "FZ": ("flydubai", "فلاي دبي"), "G9": ("Air Arabia", "العربية للطيران"),
    "EK": ("Emirates", "طيران الإمارات"), "EY": ("Etihad Airways", "الاتحاد للطيران"),
    "VF": ("AJet", "AJet"), "PC": ("Pegasus", "بيغاسوس"),
    "AI": ("Air India", "طيران الهند"), "KU": ("Kuwait Airways", "الخطوط الكويتية"),
}

OUT = Path(__file__).resolve().parent.parent / "assets" / "data" / "prices.json"


def fetch(token, origin, destination, direct):
    params = {
        "origin": origin, "destination": destination, "currency": "aed",
        "sorting": "price", "direct": str(direct).lower(),
        "one_way": "true", "limit": "100",
    }
    req = urllib.request.Request(
        API + "?" + urllib.parse.urlencode(params),
        headers={"x-access-token": token, "Accept-Encoding": "gzip"},
    )
    with urllib.request.urlopen(req, timeout=30) as resp:
        raw = resp.read()
        if resp.headers.get("Content-Encoding") == "gzip" or raw[:2] == b"\x1f\x8b":
            raw = gzip.decompress(raw)
        payload = json.loads(raw.decode("utf-8"))
    if not payload.get("success"):
        print(f"warn: {origin}-{destination} direct={direct}: {payload}", file=sys.stderr)
        return []
    return payload.get("data") or []


def main():
    token = os.environ.get("TRAVELPAYOUTS_TOKEN", "").strip()
    if not token:
        print("TRAVELPAYOUTS_TOKEN is not set", file=sys.stderr)
        return 1
    today = date.today().isoformat()
    best = {}  # (airline, origin_airport, destination_airport, direct) -> record
    for origin, destination in ROUTES:
        for direct in (True, False):
            try:
                rows = fetch(token, origin, destination, direct)
            except Exception as exc:  # keep going; other routes may succeed
                print(f"warn: {origin}-{destination} direct={direct}: {exc}", file=sys.stderr)
                continue
            for row in rows:
                price = row.get("price")
                dep = (row.get("departure_at") or "")[:10]
                airline = row.get("airline") or ""
                o_air = row.get("origin_airport") or row.get("origin") or origin
                d_air = row.get("destination_airport") or row.get("destination") or destination
                transfers = row.get("transfers", 0 if direct else 1)
                if not price or price < MIN_PRICE_AED or not dep or dep < today or not airline:
                    continue
                key = (airline, o_air, d_air, transfers == 0)
                if key in best and best[key]["price_aed"] <= price:
                    continue
                ddmm = dep[8:10] + dep[5:7]
                best[key] = {
                    "origin": origin, "destination": destination,
                    "origin_airport": o_air, "destination_airport": d_air,
                    "origin_city_en": CITY.get(o_air, (o_air, o_air))[0],
                    "origin_city_ar": CITY.get(o_air, (o_air, o_air))[1],
                    "city_en": CITY.get(d_air, (d_air, d_air))[0],
                    "city_ar": CITY.get(d_air, (d_air, d_air))[1],
                    "airline": airline,
                    "airline_name": AIRLINE.get(airline, (airline, airline))[0],
                    "airline_name_ar": AIRLINE.get(airline, (airline, airline))[1],
                    "price_aed": int(round(price)), "date": dep,
                    "direct": transfers == 0, "transfers": transfers,
                    "link": f"https://www.aviasales.com/search/{o_air}{ddmm}{d_air}1?marker={MARKER}",
                }
    flights = sorted(best.values(), key=lambda f: f["price_aed"])
    if not flights:
        print("no fares fetched; keeping existing prices.json", file=sys.stderr)
        return 1
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps({
        "updated": datetime.now(timezone.utc).date().isoformat(),
        "currency": "AED",
        "source": "Travelpayouts Data API cached one-way fares",
        "note": 'Cached "from" prices, not live guaranteed fares. Final price at booking partner.',
        "flights": flights,
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"wrote {len(flights)} fares to {OUT}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
