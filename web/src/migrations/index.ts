import * as migration_20261216_080945_initial from './20261216_080945_initial';

export const migrations = [
  {
    up: migration_20261216_080945_initial.up,
    down: migration_20261216_080945_initial.down,
    name: '20261216_080945_initial'
  },
];
