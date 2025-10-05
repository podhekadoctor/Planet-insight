from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from exoplanet_logic import process_light_curve

app = FastAPI(
    title="Planetary Insights API",
    description="An API for processing and serving astronomical data."
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Our new "database" of stars and their planet's orbital periods in days
PLANET_DATA = {
    "TRAPPIST-1": {"period": 6.10, "planet_name": "TRAPPIST-1e"},
    "Kepler-186": {"period": 129.9, "planet_name": "Kepler-186f"},
    "K2-18": {"period": 32.9, "planet_name": "K2-18b"},
}

@app.get("/")
def read_root():
    return {"message": "Welcome to the Planetary Insights API!"}

@app.get("/exoplanets/data")
def get_exoplanet_data(star_name: str):
    # Look up the star in our dictionary
    if star_name not in PLANET_DATA:
        raise HTTPException(status_code=404, detail=f"Data not available for star: {star_name}. Try one of: {list(PLANET_DATA.keys())}")
    
    # Get the period for that star
    period = PLANET_DATA[star_name]["period"]
    
    # Call our logic function with the correct star and period
    data = process_light_curve(star_name=star_name, period=period)
    
    if data is None:
        raise HTTPException(status_code=404, detail=f"Light curve data could not be downloaded for star: {star_name}")
        
    return data



