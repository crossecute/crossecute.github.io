// Sends two events: $pageview, and outbound_link_clicked for GitHub and npm links.
// Without a phc_ project key, or with Do Not Track on, nothing is loaded or sent.
(function () {
  'use strict';

  var POSTHOG_KEY = 'phc_CRttPE499DhDmeEKhNoa2RhciTQLhjzT2tcQm93Wxa9C'; // project key, starts with phc_
  var POSTHOG_HOST = 'https://us.i.posthog.com'; // https://us.i.posthog.com or https://eu.i.posthog.com

  var CLICK = 'outbound_link_clicked';
  var ALLOWED_EVENTS = ['$pageview', CLICK];
  var DESTINATIONS = { 'github.com': 'github', 'www.npmjs.com': 'npm' };

  // Checked here because cookieless mode ignores PostHog's own opt-out handling.
  var dnt = navigator.doNotTrack || window.doNotTrack;
  if (dnt === '1' || dnt === 'yes') return;

  // The phc_ check also keeps a personal API key (phx_) from being used here.
  if (POSTHOG_KEY.indexOf('phc_') !== 0) return;
  if (!/^(https:\/\/|http:\/\/localhost[:/])/.test(POSTHOG_HOST)) return;

  var client = null;
  var pending = [];

  function send(props) {
    client.capture(CLICK, props, { send_instantly: true, transport: 'sendBeacon' });
  }

  function onClick(event) {
    if (event.type === 'auxclick' && event.button !== 1) return;
    var link = event.target.closest && event.target.closest('a[href]');
    if (!link || !Object.prototype.hasOwnProperty.call(DESTINATIONS, link.hostname)) return;
    var props = { destination: DESTINATIONS[link.hostname], url: link.href };
    if (client) send(props);
    else pending.push(props);
  }

  document.addEventListener('click', onClick);
  document.addEventListener('auxclick', onClick);

  var script = document.createElement('script');
  script.src = POSTHOG_HOST.replace('.i.posthog.com', '-assets.i.posthog.com') + '/static/array.js';
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.onload = function () {
    window.posthog.init(POSTHOG_KEY, {
      api_host: POSTHOG_HOST,
      cookieless_mode: 'always',
      person_profiles: 'never',
      respect_dnt: true,
      capture_pageview: true,
      capture_pageleave: false,
      autocapture: false,
      rageclick: false,
      capture_dead_clicks: false,
      capture_heatmaps: false,
      capture_performance: false,
      capture_exceptions: false,
      disable_scroll_properties: true,
      disable_session_recording: true,
      disable_surveys: true,
      disable_external_dependency_loading: true,
      advanced_disable_flags: true,
      before_send: function (event) {
        return event && ALLOWED_EVENTS.indexOf(event.event) !== -1 ? event : null;
      }
    });
    client = window.posthog;
    pending.splice(0).forEach(send);
  };
  document.head.appendChild(script);
})();
