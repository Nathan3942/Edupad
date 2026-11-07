import linkifyHtml from 'linkify-html'
import escapeHtml from 'voca/escape_html'
import DOMPurify from 'dompurify'
import lamejs from 'lamejs'

export default {
	echapperHTML (texte) {
		return escapeHtml(texte)
	},
	formaterHTML (html) {
		html = linkifyHtml(html || '', {
			defaultProtocol: 'https',
			truncate: 50,
			rel: 'noreferrer',
			target: '_blank'
		})
		html = DOMPurify.sanitize(html, { ADD_ATTR: ['target', 'rel'] })
		const div = document.createElement('div')
		div.innerHTML = html
		div.querySelectorAll('a[href]').forEach((lien) => {
			lien.setAttribute('target', '_blank')
			lien.setAttribute('rel', 'noreferrer')
		})
		return div.innerHTML
	},
	definirExtensionFichier (fichier) {
		return fichier.substring(fichier.lastIndexOf('.') + 1)
	},
	eclaircirCouleur (hex) {
		if (hex && hex.substring(0, 1) === '#') {
			const r = parseInt(hex.slice(1, 3), 16)
			const v = parseInt(hex.slice(3, 5), 16)
			const b = parseInt(hex.slice(5, 7), 16)
			return 'rgba(' + r + ', ' + v + ', ' + b + ', ' + 0.15 + ')'
		} else {
			return 'transparent'
		}
	},
	convertirRem (rem) {
		return rem * parseFloat(getComputedStyle(document.documentElement).fontSize)
	},
	transcoder (aBuffer) {
		const numOfChan = aBuffer.numberOfChannels
		const btwLength = aBuffer.length * numOfChan * 2 + 44
		const btwArrBuff = new ArrayBuffer(btwLength)
		const btwView = new DataView(btwArrBuff)
		const btwChnls = []
		let btwIndex
		let btwSample
		let btwOffset = 0
		let btwPos = 0
		const ecrireUint16 = (data) => { btwView.setUint16(btwPos, data, true); btwPos += 2 }
		const ecrireUint32 = (data) => { btwView.setUint32(btwPos, data, true); btwPos += 4 }
		const convertirWavEnMp3 = (channels, sampleRate, left, right = null) => {
			const buffer = []
			const mp3enc = new lamejs.Mp3Encoder(channels, sampleRate, 128)
			let remaining = left.length
			const samplesPerFrame = 1152
			for (let i = 0; remaining >= samplesPerFrame; i += samplesPerFrame) {
				let mp3buf
				if (!right) {
					const mono = left.subarray(i, i + samplesPerFrame)
					mp3buf = mp3enc.encodeBuffer(mono)
				} else {
					const leftChunk = left.subarray(i, i + samplesPerFrame)
					const rightChunk = right.subarray(i, i + samplesPerFrame)
					mp3buf = mp3enc.encodeBuffer(leftChunk, rightChunk)
				}
				if (mp3buf.length > 0) {
					buffer.push(new Int8Array(mp3buf))
				}
				remaining -= samplesPerFrame
			}
			const d = mp3enc.flush()
			if (d.length > 0) {
				buffer.push(new Int8Array(d))
			}
			return new Blob(buffer, { type: 'audio/mpeg' })
		}
		ecrireUint32(0x46464952)
		ecrireUint32(btwLength - 8)
		ecrireUint32(0x45564157)
		ecrireUint32(0x20746d66)
		ecrireUint32(16)
		ecrireUint16(1)
		ecrireUint16(numOfChan)
		ecrireUint32(aBuffer.sampleRate)
		ecrireUint32(aBuffer.sampleRate * 2 * numOfChan)
		ecrireUint16(numOfChan * 2)
		ecrireUint16(16)
		ecrireUint32(0x61746164)
		ecrireUint32(btwLength - btwPos - 4)
		for (btwIndex = 0; btwIndex < aBuffer.numberOfChannels; btwIndex++) {
			btwChnls.push(aBuffer.getChannelData(btwIndex))
		}
		while (btwPos < btwLength) {
			for (btwIndex = 0; btwIndex < numOfChan; btwIndex++) {
				btwSample = Math.max(-1, Math.min(1, btwChnls[btwIndex][btwOffset]))
				btwSample = (btwSample < 0 ? btwSample * 32768 : btwSample * 32767) | 0
				btwView.setInt16(btwPos, btwSample, true)
				btwPos += 2
			}
			btwOffset++
		}
		const wavHdr = lamejs.WavHeader.readHeader(new DataView(btwArrBuff))
		const data = new Int16Array(btwArrBuff, wavHdr.dataOffset, wavHdr.dataLen / 2)
		const leftData = []
		const rightData = []
		for (let i = 0; i < data.length; i += 2) {
			leftData.push(data[i])
			rightData.push(data[i + 1])
		}
		const left = new Int16Array(leftData)
		const right = new Int16Array(rightData)
		let blob
		if (wavHdr.channels === 2) {
			blob = convertirWavEnMp3(wavHdr.channels, wavHdr.sampleRate, left, right)
		} else if (wavHdr.channels === 1) {
			blob = convertirWavEnMp3(wavHdr.channels, wavHdr.sampleRate, data)
		} else {
			return new Blob([], { type: 'audio/mpeg' })
		}
		return blob
	}
}
