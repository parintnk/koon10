import * as migration_20261216_080945_initial from './20261216_080945_initial';
import * as migration_20261216_105710_foundations from './20261216_105710_foundations';
import * as migration_20261216_110037_leads from './20261216_110037_leads';

export const migrations = [
  {
    up: migration_20261216_080945_initial.up,
    down: migration_20261216_080945_initial.down,
    name: '20261216_080945_initial',
  },
  {
    up: migration_20261216_105710_foundations.up,
    down: migration_20261216_105710_foundations.down,
    name: '20261216_105710_foundations',
  },
  {
    up: migration_20261216_110037_leads.up,
    down: migration_20261216_110037_leads.down,
    name: '20261216_110037_leads'
  },
];
