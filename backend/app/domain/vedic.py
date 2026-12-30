"""Traditional labels; independent of the astronomical adapter."""
SIGNS = ("Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces")
NAKSHATRAS = ("Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati")
EXALTATION = {"Sun": 0, "Moon": 1, "Mars": 9, "Mercury": 5, "Jupiter": 3, "Venus": 11, "Saturn": 6}


def dms(longitude: float) -> dict:
    seconds = round((longitude % 360) * 3600) % (360 * 3600)
    degrees, remaining = divmod(seconds, 3600)
    minutes, seconds = divmod(remaining, 60)
    return {"degrees": degrees, "minutes": minutes, "seconds": seconds}


def labels(name: str, longitude: float, ascendant: float) -> dict:
    lon = longitude % 360
    sign = int(lon / 30)
    nak = int(lon * 3 / 40)
    exalted = EXALTATION.get(name)
    dignity = "not_assigned" if exalted is None else ("exalted" if sign == exalted else "debilitated" if sign == (exalted + 6) % 12 else "neutral")
    return {"longitude_dms": dms(lon), "sign": SIGNS[sign], "sign_number": sign + 1,
            "degrees_in_sign": lon % 30, "nakshatra": NAKSHATRAS[nak],
            "pada": int((lon * 3 / 40 - nak) * 4) + 1,
            "house": (sign - int((ascendant % 360) / 30)) % 12 + 1,
            "dignity": dignity}
