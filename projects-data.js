/*
  ALL PROJECTS
  ============
  The list behind projects.html. Each group is a heading; each item is one card.

  TO ADD A PROJECT: copy an item { ... } into the right group, add a comma, change the text.
  projects.js builds the page from this file, so the HTML never needs editing.

  Fields (only title, about and links are required):
    status   "In progress", "On hold", "Done"... ("In progress" gets the green dot)
    stack    the tools, shown as small tags
    video    { src, poster } plays on the card     image  { src, alt } shows on the card
    links    [ ["Link text", "url"], ... ]  links to other sites open in a new tab
    note     a small line under the description

  LEARN: same idea as monthly-data.js. The content lives in one file, the layout in another.
*/

window.PROJECTS = [
  {
    group: "Math, visualized",
    items: [
      {
        title: "Integrals and u-substitution",
        status: "In progress",
        about: "A seven-slide Manim lecture: integrals as accumulated area, why antiderivatives carry a +C, and u-substitution as the chain rule run backwards. Each idea is tied to circuits, ending with the energy stored in a capacitor.",
        stack: ["Manim", "Python", "LaTeX"],
        video: { src: "videos/usub-lecture.mp4", poster: "videos/usub-poster.jpg" },
        links: [
          ["Code on GitHub", "https://github.com/GubbGub/manim-deep-dives/tree/main/integrals"],
          ["All deep dives", "https://github.com/GubbGub/manim-deep-dives"]
        ]
      },
      {
        title: "Math Art",
        status: "In progress",
        about: "Generative art from chaotic systems: the Lorenz, Rössler, Aizawa, Thomas, Halvorsen and Dadras attractors, the Clifford and de Jong maps, and the logistic map's road to chaos. Rendered in Python as wallpapers and 300 dpi prints, with one attractor in seven color palettes, animated loops (one draws itself from a single point), and parameter studies.",
        stack: ["Python", "NumPy", "Matplotlib", "ffmpeg"],
        video: { src: "videos/lorenz-orbit.mp4", poster: "videos/lorenz-orbit-poster.jpg" },
        links: [["Open the gallery", "math-art.html"], ["Code on GitHub", "https://github.com/GubbGub/math-art"]]
      },
      {
        title: "The Sum of the Odd Squares",
        status: "Done",
        about: "Math notes on the question Project Euler asks before you can sign up: add up the odd squares among the first n squares. They start from a 12 \u00d7 12 multiplication table and build to an exact formula, with proofs of why odd squares come from odd numbers, Gauss's sum two ways, a proof by induction, and a timing race between a Python loop and the formula.",
        stack: ["LaTeX", "TikZ", "Python"],
        image: { src: "images/odd-squares-table.jpg", alt: "A 12 by 12 multiplication table with the perfect squares shaded along the diagonal: odd squares dark, even squares light." },
        note: "The final answer is left out on purpose; the notes are about the method.",
        links: [
          ["Read the notes (PDF)", "https://gubbgub.github.io/notes/odd-squares.pdf"],
          ["LaTeX source", "https://github.com/GubbGub/GubbGub.github.io/blob/main/notes/odd-squares.tex"]
        ]
      }
    ]
  },
  {
    group: "Courses and self-study",
    items: [
      {
        title: "Python Intro",
        status: "In progress",
        about: "A small, no-fluff Python course built from my own study notes. Every lesson follows one rule: one idea, one example, one exercise. All 13 lessons are written, from setup to files, modules and a final project, each linked to the matching OpenStax chapter and to lectures from MIT 6.100L and Harvard's CS50P.",
        stack: ["Python", "HTML", "JavaScript"],
        links: [
          ["Take the course", "https://gubbgub.github.io/python-intro/"],
          ["Code on GitHub", "https://github.com/GubbGub/python-intro"]
        ]
      },
      {
        title: "8.01 Classical Mechanics",
        status: "In progress",
        about: "My self-paced run through MIT OpenCourseWare's 8.01SC, with a public tracker for every lesson and problem set, a formula sheet, and the simulations I build along the way.",
        stack: ["Physics", "JavaScript", "KaTeX"],
        note: "Independent self-study, not affiliated with or endorsed by MIT.",
        links: [
          ["Open the tracker", "https://gubbgub.github.io/8.01-classical-mechanics/"],
          ["Code on GitHub", "https://github.com/GubbGub/8.01-classical-mechanics"]
        ]
      }
    ]
  },
  {
    group: "Builds and research",
    items: [
      {
        title: "Dynamic FYA Crest Controller",
        status: "On hold",
        about: "Sensor-driven signal phasing for blind-crest intersections, simulated in SUMO. A sensor before the hill catches cars the turning driver can't see yet, and holds the flashing yellow arrow until they've passed.",
        stack: ["SUMO", "Python", "TraCI"],
        links: [["Code on GitHub", "https://github.com/GubbGub/dynamic-fya-crest-controller"]]
      },
      {
        title: "Runner Thermo",
        about: "An AP Physics II lab rebuilt as a Java app: where the energy of a run actually goes, as mechanical work, heat and power, calculated from your own watch data.",
        stack: ["Java", "Swing", "jpackage"],
        links: [["Code on GitHub", "https://github.com/GubbGub/runner-thermo-sim"]]
      },
      {
        title: "Day Counter",
        status: "On hold",
        about: "A pool-heater circuit board from my kitchen counter, being rebuilt into a desk counter one pin at a time. The repo is the build log, plus a small Mac app that tracks the plan.",
        stack: ["PIC16F73", "XC8 / C", "Python"],
        links: [["Code on GitHub", "https://github.com/GubbGub/day-counter"]]
      }
    ]
  }
];
