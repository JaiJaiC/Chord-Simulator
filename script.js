// 1. 核心和弦数据库
const chordLibrary = {
    major: {
        "C": { notes: ["C3", "E3", "G3", "C4", "E4"], fingers: [[4, 3], [3, 2], [2, 0], [1, 1], [0, 0]] },
        "D": { notes: ["D3", "A3", "D4", "F#4"], fingers: [[3, 0], [2, 2], [1, 3], [0, 2]] },
        "E": { notes: ["E2", "B2", "E3", "G#3", "B3", "E4"], fingers: [[5, 0], [4, 2], [3, 2], [2, 1], [1, 0], [0, 0]] },
        "F": { notes: ["F2", "C3", "F3", "A3", "C4", "F4"], fingers: [[5, 1], [4, 3], [3, 3], [2, 2], [1, 1], [0, 1]] },
        "G": { notes: ["G2", "B2", "D3", "G3", "D4", "G4"], fingers: [[5, 3], [4, 2], [3, 0], [2, 0], [1, 0], [0, 3]] },
        "A": { notes: ["A2", "E3", "A3", "C#4", "E4"], fingers: [[4, 0], [3, 2], [2, 2], [1, 2], [0, 0]] },
        "B": { notes: ["B2", "F#3", "B3", "D#4", "F#4"], fingers: [[4, 2], [3, 4], [2, 4], [1, 4], [0, 2]] }
    },
    minor: {
        "Cm": { notes: ["C3", "Eb3", "G3", "C4", "Eb4"], fingers: [[4, 3], [3, 5], [2, 5], [1, 4], [0, 3]] },
        "Dm": { notes: ["D3", "A3", "D4", "F4"], fingers: [[3, 0], [2, 2], [1, 3], [0, 1]] },
        "Em": { notes: ["E2", "B2", "E3", "G3", "B3", "E4"], fingers: [[5, 0], [4, 2], [3, 2], [2, 0], [1, 0], [0, 0]] },
        "Fm": { notes: ["F2", "C3", "F3", "Ab3", "C4", "F4"], fingers: [[5, 1], [4, 3], [3, 3], [2, 1], [1, 1], [0, 1]] },
        "Gm": { notes: ["G2", "Bb2", "D3", "G3", "Bb3", "G4"], fingers: [[5, 3], [4, 5], [3, 5], [2, 3], [1, 3], [0, 3]] },
        "Am": { notes: ["A2", "E3", "A3", "C4", "E4"], fingers: [[4, 0], [3, 2], [2, 2], [1, 1], [0, 0]] },
        "Bm": { notes: ["B2", "F#3", "B3", "D4", "F#4"], fingers: [[4, 2], [3, 4], [2, 4], [1, 3], [0, 2]] }
    }
};

const openStringNotes = ["E4", "B3", "G3", "D3", "A2", "E2"];
let currentFingerMap = {}; // 记录当前指板状态

// 2. 音频链路：合成器 -> 音量 -> 混响 -> 输出
const reverb = new Tone.Reverb({ decay: 1.5, wet: 0.2 }).toDestination();
const volNode = new Tone.Volume(-15).connect(reverb);
const sampler = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: "triangle" },
    envelope: { attack: 0.02, decay: 0.1, sustain: 0.2, release: 0.8 }
}).connect(volNode);

// 3. 初始化：生成按钮和绑定琴弦点击
function init() {
    ['major', 'minor'].forEach(type => {
        const container = document.getElementById(`${type}-chords`);
        Object.keys(chordLibrary[type]).forEach(name => {
            const btn = document.createElement('button');
            btn.className = 'chord-btn';
            btn.innerText = name;
            btn.onmousedown = () => playChord(name, type);
            container.appendChild(btn);
        });
    });

    // 琴弦交互
    document.querySelectorAll('.string').forEach(el => {
        el.onmousedown = async () => {
            if (Tone.context.state !== 'running') await Tone.start();
            const sIdx = parseInt(el.getAttribute('data-string'));
            const fret = currentFingerMap[sIdx] || 0;
            const note = Tone.Frequency(openStringNotes[sIdx]).transpose(fret);
            sampler.triggerAttackRelease(note, "4n");
        };
    });
}

// 4. 渲染指板点位
function updateFretboardUI(fingers) {
    const layer = document.getElementById('notes-layer');
    layer.innerHTML = '';
    currentFingerMap = {}; // 重置

    fingers.forEach(([sIdx, fret]) => {
        currentFingerMap[sIdx] = fret;
        const dot = document.createElement('div');
        dot.className = fret === 0 ? 'note-dot open' : 'note-dot';
        
        const left = fret === 0 ? "1%" : (fret * 8 - 4) + "%";
        const top = (sIdx * 20) + "%"; // 对应 style 中 string 的布局

        dot.style.left = left;
        dot.style.top = top;
        dot.innerText = fret === 0 ? "○" : fret;
        layer.appendChild(dot);
    });
}

// 5. 播放和弦
async function playChord(name, type) {
    if (Tone.context.state !== 'running') await Tone.start();
    const data = chordLibrary[type][name];
    
    document.getElementById('current-chord-name').innerText = name;
    document.getElementById('chord-notes-list').innerText = data.notes.join(' - ');

    updateFretboardUI(data.fingers);

    const now = Tone.now();
    data.notes.forEach((note, i) => {
        sampler.triggerAttackRelease(note, "8n", now + i * 0.04);
    });
}

// 6. 控件监听
document.getElementById('volume').oninput = (e) => volNode.volume.value = e.target.value;
document.getElementById('reverb').oninput = (e) => reverb.wet.value = e.target.value;

init();