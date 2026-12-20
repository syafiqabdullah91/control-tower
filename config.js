/* =================== SETTINGS (edit here) =================== */
window.LOBBY_CONFIG = {
  // Lobby Feed web app URL that ends in /exec, and the LOBBY_KEY you set in its Script properties.
  // Leave FEED_URL empty to show the built-in demo (local preview only).
  FEED_URL: 'https://script.google.com/macros/s/AKfycbxlN7CBC5hZvhhdDF1jyxrPvX8jQIzn6asOUdkHbm8FbgckTHFe4n6Bu6We7MF1bt30/exec' ,
  FEED_KEY: 'Productioncontrollobby',

  REFRESH_MIN: 30,          // fetch new status every N minutes (clock and countdowns tick every second)
  RETRY_MIN: 5,             // when a fetch fails, try again after N minutes
  STALE_HOURS: 10,          // warn when the tracker has had no new entry for this long

  COMPANY_HTML: 'Inspira<b>Pharma</b>',
  COMPANY_SUB: 'Sdn. Bhd. · Seri Iskandar',
  LOGO_URL: 'logo.png',
  BG_IMAGE: 'plant-bg.jpg',
  LITE: true,               // light mode for signage players (static photo). ?full=1 turns it off
  USE_24H: false,
  ZONE: 'PRK05',            // JAKIM zone, used for the Hijri date
  HIJRI_OFFSET: 0,          // days, if the Hijri date needs a correction

  SHIFTS: [                 // shift shown in the header
    { from: '07:00', to: '15:00', bm: 'Syif Pagi', en: 'Morning shift', time: '7 AM – 3 PM' },
    { from: '15:00', to: '23:00', bm: 'Syif Petang', en: 'Afternoon shift', time: '3 PM – 11 PM' },
    { from: '23:00', to: '07:00', bm: 'Syif Malam', en: 'Night shift', time: '11 PM – 7 AM' }
  ],

  MESSAGES: [               // rotate in the footer between live updates
    'Keselamatan diutamakan · Safety first',
    'Patuhi GMP di setiap langkah · Follow GMP at every step',
    'Rekod setiap aktiviti dalam tracker · Log every activity in the tracker',
    'Laporkan downtime kepada penyelia syif · Report downtime to the shift supervisor'
  ]
};
