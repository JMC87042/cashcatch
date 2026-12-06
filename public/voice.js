// 팀 음성 (WebRTC 메시). 마이크는 기본 꺼짐, 버튼을 눌러야 켜짐. 같은 팀 사람끼리만 들림.
const ICE = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun.cloudflare.com:3478' }];

export class Voice {
  constructor(net, me) { this.net = net; this.me = me; this.peers = new Map(); this.stream = null; this.on = false; this.roster = []; }
  get supported() { return !!(window.RTCPeerConnection && navigator.mediaDevices?.getUserMedia) && this.net.online; }
  setRoster(ids) {
    this.roster = ids.filter(i => i !== this.me);
    for (const [id, p] of this.peers) if (!this.roster.includes(id)) { p.pc.close(); p.audio.remove(); this.peers.delete(id); }
    for (const id of this.roster) if (!this.peers.has(id) && this.me < id) this.connect(id, true);
  }
  make(id) {
    const pc = new RTCPeerConnection({ iceServers: ICE });
    const tr = pc.addTransceiver('audio', { direction: 'sendrecv' });
    const audio = document.createElement('audio'); audio.autoplay = true; audio.playsInline = true; document.body.appendChild(audio);
    pc.ontrack = e => { audio.srcObject = e.streams[0] || new MediaStream([e.track]); audio.play().catch(() => { }); };
    pc.onicecandidate = e => { if (e.candidate) this.net.send({ t: 'rtc', to: id, data: { ice: e.candidate } }); };
    const p = { pc, tr, audio }; this.peers.set(id, p);
    if (this.stream) tr.sender.replaceTrack(this.stream.getAudioTracks()[0]);
    return p;
  }
  async connect(id) {
    const p = this.make(id);
    const offer = await p.pc.createOffer(); await p.pc.setLocalDescription(offer);
    this.net.send({ t: 'rtc', to: id, data: { sdp: p.pc.localDescription } });
  }
  async signal(from, data) {
    if (!this.roster.includes(from)) return;
    let p = this.peers.get(from);
    try {
      if (data.sdp) {
        if (data.sdp.type === 'offer') {
          if (!p) p = this.make(from);
          await p.pc.setRemoteDescription(data.sdp);
          const ans = await p.pc.createAnswer(); await p.pc.setLocalDescription(ans);
          this.net.send({ t: 'rtc', to: from, data: { sdp: p.pc.localDescription } });
        } else if (p) await p.pc.setRemoteDescription(data.sdp);
      } else if (data.ice && p) await p.pc.addIceCandidate(data.ice);
    } catch (e) { console.warn('rtc', e); }
  }
  async toggle() {
    if (!this.on) {
      if (!this.stream) {
        this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      }
      const t = this.stream.getAudioTracks()[0]; t.enabled = true;
      for (const p of this.peers.values()) p.tr.sender.replaceTrack(t);
      this.on = true;
    } else {
      this.stream?.getAudioTracks().forEach(t => t.enabled = false);
      this.on = false;
    }
    return this.on;
  }
  close() {
    for (const p of this.peers.values()) { p.pc.close(); p.audio.remove(); }
    this.peers.clear(); this.stream?.getTracks().forEach(t => t.stop()); this.stream = null; this.on = false;
  }
}
