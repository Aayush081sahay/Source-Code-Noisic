console.log('Let\'s write JavaScript');

let currentsongs = new Audio();
let songs = [];
let currfolder = "";

// Utility to format seconds as mm:ss
function formatTime(seconds) {
    let mins = Math.floor(seconds / 60);
    let secs = Math.floor(seconds % 60);
    return `${mins < 10 ? '0' + mins : mins}:${secs < 10 ? '0' + secs : secs}`;
}

// Play a specific song
const playMusic = (url, pause = false) => {
    currentsongs.src = url;

    if (!pause) {
        currentsongs.play();
        play.src = "img/pause.svg";
    }

    const trackName = decodeURI(url.split("/").pop().replace(".mp3", ""));
    document.querySelector(".songinfo").innerText = trackName;
    document.querySelector(".songtime").innerText = "00:00 / 00:00";
};

// Load songs from data.js and render the playlist
async function getSongs(folder) {
    currfolder = folder;

    const album = albumData[folder];
    if (!album) {
        console.error("Album not found in albumData:", folder);
        return [];
    }

    songs = album.songs;

    // Show song list
    let songul = document.querySelector(".songlist ul");
    songul.innerHTML = "";

    for (const song of songs) {
        songul.innerHTML += `
        <li>
            <img class="invert" src="music.svg" alt="">
            <div class="info">
                <div>${song.name}</div>
                <div>Sahay roxx</div>
            </div>
            <div class="playnow">
                <span>Play Now</span>
                <img class="invert" src="img/play.svg" alt="">
            </div>
        </li>`;
    }

    // Attach click to each song item
    Array.from(document.querySelectorAll(".songlist li")).forEach((li, index) => {
        li.addEventListener("click", () => {
            playMusic(songs[index].url);
        });
    });

    return songs;
}

// Display album cards
function displayAlbums() {
    const cardcontainer = document.querySelector(".cardcontainer");
    cardcontainer.innerHTML = "";

    for (const folder in albumData) {
        const album = albumData[folder];

        cardcontainer.innerHTML += `
        <div data-folder="${folder}" class="card">
            <div class="play">
                <svg width="60" height="60" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="50" cy="50" r="48" fill="#1DB954" />
                    <path d="M40 30L70 50L40 70V30Z" fill="black" />
                </svg>
            </div>
            <img src="${album.cover}" alt="">
            <h2>${album.title || folder}</h2>
            <p>${album.description || "Best songs from " + folder}</p>
        </div>`;
    }

    // Album click listener
    document.querySelectorAll(".card").forEach(card => {
        card.addEventListener("click", async () => {
            let folder = card.dataset.folder;
            await getSongs(folder);
            playMusic(songs[0].url);
        });
    });
}

// Main app logic
async function main() {
    displayAlbums(); // show album cards
    await getSongs("ncs"); // default album
    playMusic(songs[0].url, true); // autoplay off

    // Play/pause
    play.addEventListener("click", () => {
        if (currentsongs.paused) {
            currentsongs.play();
            play.src = "img/pause.svg";
        } else {
            currentsongs.pause();
            play.src = "img/play.svg";
        }
    });

    // Update seekbar & time
    currentsongs.addEventListener("timeupdate", () => {
        const current = formatTime(currentsongs.currentTime);
        const total = formatTime(currentsongs.duration);
        document.querySelector(".songtime").innerText = `${current} / ${total}`;
        document.querySelector(".circle").style.left = (currentsongs.currentTime / currentsongs.duration) * 100 + "%";
    });

    // Seekbar click
    document.querySelector(".seekbar").addEventListener("click", e => {
        let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
        document.querySelector(".circle").style.left = percent + "%";
        currentsongs.currentTime = (currentsongs.duration * percent) / 100;
    });

    // Hamburger toggle
    document.querySelector(".hamburger").addEventListener("click", () => {
        document.querySelector(".left").classList.toggle("active");
    });

    document.querySelector(".cross").addEventListener("click", () => {
        document.querySelector(".left").style.left = "-120%";
    });

    // Volume slider
    document.querySelector('.range input').addEventListener('change', (e) => {
        const vol = parseInt(e.target.value) / 100;
        currentsongs.volume = vol;

        const volIcon = document.querySelector(".volume img");
        volIcon.src = vol > 0 ? "img/volume.svg" : "img/mute.svg";
    });

    // Mute toggle
    document.querySelector(".volume img").addEventListener("click", e => {
        const muted = currentsongs.volume > 0;
        currentsongs.volume = muted ? 0 : 0.3;
        document.querySelector(".range input").value = muted ? 0 : 30;
        e.target.src = muted ? "img/mute.svg" : "img/volume.svg";
    });

    // Next/Previous logic (optional)
    next.addEventListener("click", () => {
        let index = songs.findIndex(s => s.url === currentsongs.src);
        if (index + 1 < songs.length) {
            playMusic(songs[index + 1].url);
        }
    });

    previous.addEventListener("click", () => {
        let index = songs.findIndex(s => s.url === currentsongs.src);
        if (index - 1 >= 0) {
            playMusic(songs[index - 1].url);
        }
    });
}

main();