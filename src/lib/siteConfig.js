export const SITE = {
  name: 'WaCraft',
  suffix: 'Sample',
  fullName: 'WaCraft Sample',
  title: 'WaCraft Sample — Streamer Community',
  tagline: 'Społeczność streamerów',
  description: 'WaCraft Sample — oficjalna strona społeczności streamerów. Dołącz do nas!',
  storageKey: 'wacraft_user',
  legacyStorageKey: 'bazant_user',
  discordUrl: 'https://discord.gg/wacraft-sample',
  twitchTeamUrl: 'https://twitch.tv/directory/all/tags/WaCraft',
  year: 2026,
  twitchClientId: 't8o37n00gzt9xeh3t9bfbmkxederbn',
  demoAccounts: {
    admin: {
      label: 'Admin',
      email: 'Admin@admin.pl',
      password: 'Addmin123',
    },
  },
};

export const siteTitle = (page) =>
  page ? `${page} — ${SITE.fullName}` : SITE.title;

export const getDemoAccount = (role) => SITE.demoAccounts[role];

export const matchDemoCredentials = (email, password) => {
  const normalized = email.trim().toLowerCase();
  const trimmedPassword = password.trim();

  for (const [role, account] of Object.entries(SITE.demoAccounts)) {
    if (
      account.email.toLowerCase() === normalized &&
      account.password === trimmedPassword
    ) {
      return { role, account };
    }
  }
  return null;
};
