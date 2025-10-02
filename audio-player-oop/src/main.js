import Track from './models/Track.js';
import Playlist from './models/Playlist.js';
import AudioPlayer from './core/AudioPlayer.js';
import SequentialStrategy from './strategies/SequentialStrategy.js';
import ShuffleStrategy from './strategies/ShuffleStrategy.js';
import RepeatOneStrategy from './strategies/RepeatOneStrategy.js';
import Renderer from './ui/Renderer.js';


const demoTracks = [
  new Track({id: 'rus1',title: 'Интернационал',artist: 'Народный хор',url: './assets/internationale.mp3'}),
  new Track({id: 'rus2',title: 'Интернационал1',artist: 'Народный хор1',url: './assets/CHP.mp3'}),
  new Track({id: 'rus2',title: 'Интернационал2',artist: 'Народный хор2',url: './assets/internationale1.mp3'})
];

const playlist = new Playlist(demoTracks);

const savedStrategy = localStorage.getItem('audio_player_strategy') || 'SequentialStrategy';
const strategyMap = {
  SequentialStrategy,
  ShuffleStrategy,
  RepeatOneStrategy
};
const StrategyCtor = strategyMap[savedStrategy] || SequentialStrategy;
const strategy = new StrategyCtor(playlist);

const player = new AudioPlayer(playlist, strategy);
player.strategyMap = strategyMap;

const app = document.getElementById('app') || document.body;
const container = document.createElement('div');
app.appendChild(container);

const renderer = new Renderer(container, player, playlist);

window.audioPlayer = player;
window.playlist = playlist;
window.renderer = renderer;