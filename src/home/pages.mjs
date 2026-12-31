// What a project says only on its own page (/tend/, /land/ …): its title and description for search engines, and how it
// began. Everything else on those pages comes from made.js, so the page and the sheet on the front page never disagree.
export const PAGES = {
  tend: {
    title: 'Tend · A plant care app by Edima Essien',
    about: 'Tend is a plant care app by Edima Essien. It gives every plant its day, so care never depends on memory.',
    tale: ['I kept losing track of my own plants: which one was thirsty, which one could wait, and when I had last checked.',
      'So I built Tend around one question. <b>Whose day is it?</b>',
      'Each plant stands on the day it needs attention. When that day arrives, Tend asks me to check the soil before I water, because a calendar can suggest and only the soil can confirm.'],
    type: 'WebApplication', extra: {applicationCategory: 'LifestyleApplication', operatingSystem: 'Any', sameAs: ['https://plants.edimaessien.dev']},
  },
  land: {
    title: 'Land · A first-person game set in Windsor, by Edima Essien',
    about: 'Land is a first-person game in progress by Edima Essien, set on the real streets of Windsor, Ontario. Every decision lands on someone. Go and be them.',
    type: 'CreativeWork', extra: {genre: 'First-person game', creativeWorkStatus: 'In progress', contentLocation: {'@type': 'City', name: 'Windsor, Ontario'}},
  },
  drip: {
    title: 'Drip · A Windows app for Claude Code, by Edima Essien',
    about: 'Drip is an open source Windows app for Claude Code, designed by Edima Essien. It brings every approval to the top of the screen, so work never waits.',
    tale: ['Claude Code stops and asks before it runs a command. That request waits in a terminal, often behind the window I am working in.',
      '<b>The work was ready. It was only waiting for me.</b>',
      'Drip brings the request to the top of the screen, where one press answers it. It shows each step as it happens and says when the work is done. A request left unanswered returns to the terminal, so nothing is approved by accident.'],
    type: 'SoftwareApplication', extra: {applicationCategory: 'DeveloperApplication', operatingSystem: 'Windows 10, Windows 11', sameAs: ['https://github.com/MrEssien7/drip']},
  },
  virteam: {
    title: 'VirTeam · A shared online lab for virtual teams, by Edima Essien',
    about: 'VirTeam is a shared online lab for virtual teams, built by Edima Essien. It puts a whole team inside one live system, so everyone holds the key.',
    type: 'WebApplication', extra: {applicationCategory: 'DeveloperApplication', operatingSystem: 'Any'},
  },
  water: {
    title: 'Windsor-Essex Water Quality Explorer, by Edima Essien',
    about: 'Edima Essien translated public water data from 20 Windsor-Essex river, marsh and shoreline sites into answers anyone can explore.',
    tale: ['In June 2026, I volunteered at a field day on the streams that feed Lake St. Clair. I came home wanting to see readings like those in context.',
      'The public data existed. <b>It answered questions only if you already knew how to ask them.</b>',
      'So I built an explorer that places every reading beside its site, its season, and the published guidelines, and explains each flag in plain words. It is an independent project on public data from RAEON’s community science program, and my own field-day readings are not part of it.'],
    type: 'WebApplication', extra: {applicationCategory: 'EducationalApplication', operatingSystem: 'Any', sameAs: ['https://mressien7.github.io/windsor-essex-water-quality/']},
  },
};
