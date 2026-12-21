const BASE = "/incidents"

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.hostname === "incidents.xraynetwork.io") {
      return new Response(null, {
        status: 301,
        headers: {
          Location: `https://wiki.xraynetwork.io${BASE}${url.pathname}${url.search}`,
          "Access-Control-Allow-Origin": "*",
        },
      })
    }

    if (url.pathname === BASE) return Response.redirect(`${url.origin}${BASE}/${url.search}`, 308)
    if (!url.pathname.startsWith(`${BASE}/`)) return new Response(null, { status: 404 })

    // Rspress writes files at the asset root. Keep clean URL redirects inside the wiki section.
    url.pathname = url.pathname.slice(BASE.length)
    const response = await env.ASSETS.fetch(new Request(url, request))
    const location = response.headers.get("location")
    if (!location?.startsWith("/")) return response
    const redirect = new Response(response.body, response)
    redirect.headers.set("location", BASE + location)
    return redirect
  },
}
