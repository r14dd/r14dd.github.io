export const agentSkillsRepo = 'https://github.com/r14dd/agent-skills';

/** `url` is for a skill that lives outside agentSkillsRepo. */
export const agentSkills: { name: string; summary: string; url?: string }[] = [
  {
    name: 'find-existing',
    summary:
      'Checks whether a tool already exists before the agent writes one. If something close turns up, it shows you and asks before building.',
    url: 'https://github.com/r14dd/patent/tree/main/skills/find-existing',
  },
  {
    name: 'gate',
    summary:
      'Runs lint, build and tests quietly. Waits for the machine to have room, runs niced with a job cap, and prints one PASS or FAIL line per step.',
  },
  {
    name: 'preflight',
    summary: 'Verifies, commits and pushes a finished change, then watches CI to a verdict.',
  },
  {
    name: 'premortem',
    summary:
      'Names the three likeliest failures of a plan, each with an early signal and a cheap check, before you build.',
  },
  {
    name: 'handoff',
    summary:
      'Checkpoints a session to HANDOFF.md, verified against disk, so a fresh session can pick up where it stopped.',
  },
  {
    name: 'browser-checks',
    summary:
      'Browser automation that reports verdicts instead of pages: a script or a browser MCP per job, one login per session.',
  },
  {
    name: 'yt-brief',
    summary:
      "Turns a YouTube link into a brief of the speaker's ideas and reasoning, from its captions.",
  },
  {
    name: 'wait-what',
    summary:
      "Manual only. Asks for the last message to be re-pitched in plain terms and the project's own vocabulary.",
  },
];
