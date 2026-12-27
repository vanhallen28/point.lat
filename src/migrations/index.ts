import * as migration_20261106_152942_awal from './20261106_152942_awal';
import * as migration_20261106_163351_kunci_data_api from './20261106_163351_kunci_data_api';
import * as migration_20261109_152615_ruang_redaksi from './20261109_152615_ruang_redaksi';
import * as migration_20261109_202605_beranda_portal from './20261109_202605_beranda_portal';
import * as migration_20261110_142927_kunjungan from './20261110_142927_kunjungan';
import * as migration_20261110_153140_otomasi_artikel from './20261110_153140_otomasi_artikel';
import * as migration_20261227_083824_iklan_ads from './20261227_083824_iklan_ads';
import * as migration_20261227_093925_gaji_pns from './20261227_093925_gaji_pns';
import * as migration_20261227_094032_gaji_pns_isi from './20261227_094032_gaji_pns_isi';
import * as migration_20261227_135730_artikel_hero from './20261227_135730_artikel_hero';

export const migrations = [
  {
    up: migration_20261106_152942_awal.up,
    down: migration_20261106_152942_awal.down,
    name: '20261106_152942_awal',
  },
  {
    up: migration_20261106_163351_kunci_data_api.up,
    down: migration_20261106_163351_kunci_data_api.down,
    name: '20261106_163351_kunci_data_api',
  },
  {
    up: migration_20261109_152615_ruang_redaksi.up,
    down: migration_20261109_152615_ruang_redaksi.down,
    name: '20261109_152615_ruang_redaksi',
  },
  {
    up: migration_20261109_202605_beranda_portal.up,
    down: migration_20261109_202605_beranda_portal.down,
    name: '20261109_202605_beranda_portal',
  },
  {
    up: migration_20261110_142927_kunjungan.up,
    down: migration_20261110_142927_kunjungan.down,
    name: '20261110_142927_kunjungan',
  },
  {
    up: migration_20261110_153140_otomasi_artikel.up,
    down: migration_20261110_153140_otomasi_artikel.down,
    name: '20261110_153140_otomasi_artikel',
  },
  {
    up: migration_20261227_083824_iklan_ads.up,
    down: migration_20261227_083824_iklan_ads.down,
    name: '20261227_083824_iklan_ads',
  },
  {
    up: migration_20261227_093925_gaji_pns.up,
    down: migration_20261227_093925_gaji_pns.down,
    name: '20261227_093925_gaji_pns',
  },
  {
    up: migration_20261227_094032_gaji_pns_isi.up,
    down: migration_20261227_094032_gaji_pns_isi.down,
    name: '20261227_094032_gaji_pns_isi',
  },
  {
    up: migration_20261227_135730_artikel_hero.up,
    down: migration_20261227_135730_artikel_hero.down,
    name: '20261227_135730_artikel_hero'
  },
];
