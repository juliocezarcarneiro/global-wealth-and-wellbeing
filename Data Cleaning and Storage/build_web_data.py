"""Builds the files the web pages read, straight from the Our World in Data files in data/Raw data.

    python "Data Cleaning and Storage/build_web_data.py"

Every country with an ISO code is kept. A value that is missing in the source stays empty (null), never "No data"
as text, because text gets sorted and drawn as if it were a number.
"""
from pathlib import Path
import json

import pandas as pd

HERE = Path(__file__).resolve().parent
RAW, REPO = HERE / "data" / "Raw data", HERE.parent
YEARS = list(range(2000, 2024))
FILES = {
    "GDP per Capita": "gdp-per-capita-worldbank.csv",
    "Health Expenditure": "annual-healthcare-expenditure-per-capita.csv",
    "GINI Coefficient": "economic-inequality-gini-index.csv",
    "Income Class": "world-bank-income-groups.csv",
    "Population Density": "population-density.csv",
}


def load(name, file):
    df = pd.read_csv(RAW / file)
    df = df.rename(columns={"Entity": "Country", df.columns[3]: name})
    return df.loc[df.Year.between(YEARS[0], YEARS[-1]), ["Country", "Code", "Year", name]]


def main():
    series = {name: load(name, file) for name, file in FILES.items()}
    codes = pd.concat(series.values())[["Country", "Code"]].dropna().drop_duplicates("Country")
    codes = codes[~codes.Code.str.startswith("OWID") | (codes.Country == "Kosovo")]
    # a country counts when it has income, health, inequality or an income group in these years
    known = pd.concat([series[n][["Country"]] for n in list(FILES)[:4]]).Country.unique()
    codes = codes[codes.Country.isin(known)]

    df = codes.merge(pd.DataFrame({"Year": YEARS}), how="cross")
    for name, s in series.items():
        df = df.merge(s[["Country", "Year", name]].drop_duplicates(["Country", "Year"]), on=["Country", "Year"], how="left")
    df = df.merge(pd.read_csv(HERE / "data" / "population_data.csv"), on=["Country", "Year"], how="left")
    df = df.dropna(subset=list(FILES)[:4], how="all").sort_values(["Country", "Year"])

    clean = df.astype(object).where(df.notna(), None)
    resources = REPO / "Dashboard" / "Resources"
    (resources / "countries-data.json").write_text(json.dumps(clean.to_dict("records"), separators=(",", ":")))

    # the world average, already weighted by population by the source
    world = series["GDP per Capita"].query("Country == 'World'")
    (resources / "world-gdp.json").write_text(json.dumps([{"Year": int(y), "GDP per Capita": round(v)} for y, v in zip(world.Year, world["GDP per Capita"])]))

    groups = ["Low-income countries", "Lower-middle-income countries", "Upper-middle-income countries", "High-income countries"]
    countries = []
    for (country, code), g in df.groupby(["Country", "Code"]):
        g = g.set_index("Year").reindex(YEARS)
        row = lambda name, digits: [None if pd.isna(v) else round(v, digits) if digits else round(v) for v in g[name]]
        countries.append({"name": country, "code": code, "income": row("GDP per Capita", 0), "health": row("Health Expenditure", 0),
                          "gini": row("GINI Coefficient", 3), "group": [groups.index(v) if v in groups else None for v in g["Income Class"]]})
    (REPO / "map" / "data.json").write_text(json.dumps({"years": YEARS, "world": [round(v) for v in world.sort_values("Year")["GDP per Capita"]], "countries": countries}, separators=(",", ":")))
    print(f"{len(countries)} countries, {len(clean)} rows. Empty share: " + ", ".join(f"{n} {df[n].isna().mean():.0%}" for n in FILES))


if __name__ == "__main__":
    main()
