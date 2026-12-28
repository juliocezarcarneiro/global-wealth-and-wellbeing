# Global Wealth and Wellbeing

The world average income is $20,671 a person, and Luxembourg's is more than six times that. An interactive dashboard and map compare income, health spending and inequality across 219 countries and territories, from 2000 to 2023.

<sub>JavaScript · D3.js · Plotly · Python · pandas · MongoDB</sub>

[Open the map](https://juliocezarcarneiro.github.io/global-wealth-and-wellbeing/map/index.html) · [Open the dashboard](https://juliocezarcarneiro.github.io/global-wealth-and-wellbeing/Dashboard/index.html)

---

## Business problem

How are national wealth, public health investment and income distributed around the world, and who benefits most from development? The project answers four questions:

1. How has the wealth of the world's richest countries evolved over time?
2. How have living standards changed, and who benefits most?
3. How do population density, national wealth and health spending relate?
4. How has income inequality (GINI index) changed across countries?

## Approach

1. Collect five Our World in Data series: GDP per capita, healthcare spending per capita, GINI index, population density and World Bank income groups.
2. Clean and merge them in Python (pandas). Missing values stay empty instead of being guessed.
3. Store the merged data in MongoDB, and build the JSON the web pages read with `build_web_data.py`.
4. Show it in an interactive dashboard (Plotly) and one map with four measures (D3), published on GitHub Pages.

## Key findings

| Finding | Number | What it means |
|---|---|---|
| World average income, 2023 | $20,671 per person | Weighted by population, so India counts more than Luxembourg. A plain average of countries says about $27,700 |
| Highest income, 2023 | Luxembourg, $132,847 | A small country and a financial centre, with many workers who live across the border |
| Highest health spending, 2021 | United States, $12,012 per person | A third more than Switzerland, second at $8,998. The United States is first in every year since 2000 |
| Highest inequality | South Africa, Gini 0.63 (2014) | The next highest are Haiti, Namibia and Colombia |
| Rich, and less equal than most | United States, Gini 0.41 (2022) | Above the country in the middle, at 0.35 |
| Rich, and more equal than most | Canada, Gini 0.32 (2019) | High income does not have to mean high inequality |

Limitations: inequality comes from surveys that many countries run every few years, so 68% of the country years have no value. The map shows the last known one and names its year. Health spending ends in 2021 for most countries. The project explores patterns and does not test cause and effect.

### Corrections

An earlier version said that Switzerland spent the most on health and that the United States had low inequality. The project's own data says otherwise. The world average also counted every country the same, whatever its population, and the inequality map read a 0 to 1 index on a 0 to 100 scale, so every country looked equal. All four are fixed here.

## Visuals

| Page | What it shows |
|---|---|
| [Map](https://juliocezarcarneiro.github.io/global-wealth-and-wellbeing/map/index.html) | Income, health spending, inequality and income group for any year, with the trend of each country |
| [Dashboard](https://juliocezarcarneiro.github.io/global-wealth-and-wellbeing/Dashboard/index.html) | The richest and most crowded countries, health spending against income, and the world average over time |

## How to run

```bash
git clone https://github.com/juliocezarcarneiro/global-wealth-and-wellbeing.git
cd global-wealth-and-wellbeing
python3 -m http.server 8000
```

Then open `http://localhost:8000/map/index.html`. To rebuild the data for the pages:

```bash
pip install -r requirements.txt
python "Data Cleaning and Storage/build_web_data.py"
```

The notebooks show the first cleaning and the MongoDB setup.

## Folder structure

```text
global-wealth-and-wellbeing/
├── Data Cleaning and Storage/   # raw data, cleaning notebooks, build_web_data.py
├── map/                         # one map, four measures
├── Dashboard/                   # main interactive dashboard
└── archive/                     # the four maps from the first version
```

## Team

Anqa Javed, Humaira Enayetullah, Julio Carneiro, Shahab Eshghifard
University of Toronto Data Analytics Bootcamp

Data: Our World in Data: [GDP per capita](https://ourworldindata.org/grapher/gdp-per-capita-worldbank), [GINI index](https://ourworldindata.org/grapher/economic-inequality-gini-index), [healthcare expenditure](https://ourworldindata.org/grapher/annual-healthcare-expenditure-per-capita), [population density](https://ourworldindata.org/grapher/population-density), [population](https://ourworldindata.org/grapher/population). Country shapes: [Natural Earth](https://www.naturalearthdata.com).

## Contact

Julio Carneiro · Data Analyst · Toronto, ON
[LinkedIn](https://www.linkedin.com/in/juliocezarcarneiro/) · [Portfolio](https://github.com/juliocezarcarneiro) · [Email](mailto:juliocezarcarneiro@outlook.com)
