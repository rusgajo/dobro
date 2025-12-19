Telegram.WebApp.ready();

const WORDS = ["Любовь", "Добро", "Счастье", "Здоровье", "Успех"];
const today = new Date().toISOString().slice(0, 10);

document.getElementById("date").innerText =
    new Date().toLocaleDateString("ru-RU");

let data = localStorage.getItem("prediction");

if (data) {
    data = JSON.parse(data);
    if (data.date === today) {
        render(data.results);
    } else {
        generate();
    }
} else {
    generate();
}

function generate() {
    const results = WORDS.map(word => ({
        word,
        percent: Math.floor(Math.random() * 101)
    }));

    localStorage.setItem("prediction", JSON.stringify({
        date: today,
        results
    }));

    render(results);
}

function render(results) {
    const list = document.getElementById("list");
    list.innerHTML = "";

    let lowest = results[0];

    results.forEach(item => {
        if (item.percent < lowest.percent) lowest = item;

        const div = document.createElement("div");
        div.className = "card";

        let cls = item.percent <= 33 ? "low" :
                  item.percent <= 66 ? "mid" : "high";

        div.innerHTML = `
            <div>${item.word}</div>
            <div class="percent ${cls}">${item.percent}%</div>
        `;
        list.appendChild(div);
    });

    document.getElementById("focus").innerText =
        `${lowest.word} (${lowest.percent}%)`;
}
// Функция записи в Firebase
async function syncWithCloud(results) {
    if (window.auth.currentUser) {
        try {
            const uid = window.auth.currentUser.uid;
            await window.setDoc(window.doc(window.db, "users", uid), {
                lastPrediction: results,
                date: today,
                updatedAt: new Date().toISOString()
            }, { merge: true });
        } catch (e) {
            console.error("Ошибка сохранения:", e);
        }
    }
}

// Логика кнопки входа
document.getElementById("loginBtn").onclick = async () => {
    if (!window.auth.currentUser) {
        const provider = new window.GoogleAuthProvider();
        try {
            await window.signInWithPopup(window.auth, provider);
            const savedData = JSON.parse(localStorage.getItem("prediction"));
            if (savedData) syncWithCloud(savedData.results);
        } catch (e) {
            alert("Ошибка входа: " + e.message);
        }
    }
};

// Вызывайте syncWithCloud(results) внутри вашей функции render(results) или generate()
