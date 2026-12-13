// Only the showcase hostname gets a different root document.
export function onRequest({ request, env, next }) {
  const url = new URL(request.url);
  if (url.hostname !== "claude.pemo.me") return next();
  url.pathname = "/claude/";
  return env.ASSETS.fetch(new Request(url, request));
}
