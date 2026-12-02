// What gets built, and in what order. Imported by build.mjs and by the checks, so the order lives
// in one place: a topic file dropped from here and left in the router is the failure this answers.

export const PAGES = [
  {
    out: 'index.html',
    dir: 'skill',
    title: 'Ward - how products are built here',
    sub: 'How products are built here. Every rule names the thing that enforces it.',
    // Reading order, not alphabetical: the router first, then the rules, then the life of a
    // product, with the sources last because they are reference rather than reading.
    order: [
      'SKILL.md', 'RULES.md',
      'starting.md', 'adopting.md', 'deciding.md', 'designing.md', 'building.md',
      'verifying.md', 'keeping.md', 'releasing.md', 'documents.md',
      'direction.md', 'traps.md', 'team.md', 'evidence.md',
    ],
  },
  {
    out: 'library.html',
    dir: 'library/en',
    title: 'Ward - library',
    sub: 'Reference material for a person. Not loaded by any agent.',
    order: ['README.md', 'flow.md', 'decisions.md', 'discovery.md', 'measurement.md', 'agents.md'],
  },
  {
    out: 'biblioteka.html',
    dir: 'library/pl',
    title: 'Ward - biblioteka',
    sub: 'Materia\u0142 do czytania dla cz\u0142owieka. Nie jest wczytywany przez \u017cadnego agenta.',
    order: ['README.md', 'flow.md', 'decisions.md', 'discovery.md', 'measurement.md', 'agents.md'],
  },
]

// The page whose order the router in skill/SKILL.md has to cover.
export const SKILL_PAGE = PAGES[0]
