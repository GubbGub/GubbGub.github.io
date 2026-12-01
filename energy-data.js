/* Data for the "Plugged In" article (plugged-in.html).
   LEARN: keeping the numbers in their own file means the charts and the text can't
   quietly disagree. Change a number here and every chart that uses it redraws.
   Every number below links back to its source in the article's captions. */

window.ENERGY_DATA = {
  // Share of electricity generated in Florida, by fuel (%).
  // Source: EIA, "Florida's electricity generation mix is changing" (Aug 2023).
  fuelShift: [
    { fuel: "Natural gas", a: 31, b: 75, main: true },
    { fuel: "Coal",        a: 33, b: 6 },
    { fuel: "Oil",         a: 17, b: 1 }
  ],
  fuelYears: ["2002", "2022"],

  // Florida SAIDI: minutes without power for the average customer, per year.
  // all = counting major events (hurricanes), normal = without major event days.
  // Source: EIA Electric Power Annual, Table 11.4 (IEEE method).
  outages: [
    { year: "2015", all: 86.1,   normal: 79.3 },
    { year: "2016", all: 388.2,  normal: 82.7, storm: "Matthew" },
    { year: "2017", all: 2693.2, normal: 76.7, storm: "Irma" },
    { year: "2018", all: 305.5,  normal: 79.6, storm: "Michael" },
    { year: "2019", all: 88.9,   normal: 74.0 },
    { year: "2020", all: 200.4,  normal: 72.5 },
    { year: "2021", all: 82.9,   normal: 65.3 },
    { year: "2022", all: 1011.3, normal: 69.8, storm: "Ian" },
    { year: "2023", all: 172.3,  normal: 69.4 },
    { year: "2024", all: 1487.6, normal: 66.7, storm: "Helene & Milton" },
    { year: "2025", all: 72.7,   normal: 65.4 }
  ]
};
