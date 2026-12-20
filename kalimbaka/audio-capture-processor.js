const CHUNK_SIZE = 512;

class PcmCaptureProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.chunk = new Float32Array(CHUNK_SIZE);
    this.offset = 0;
  }

  process(inputs) {
    const channel = inputs[0] && inputs[0][0];
    if (!channel || channel.length === 0) {
      return true;
    }

    let read = 0;
    while (read < channel.length) {
      const count = Math.min(channel.length - read, CHUNK_SIZE - this.offset);
      this.chunk.set(channel.subarray(read, read + count), this.offset);
      this.offset += count;
      read += count;

      if (this.offset === CHUNK_SIZE) {
        const samples = this.chunk;
        this.port.postMessage({ samples, sampleRate }, [samples.buffer]);
        this.chunk = new Float32Array(CHUNK_SIZE);
        this.offset = 0;
      }
    }

    return true;
  }
}

registerProcessor('kalimba-pcm-capture', PcmCaptureProcessor);
