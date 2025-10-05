import lightkurve as lk
import numpy as np

def process_light_curve(star_name: str, period: float):
    """
    Searches for, downloads, and processes a TESS light curve for a given star.
    
    Args:
        star_name (str): The name of the target star (e.g., "TRAPPIST-1").
        period (float): The known orbital period of the planet to fold on.

    Returns:
        dict: A dictionary containing the 'phase' and 'flux' data for the binned plot,
              or None if the star is not found.
    """
    # 1. Search for the light curve data
    search_result = lk.search_lightcurve(star_name, mission='TESS')
    
    # If no data is found, return nothing.
    if not search_result:
        return None

    # 2. Download the first dataset found
    # For a more robust app, you could use search_result.download_all() to combine all datasets
    lc = search_result[0].download()

    # 3. Clean and process the data (just like in the notebook)
    cleaned_lc = lc.remove_outliers().normalize().flatten()
    folded_lc = cleaned_lc.fold(period=period)
    binned_lc = folded_lc.bin(time_bin_size=0.01)

    # 4. Extract the data for plotting
    # Instead of plotting here, we extract the numbers so our API can send them.
    phase = binned_lc.time.value
    flux = binned_lc.flux.value
    
    # Remove any "NaN" (Not a Number) values which can cause issues with JSON
    valid_indices = ~np.isnan(flux)
    phase = phase[valid_indices].tolist()
    flux = flux[valid_indices].tolist()

    return {"phase": phase, "flux": flux}