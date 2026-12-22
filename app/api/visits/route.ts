export const dynamic = "force-dynamic";

// GET /api/visits?count=off (or on): leave this browser out of the visit
// counts on brignano.io and every *.brignano.io site, or put it back.
//
// The choice is one cookie on .brignano.io that each site's Google Analytics
// snippet reads. The server sets it because Safari deletes cookies set by a
// page's own script after 7 days; 400 days is the longest any browser allows.
const COOKIE = "visits=off; Domain=.brignano.io; Path=/; Secure; SameSite=Lax";
const MAX_AGE = 400 * 24 * 60 * 60;

export async function GET(request: Request) {
  const count = new URL(request.url).searchParams.get("count");
  const headers = new Headers({
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex",
  });

  if (count !== "off" && count !== "on") {
    return new Response(
      page(
        "Visit counting",
        'You can <a href="?count=off">stop counting this browser</a> or <a href="?count=on">count it again</a>.'
      ),
      { headers }
    );
  }

  const off = count === "off";
  headers.set("Set-Cookie", `${COOKIE}; Max-Age=${off ? MAX_AGE : 0}`);
  return new Response(
    off
      ? page(
          "This browser isn't counted any more.",
          'That covers brignano.io and every site under it, for 400 days. <a href="?count=on">Count it again</a>'
        )
      : page(
          "This browser is counted again.",
          '<a href="?count=off">Stop counting it</a>'
        ),
    { headers }
  );
}

const page = (title: string, body: string) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>${title}</title>
</head>
<body style="font: 1.125rem/1.6 system-ui, sans-serif; max-width: 36rem; margin: 4rem auto; padding: 0 1rem">
<h1 style="font-size: 1.5rem; line-height: 1.3">${title}</h1>
<p>${body}</p>
<p><a href="/">Go to brignano.io</a></p>
</body>
</html>
`;
