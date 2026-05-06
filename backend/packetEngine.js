// Convert string to binary string
function stringToBinary(str) {
  return str.split('').map(char => {
    return char.charCodeAt(0).toString(2).padStart(8, '0');
  }).join('');
}

// Convert binary string to string
function binaryToString(bin) {
  let str = '';
  for (let i = 0; i < bin.length; i += 8) {
    str += String.fromCharCode(parseInt(bin.slice(i, i + 8), 2));
  }
  return str;
}

// Simple 16-bit Internet Checksum
function calculateChecksum(binStr) {
  let sum = 0;
  for (let i = 0; i < binStr.length; i += 16) {
    let word = binStr.slice(i, i + 16);
    if (word.length < 16) word = word.padEnd(16, '0');
    sum += parseInt(word, 2);
  }
  while (sum >> 16) {
    sum = (sum & 0xFFFF) + (sum >> 16);
  }
  return (~sum & 0xFFFF).toString(2).padStart(16, '0');
}

// Hamming (7,4) Encoder (4 data bits -> 7 encoded bits)
function hammingEncode(nibbleBin) {
  let d1 = parseInt(nibbleBin[0]);
  let d2 = parseInt(nibbleBin[1]);
  let d3 = parseInt(nibbleBin[2]);
  let d4 = parseInt(nibbleBin[3]);
  
  let p1 = d1 ^ d2 ^ d4;
  let p2 = d1 ^ d3 ^ d4;
  let p3 = d2 ^ d3 ^ d4;
  
  return `${p1}${p2}${d1}${p3}${d2}${d3}${d4}`;
}

// Hamming (7,4) Decoder, returns [correctedNibble, errorCorrectedBool]
function hammingDecode(blockBin) {
  let p1 = parseInt(blockBin[0]);
  let p2 = parseInt(blockBin[1]);
  let d1 = parseInt(blockBin[2]);
  let p3 = parseInt(blockBin[3]);
  let d2 = parseInt(blockBin[4]);
  let d3 = parseInt(blockBin[5]);
  let d4 = parseInt(blockBin[6]);

  let c1 = p1 ^ d1 ^ d2 ^ d4;
  let c2 = p2 ^ d1 ^ d3 ^ d4;
  let c3 = p3 ^ d2 ^ d3 ^ d4;
  
  let syndrome = c3 * 4 + c2 * 2 + c1 * 1;
  let errorCorrected = false;
  
  let bits = blockBin.split('').map(Number);
  if (syndrome !== 0) {
    errorCorrected = true;
    bits[syndrome - 1] ^= 1; // Flip the erroneous bit
  }
  
  let correctedNibble = `${bits[2]}${bits[4]}${bits[5]}${bits[6]}`;
  return [correctedNibble, errorCorrected];
}

function encodePayload(binStr, useHamming) {
  if (!useHamming) return binStr;
  let encoded = "";
  for (let i = 0; i < binStr.length; i += 4) {
    let nibble = binStr.slice(i, i + 4);
    if (nibble.length < 4) nibble = nibble.padEnd(4, '0');
    encoded += hammingEncode(nibble);
  }
  return encoded;
}

function decodePayload(encodedStr, useHamming) {
  if (!useHamming) return { data: encodedStr, corrections: 0 };
  let decoded = "";
  let corrections = 0;
  for (let i = 0; i < encodedStr.length; i += 7) {
    let block = encodedStr.slice(i, i + 7);
    if (block.length < 7) break; // Should not happen if correctly encoded
    let [nibble, corrected] = hammingDecode(block);
    decoded += nibble;
    if (corrected) corrections++;
  }
  return { data: decoded, corrections };
}

function injectNoise(binStr, errorProbability = 0.05) {
  let noisy = "";
  let errorsInjected = 0;
  for (let i = 0; i < binStr.length; i++) {
    if (Math.random() < errorProbability) {
      noisy += binStr[i] === '1' ? '0' : '1';
      errorsInjected++;
    } else {
      noisy += binStr[i];
    }
  }
  return { noisyStr: noisy, errorsInjected };
}

function packetizeMessage(message, size = 5) {
  let packets = [];
  for (let i = 0; i < message.length; i += size) {
    let chunk = message.slice(i, i + size);
    let binData = stringToBinary(chunk);
    
    packets.push({
      seq: i / size,
      originalText: chunk,
      binaryData: binData
    });
  }
  return packets;
}

// mode: "TCP" or "UDP"
async function simulateNetwork(packet, mode = "TCP", errorProb = 0.01) {
  return new Promise((resolve) => {
    setTimeout(() => {
      let isTCP = mode === "TCP";
      let useHamming = !isTCP; // UDP uses Hamming for FEC, TCP uses Checksum + ARQ

      // 1. Calculate Checksum (on original binary data)
      let checksum = calculateChecksum(packet.binaryData);
      
      // 2. Encode payload if necessary
      let payloadToTransmit = encodePayload(packet.binaryData, useHamming);
      
      // 3. Channel Simulation (Inject Noise)
      let { noisyStr, errorsInjected } = injectNoise(payloadToTransmit, errorProb);
      
      // 4. Packet Loss (UDP only)
      let packetLost = false;
      if (Math.random() < 0.1 && mode === "UDP") {
        packetLost = true;
        resolve({ ...packet, status: "LOST", errorsInjected });
        return;
      }

      // Receiver Side
      // 5. Decode and Attempt Correction
      let { data: decodedData, corrections } = decodePayload(noisyStr, useHamming);
      
      // 6. Verify Checksum
      let receivedChecksum = calculateChecksum(decodedData);
      let isValid = (checksum === receivedChecksum);

      // Convert back to string if valid (or best effort)
      let decodedText = binaryToString(decodedData);

      resolve({
        ...packet,
        transmittedPayload: payloadToTransmit,
        receivedPayload: noisyStr,
        decodedData,
        decodedText,
        checksum,
        receivedChecksum,
        isValid,
        errorsInjected,
        corrections,
        status: isValid ? "DELIVERED" : "CORRUPTED"
      });

    }, Math.random() * 300 + 100);
  });
}

module.exports = { packetizeMessage, simulateNetwork };