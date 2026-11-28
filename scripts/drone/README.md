# Drónképek (PIX4Dfields) → weboldal

A PIX4Dfields `.p4z` exportjai tömörítetlen ZIP-ek; a szkriptek kicsomagolás nélkül, közvetlenül olvassák a GeoTIFF-eket.
Forrás: `D:\drón_projekt\apphoz_2026\` (USB-lemez), egy mappa = egy repülés.

```bash
# a PostGIS saját PROJ-adatbázisa ütközik a rasterioéval, ezért:
PD=$(py -c "import rasterio,os;print(os.path.join(os.path.dirname(rasterio.__file__),'proj_data'))")
export PROJ_LIB="$PD" PROJ_DATA="$PD" PYTHONIOENCODING=utf-8

# 1) áttekintő vázlatok: tábla vízszintesre forgatva, jelölésekkel (FLIGHTS a draft.py-ban)
py -I scripts/drone/draft.py "D:/drón_projekt/apphoz_2026" <kimenet> [HE_0301 LK_0410 ...]

# 2) kivágás teljes felbontásban a vázlat 25 m-es rácsa szerint (pl. K2–N5), ortofotó + hőkép pixelre illesztve,
#    a mintavételi pontok %-os helyével (JSON)
P4_ROOT="D:/drón_projekt/apphoz_2026" py -I scripts/drone/crop.py <kimenet> HE_0301 K2 N5 HE_0301_K2-N5 ortho termal
```

A webes JPEG (2560 px széles, minőség 82) a kivágásból készül; a felület ~1,2-es képarányú keretbe „cover” módon
illeszt, ezért a négyzetes kivágást fent/lent igazítjuk (035: y 12–95 %), és a JSON %-os koordinátáit ehhez számoljuk át.
A 2026-os hőképek kiszínezett képek, hőmérséklet-érték nélkül: a skála „hidegebb ↔ melegebb”.
