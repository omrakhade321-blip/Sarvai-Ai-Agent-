from typing import List, Dict, Any, Optional
from datetime import datetime

MANDI_DATA: List[Dict[str, Any]] = [
    {
        "commodity": "Onion (कांदा)",
        "variety": "Red / Nasik Special",
        "market": "Lasalgaon",
        "district": "Nashik",
        "state": "Maharashtra",
        "min_price": 1850,
        "max_price": 2720,
        "modal_price": 2350,
        "unit": "Rs / Quintal",
        "trend": "up",
        "change_percent": 3.5,
        "arrivals_tonnes": 1420,
        "updated_at": "Today"
    },
    {
        "commodity": "Wheat (गहू)",
        "variety": "Lokwan / Sharbati",
        "market": "Indore APMC",
        "district": "Indore",
        "state": "Madhya Pradesh",
        "min_price": 2400,
        "max_price": 3150,
        "modal_price": 2780,
        "unit": "Rs / Quintal",
        "trend": "stable",
        "change_percent": 0.2,
        "arrivals_tonnes": 3100,
        "updated_at": "Today"
    },
    {
        "commodity": "Cotton (कापूस)",
        "variety": "Medium Staple (Bt)",
        "market": "Rajkot Mandi",
        "district": "Rajkot",
        "state": "Gujarat",
        "min_price": 6800,
        "max_price": 7650,
        "modal_price": 7250,
        "unit": "Rs / Quintal",
        "trend": "up",
        "change_percent": 1.8,
        "arrivals_tonnes": 890,
        "updated_at": "Today"
    },
    {
        "commodity": "Soybean (सोयाबीन)",
        "variety": "Yellow Standard",
        "market": "Nagpur APMC",
        "district": "Nagpur",
        "state": "Maharashtra",
        "min_price": 4200,
        "max_price": 4850,
        "modal_price": 4620,
        "unit": "Rs / Quintal",
        "trend": "down",
        "change_percent": -1.2,
        "arrivals_tonnes": 2150,
        "updated_at": "Today"
    },
    {
        "commodity": "Tomato (टोमॅटो)",
        "variety": "Hybrid Desi",
        "market": "Pune Gultekdi",
        "district": "Pune",
        "state": "Maharashtra",
        "min_price": 1200,
        "max_price": 2100,
        "modal_price": 1650,
        "unit": "Rs / Quintal",
        "trend": "up",
        "change_percent": 4.2,
        "arrivals_tonnes": 680,
        "updated_at": "Today"
    },
    {
        "commodity": "Basmati Rice (तांदूळ)",
        "variety": "Pusa 1121 / 1509",
        "market": "Khanna Mandi",
        "district": "Ludhiana",
        "state": "Punjab",
        "min_price": 3400,
        "max_price": 4300,
        "modal_price": 3950,
        "unit": "Rs / Quintal",
        "trend": "stable",
        "change_percent": 0.5,
        "arrivals_tonnes": 4200,
        "updated_at": "Today"
    },
    {
        "commodity": "Chana / Gram (हरभरा)",
        "variety": "Desi Bold",
        "market": "Kota Mandi",
        "district": "Kota",
        "state": "Rajasthan",
        "min_price": 5400,
        "max_price": 6100,
        "modal_price": 5820,
        "unit": "Rs / Quintal",
        "trend": "up",
        "change_percent": 2.1,
        "arrivals_tonnes": 1100,
        "updated_at": "Today"
    },
    {
        "commodity": "Potato (बटाटा)",
        "variety": "Kufri Jyoti / Chipsona",
        "market": "Agra Mandi",
        "district": "Agra",
        "state": "Uttar Pradesh",
        "min_price": 1150,
        "max_price": 1650,
        "modal_price": 1420,
        "unit": "Rs / Quintal",
        "trend": "down",
        "change_percent": -0.8,
        "arrivals_tonnes": 5400,
        "updated_at": "Today"
    }
]

class MandiService:
    @staticmethod
    def get_all_rates(query: Optional[str] = None, state: Optional[str] = None) -> List[Dict[str, Any]]:
        results = MANDI_DATA
        if query:
            q = query.lower()
            results = [
                m for m in results 
                if q in m["commodity"].lower() or q in m["market"].lower() or q in m["variety"].lower()
            ]
        if state:
            s = state.lower()
            results = [m for m in results if s in m["state"].lower()]
        return results

    @staticmethod
    def get_commodity_summary(commodity_name: str) -> Optional[Dict[str, Any]]:
        q = commodity_name.lower()
        for item in MANDI_DATA:
            if q in item["commodity"].lower():
                return item
        return None

mandi_service = MandiService()

