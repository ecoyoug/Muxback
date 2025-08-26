import Mux from "@mux/mux-node";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const clientKey = process.env.CLIENT_SHARED_KEY;
  if (req.headers["x-client-key"] !== clientKey) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const { title = "My Live", lowLatency = true } = req.body || {};

  try {
    const mux = new Mux({
      tokenId: process.env.MUX_TOKEN_ID,
      tokenSecret: process.env.MUX_TOKEN_SECRET,
    });

    const live = await mux.liveStreams.create({
      playback_policy: ["public"],
      new_asset_settings: { playback_policy: ["public"] },
      low_latency: !!lowLatency,
      reconnect_window: 60,
      simulcast_targets: [],
      test: false
    });

    return res.status(200).json({
      live_stream_id: live.id,
      stream_key: live.stream_key,
      playback_ids: live.playback_ids,
      status: live.status,
      title,
      ingest_base: "rtmp://global-live.mux.com:5222/app"
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: e.message });
  }
}
