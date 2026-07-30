// ==============================
//  サーバー通信
// ==============================

// 暗記カード一覧を取得
async function fetchFlashcards() {
  try {
    const response = await fetch("/api/flashcards");
    return response.json();
  } catch (error) {
    console.log(error);
    return [];
  }
}

// 新しい暗記カードをサーバーへ送信
async function createFlashcardData(wordData) {
  try {
    const response = await fetch("/api/flashcards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(wordData)
    });
    return response.json();
  } catch (error) {
    console.log(error);
    return [];
  }
}

// ==============================
//  暗記カードのセットアップ
// ==============================

export async function setupFlashcards() {
  const flashcardsList = document.getElementById("flashcards-list");
  const addWordBtn = document.querySelector(".add-word");
  const wordModal = document.getElementById("word-modal");
  const wordForm = document.getElementById("word-form");
  const cancelBtn = document.querySelector(".cancel-word");

  // 暗記カードの表示
  async function renderFlashcards(wordList) {
    flashcardsList.innerHTML = "";
    wordList.forEach((word) => {
      const flashcard = `
      <div class="flashcard">
        <div class="flashcard-content">
          <p class="flashcard-title">${word.word}</p>
          <div class="flashcard-icons">
            <button data-toggle="${word.id}" class="flashcard-meaning">
              <span class="ri-eye-line"></span>
            </button>
          </div>
        </div>
        <div data-meaning="${word.id}" class="hidden">
          <p class="flashcard-toggle">${word.meaning}</p>
        </div>
      </div>
      `;
      flashcardsList.innerHTML += flashcard;
    });
  }

  // 暗記カードの取得と表示
  async function readFlashcards() {
    const wordList = await fetchFlashcards();
    renderFlashcards(wordList);
  }

  // 暗記カードの意味を表示・非表示
  function toggleMeaning(id) {
    const meaningElement = document.querySelector(`[data-meaning="${id}"]`);

    if (meaningElement.classList.contains("hidden")) {
      meaningElement.classList.remove("hidden");
    } else {
      meaningElement.classList.add("hidden");
    }
  }

  //  モーダル操作
  function showModal() {
    wordModal.classList.remove("hidden");
    document.getElementById("word-input").focus();
  }

  function hideModal() {
    wordModal.classList.add("hidden");
    wordForm.reset();
  }

  // 保存処理
  async function save(event) {
    event.preventDefault();
    const wordInput = document.getElementById("word-input").value;
    const meaningInput = document.getElementById("meaning-input").value;
    const word = {
      id: Date.now(),
      word: wordInput.trim(),
      meaning: meaningInput.trim()
    };

    await createFlashcardData(word);
    await readFlashcards();
    hideModal();
  }

  // イベント登録
  addWordBtn.addEventListener("click", showModal);
  cancelBtn.addEventListener("click", hideModal);
  wordModal.addEventListener("click", (event) => {
    if (event.target === wordModal) {
      hideModal();
    }
  });
  wordForm.addEventListener("submit", save);

  // 暗記カードの意味を表示・非表示
  flashcardsList.addEventListener("click", event => {
    const btn = event.target.closest(".flashcard-meaning");
    if (btn) {
      const id = btn.getAttribute("data-toggle");
      toggleMeaning(id);
    } else {
      return;
    }
  });

  // 初期表示
  await readFlashcards();
}
