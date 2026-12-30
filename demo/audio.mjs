/** Tiny synthesised sounds. No audio files, so no licences to track. */
const NOTES = {
  jump: ['triangle', 300, 520, 0.09], land: ['sine', 130, 60, 0.08], cell: ['square', 720, 1180, 0.12],
  generator: ['sawtooth', 240, 760, 0.2], swing: ['triangle', 760, 260, 0.08], hit: ['square', 190, 70, 0.12],
  kill: ['sawtooth', 260, 50, 0.28], parry: ['square', 980, 1560, 0.16], block: ['square', 260, 190, 0.07],
  hurt: ['sawtooth', 210, 80, 0.22], warn: ['square', 440, 440, 0.09], slam: ['sine', 100, 38, 0.2],
  death: ['sawtooth', 300, 40, 0.4], bank: ['triangle', 620, 1240, 0.26], checkpoint: ['triangle', 480, 960, 0.2],
  win: ['triangle', 520, 1560, 0.6],
};
export function createAudio(enabled) {
  let ac = null;
  const play = (event) => {
    const note = NOTES[event.type];
    if (!note || !ac || !enabled()) return;
    const [type, from, to, seconds] = note, now = ac.currentTime, osc = ac.createOscillator(), gain = ac.createGain();
    const bend = event.times ? 1 + (event.times - 1) * 0.12 : 1;
    osc.type = type; osc.frequency.setValueAtTime(from * bend, now); osc.frequency.exponentialRampToValueAtTime(to * bend, now + seconds);
    gain.gain.setValueAtTime(0.06, now); gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    osc.connect(gain).connect(ac.destination); osc.start(now); osc.stop(now + seconds);
  };
  play.wake = () => { try { ac ??= new AudioContext(); ac.resume(); } catch { ac = null; } };
  return play;
}
