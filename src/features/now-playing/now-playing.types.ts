export type NowPlayingPayload =
    | { artist: string; isPlaying: true; title: string; url: string }
    | { isPlaying: false }
