import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { Howl, Howler } from "howler";

// UISFX CC0 clips from the Mechanical and Zen packs.
const sprite = {
  hover: [0, 122],
  click: [160, 163],
  focus: [360, 207],
  typing: [600, 87],
  submit: [720, 316],
  sent: [1060, 571],
};

const soundtracks = {
  hero: { src: ["/audio/madebykhua.m4a"], volume: 0.32 },
  loop: { src: ["/audio/loop.mp3"], volume: 0.3 },
};

const SoundEffects = forwardRef(function SoundEffects({ onTrackPlaying }, ref) {
  const sound = useRef(null);
  const tracks = useRef({});
  const activeTrack = useRef(null);
  useImperativeHandle(ref, () => ({
    enable() {
      sound.current ??= new Howl({ src: ["/audio/interface.wav"], volume: 0.85, sprite });
      Howler.ctx?.resume().catch(() => {});
    },
    play(id) {
      if (sound.current?.state() === "loaded") sound.current.play(id);
    },
    playTrack(id) {
      if (activeTrack.current === id) return;
      const previous = tracks.current[activeTrack.current];
      if (previous?.state() === "loaded") previous.pause();
      activeTrack.current = id;
      onTrackPlaying(false);
      if (!id) return;

      const track = tracks.current[id] ??= new Howl({
        ...soundtracks[id],
        loop: true,
        preload: false,
        onload() {
          if (activeTrack.current === id && !this.playing()) this.play();
        },
        onplay() {
          if (activeTrack.current === id && this.playing()) onTrackPlaying(true);
        },
        onplayerror() {
          if (activeTrack.current === id) onTrackPlaying(false);
        },
      });
      if (track.state() === "loaded") track.play();
      else if (track.state() === "unloaded") track.load();
    },
  }), [onTrackPlaying]);

  useEffect(() => () => {
    sound.current?.unload();
    sound.current = null;
    activeTrack.current = null;
    Object.values(tracks.current).forEach(track => track.unload());
    tracks.current = {};
  }, []);

  return null;
});

export default SoundEffects;
