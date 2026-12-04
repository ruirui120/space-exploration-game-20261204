export function soundLog(state, title, detail, kind = 'system') {
  state.log.unshift({ title, detail, kind, time: state.elapsed });
  state.revision++;
}

export function clockFace(seconds, roundUp = false) {
  const whole = Math.max(0, roundUp ? Math.ceil(seconds) : Math.floor(seconds));
  return String(Math.floor(whole / 60)).padStart(2, '0') + ':' + String(whole % 60).padStart(2, '0');
}
