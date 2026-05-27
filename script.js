const API_KEY = "qYqAJnTa0qKGmOJWuDO9cqMgt6XaRjQy2D0eMNurlocYYDzE9xBi20yO";
const BACKEND_URL = "http://localhost:5000";

let page = 1;
let currentQuery = "";
let loading = false;
let currentVideoURL = "";

/* ---------------- AI SUGGESTIONS ---------------- */

function generateAISuggestions(input) {

    input = input.toLowerCase();

    const map = {

        nature: [
            "nature wallpaper 4k",
            "forest river hd",
            "mountains sunset"
        ],

        car: [
            "luxury cars",
            "sports car night",
            "supercars 4k"
        ],

        tech: [
            "ai robot future",
            "cyberpunk city",
            "digital ai"
        ],

        animal: [
            "wild lion hd",
            "tiger jungle",
            "wolf forest"
        ]
    };

    for (let key in map) {

        if (input.includes(key)) {
            return map[key];
        }
    }

    return [

        input + " wallpaper 4k",

        input + " hd image",

        "beautiful " + input,

        input + " photography",

        input + " aesthetic"
    ];
}

/* ---------------- SHOW SUGGESTIONS ---------------- */

function showSuggestions() {

    let input =
        document.getElementById("searchInput").value;

    let box =
        document.getElementById("suggestions");

    box.innerHTML = "";

    if (!input) {

        box.style.display = "none";

        return;
    }

    let suggestions =
        generateAISuggestions(input);

    suggestions.forEach(item => {

        box.innerHTML += `

            <div onclick="selectSuggestion('${item}')">

                🤖 ${item}

            </div>
        `;
    });

    box.style.display = "block";
}

/* ---------------- SELECT SUGGESTION ---------------- */

function selectSuggestion(value) {

    document.getElementById("searchInput").value =
        value;

    document.getElementById("suggestions").style.display =
        "none";

    searchMedia(value);
}

/* ---------------- SEARCH MEDIA ---------------- */

async function searchMedia(query = null, loadMore = false) {

    if (loading) return;

    loading = true;

    if (!loadMore) {

        currentQuery =
            query ||
            document.getElementById("searchInput").value;

        page = 1;

        document.getElementById("imageContainer").innerHTML = "";

        document.getElementById("videoContainer").innerHTML = "";
    }

    if (!currentQuery) {

        loading = false;

        return;
    }

    try {

        /* ---------- IMAGES ---------- */

        let imgRes = await fetch(

            `https://api.pexels.com/v1/search?query=${currentQuery}&per_page=15&page=${page}`,

            {
                headers: {
                    Authorization: API_KEY
                }
            }
        );

        let imgData = await imgRes.json();

        let imgContainer =
            document.getElementById("imageContainer");

        imgData.photos.forEach(photo => {

            imgContainer.innerHTML += `

                <div class="card">

                    <img src="${photo.src.large}" />

                    <button onclick="downloadFile('${photo.src.original}')">

                        ⬇

                    </button>

                    <button onclick="saveFavorite('${photo.src.original}')">

                        ❤️

                    </button>

                </div>
            `;
        });

        /* ---------- VIDEOS ---------- */

        let vidRes = await fetch(

            `https://api.pexels.com/videos/search?query=${currentQuery}&per_page=6&page=${page}`,

            {
                headers: {
                    Authorization: API_KEY
                }
            }
        );

        let vidData = await vidRes.json();

        let vidContainer =
            document.getElementById("videoContainer");

        vidData.videos.forEach(video => {

            let file = video.video_files[0].link;

            vidContainer.innerHTML += `

                <div class="card"
                     onclick="openVideo('${file}')">

                    <video src="${file}"></video>

                    <button>▶</button>

                </div>
            `;
        });

        page++;

    } catch (error) {

        console.log(error);

    } finally {

        loading = false;
    }
}

/* ---------------- CATEGORY ---------------- */

function quickSearch(value) {

    document.getElementById("searchInput").value =
        value;

    searchMedia(value);
}

/* ---------------- IMAGE DOWNLOAD ---------------- */

function downloadFile(url) {

    fetch(url)

    .then(res => res.blob())

    .then(blob => {

        const a = document.createElement("a");

        const blobUrl =
            URL.createObjectURL(blob);

        a.href = blobUrl;

        a.download = "image.jpg";

        document.body.appendChild(a);

        a.click();

        document.body.removeChild(a);
    });
}

/* ---------------- VIDEO MODAL ---------------- */

function openVideo(url) {

    currentVideoURL = url;

    const modal =
        document.getElementById("videoModal");

    const video =
        document.getElementById("modalVideo");

    video.src = url;

    modal.style.display = "flex";
}

function closeVideo() {

    document.getElementById("videoModal").style.display =
        "none";
}

/* ---------------- VIDEO DOWNLOAD ---------------- */

function downloadModalVideo() {

    fetch(currentVideoURL)

    .then(res => res.blob())

    .then(blob => {

        const url =
            URL.createObjectURL(blob);

        const a =
            document.createElement("a");

        a.href = url;

        a.download = "video.mp4";

        document.body.appendChild(a);

        a.click();

        document.body.removeChild(a);
    });
}

/* ---------------- INFINITE SCROLL ---------------- */

window.addEventListener("scroll", () => {

    if (

        window.innerHeight + window.scrollY

        >= document.body.offsetHeight - 500

    ) {

        searchMedia(currentQuery, true);
    }
});

/* ---------------- SIGNUP ---------------- */

async function signup() {

    const name =
        document.getElementById("name").value;

    const email =
        document.getElementById("email").value;

    const password =
        document.getElementById("password").value;

    const res = await fetch(

        `${BACKEND_URL}/api/auth/signup`,

        {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                name,
                email,
                password
            })
        }
    );

    const data = await res.json();

    alert(data.message);
}

/* ---------------- LOGIN ---------------- */

async function login() {

    const email =
        document.getElementById("email").value;

    const password =
        document.getElementById("password").value;

    const res = await fetch(

        `${BACKEND_URL}/api/auth/login`,

        {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                email,
                password
            })
        }
    );

    const data = await res.json();

    if (data.token) {

        localStorage.setItem(
            "token",
            data.token
        );

        localStorage.setItem(
            "user",
            JSON.stringify(data)
        );

        alert("Login Success ✅");

    } else {

        alert(data.message);
    }
}

/* ---------------- SAVE FAVORITE ---------------- */

async function saveFavorite(url) {

    const token =
        localStorage.getItem("token");

    if (!token) {

        alert("Please login first");

        return;
    }

    const res = await fetch(

        `${BACKEND_URL}/api/favorites`,

        {
            method: "POST",

            headers: {

                "Content-Type": "application/json",

                "Authorization":
                    `Bearer ${token}`
            },

            body: JSON.stringify({
                image_url: url
            })
        }
    );

    const data = await res.json();

    alert(data.message);
}

/* ---------------- LOAD FAVORITES ---------------- */

async function loadFavorites() {

    const token =
        localStorage.getItem("token");

    const res = await fetch(

        `${BACKEND_URL}/api/favorites`,

        {
            headers: {

                "Authorization":
                    `Bearer ${token}`
            }
        }
    );

    const data = await res.json();

    let container =
        document.getElementById("imageContainer");

    container.innerHTML = "";

    data.forEach(item => {

        container.innerHTML += `

            <div class="card">

                <img src="${item.image_url}" />

            </div>
        `;
    });
}let authMode = 'login';

function openAuthModal() {
  toggleAuthMode('login');
  const modal = document.getElementById('authModal');
  modal.classList.add('active');
}

function closeAuthModal() {
  const modal = document.getElementById('authModal');
  modal.classList.remove('active');
}

function toggleAuthMode(mode) {
  authMode = mode;
  const title = document.getElementById('authTitle');
  const loginTab = document.getElementById('loginTab');
  const signupTab = document.getElementById('signupTab');
  const nameRow = document.getElementById('nameRow');
  if (mode === 'signup') {
    title.textContent = 'Create your PexClone account';
    signupTab.classList.add('active');
    loginTab.classList.remove('active');
    nameRow.style.display = 'grid';
  } else {
    title.textContent = 'Log in to PexClone';
    loginTab.classList.add('active');
    signupTab.classList.remove('active');
    nameRow.style.display = 'none';
  }
}

function submitAuthForm() {
  if (authMode === 'signup') {
    signup();
  } else {
    login();
  }
}
