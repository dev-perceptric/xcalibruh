// Who follows a short link: clicks by crawlers, link previews and scripts aren't counted.
const BOT =
  /(?<!cu)bot\b|bot\/|crawl|spider|slurp|facebookexternalhit|facebookcatalog|meta-externalagent|embedly|quora link preview|outbrain|vkshare|w3c_validator|whatsapp|skypeuripreview|preview|headless|lighthouse|pagespeed|prerender|mediapartners|curl\/|wget\/|python-|httpclient|go-http-client|node-fetch|undici|axios\/|okhttp|java\/|libwww|scrapy|feedfetcher|monitor|uptime|pingdom/i;

/** A crawler, a link preview or a script, by its user agent. No user agent counts as a script. */
export const isBot = (ua: string | null | undefined) => !ua || ua.length < 12 || BOT.test(ua);
